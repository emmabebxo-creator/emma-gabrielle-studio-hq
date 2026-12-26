// redis store
import { createSeedState } from "./seed";
import type {
  ContentChannel,
  ContentItem,
  MoneyEntry,
  PaymentMethod,
  MomentumMove,
  MomentumStatus,
  Signal,
  StatePatch,
  StudioState,
} from "./types";
import { createClient } from "redis";

const SCHEMA_VERSION = 3;
const KEY = "studio:state";

const MOMENTUM_STATUSES: MomentumStatus[] = ["open", "in_motion", "saved", "dismissed"];

let client: ReturnType<typeof createClient> | null = null;

async function getClient() {
  if (client) return client;
  client = createClient({ url: process.env.REDIS_URL });
  client.on("error", (err) => console.error("Redis Client Error", err));
  await client.connect();
  return client;
}

function inferChannel(platform: string): ContentChannel {
  const value = platform.toLowerCase();
  if (value.includes("youtube")) return "YouTube";
  if (value.includes("substack") || value.includes("newsletter")) return "Substack";
  if (value.includes("book") || value.includes("nature") || value.includes("miette")) {
    return "Books & Little Nature Chefs";
  }
  return "Instagram";
}

function migrateMomentum(raw: Partial<StudioState>, seed: StudioState): MomentumMove[] {
  if ((raw.meta?.schemaVersion ?? 1) < 3) {
    return seed.momentum;
  }

  return (raw.momentum ?? seed.momentum).map((item, index) => {
    const move = item as MomentumMove & { done?: boolean };
    const status = MOMENTUM_STATUSES.includes(move.status)
      ? move.status
      : move.done
        ? "saved"
        : "open";
    return {
      id: move.id ?? `move_${index + 1}`,
      title: move.title,
      detail: move.detail,
      status,
    };
  });
}

function migrateState(raw: Partial<StudioState>): StudioState {
  const seed = createSeedState();
  const content = (raw.content ?? seed.content).map((item) => {
    const next = item as ContentItem;
    return {
      ...next,
      channel: next.channel ?? inferChannel(next.platform ?? "Instagram"),
    };
  });
  const moneyEntries = (raw.money?.entries ?? seed.money.entries).map((entry) => {
    const next = entry as MoneyEntry;
    return {
      ...next,
      paymentMethod: (next.paymentMethod ?? "Stripe") as PaymentMethod,
    };
  });
  const signals = (raw.signals ?? seed.signals).map((signal) => {
    const next = signal as Signal;
    return {
      ...next,
      kind: next.kind ?? "Updates",
      nextAction: next.nextAction ?? "Review and decide the next studio step.",
      status: next.status ?? (next.read ? "Resolved" : "Open"),
    };
  });
  const momentum = migrateMomentum(raw, seed);

  return {
    ...seed,
    ...raw,
    meta: {
      ...seed.meta,
      ...raw.meta,
      schemaVersion: SCHEMA_VERSION,
    },
    today: { ...seed.today, ...raw.today },
    vision: { ...seed.vision, ...raw.vision },
    money: {
      ...seed.money,
      ...raw.money,
      entries: moneyEntries,
      budgets: raw.money?.budgets ?? seed.money.budgets,
      savings: raw.money?.savings ?? seed.money.savings,
    },
    content,
    signals,
    leaks: raw.leaks ?? seed.leaks,
    momentum,
    traffic: raw.traffic ?? seed.traffic,
    partnerships: raw.partnerships ?? seed.partnerships,
    lab: raw.lab ?? seed.lab,
    creativeProjects: raw.creativeProjects ?? seed.creativeProjects,
    life: { ...seed.life, ...raw.life },
    decisions: raw.decisions ?? seed.decisions,
  };
}

async function persist(state: StudioState): Promise<StudioState> {
  const next = {
    ...state,
    meta: {
      ...state.meta,
      schemaVersion: SCHEMA_VERSION,
      lastSyncedAt: new Date().toISOString(),
    },
  };
  const redis = await getClient();
  await redis.set(KEY, JSON.stringify(next));
  return next;
}

async function ensureStore(): Promise<StudioState> {
  const redis = await getClient();
  try {
    const rawStr = await redis.get(KEY);
    if (!rawStr) throw new Error("No state");
    const raw = JSON.parse(rawStr) as Partial<StudioState>;
    const migrated = migrateState(raw);
    if ((raw.meta?.schemaVersion ?? 1) < SCHEMA_VERSION) {
      return persist(migrated);
    }
    return migrated;
  } catch {
    const seed = createSeedState();
    await persist(seed);
    return seed;
  }
}

export async function readState(): Promise<StudioState> {
  return ensureStore();
}

export async function writeState(state: StudioState): Promise<StudioState> {
  return persist(state);
}

export async function updateState(
  mutator: (state: StudioState) => StudioState | void,
): Promise<StudioState> {
  const current = await ensureStore();
  const draft = structuredClone(current);
  const result = mutator(draft) ?? draft;
  return persist(result);
}

export async function patchState(patch: StatePatch): Promise<StudioState> {
  return updateState((state) => {
    if (patch.meta) state.meta = { ...state.meta, ...patch.meta };
    if (patch.today) state.today = { ...state.today, ...patch.today };
    if (patch.vision) state.vision = { ...state.vision, ...patch.vision };
    if (patch.horizons) state.horizons = patch.horizons;
    if (patch.tasks) state.tasks = patch.tasks;
    if (patch.brainDump) state.brainDump = patch.brainDump;
    if (patch.events) state.events = patch.events;
    if (patch.ventures) state.ventures = patch.ventures;
    if (patch.clients) state.clients = patch.clients;
    if (patch.content) state.content = patch.content;
    if (patch.goals) state.goals = patch.goals;
    if (patch.sprint) state.sprint = patch.sprint;
    if (patch.money) state.money = patch.money;
    if (patch.signals) state.signals = patch.signals;
    if (patch.leaks) state.leaks = patch.leaks;
    if (patch.momentum) state.momentum = patch.momentum;
    if (patch.traffic) state.traffic = patch.traffic;
    if (patch.partnerships) state.partnerships = patch.partnerships;
    if (patch.lab) state.lab = patch.lab;
    if (patch.creativeProjects) state.creativeProjects = patch.creativeProjects;
    if (patch.life) state.life = { ...state.life, ...patch.life };
    if (patch.decisions) state.decisions = patch.decisions;
  });
}

export function moneySummary(state: StudioState) {
  const income = state.money.entries
    .filter((entry) => entry.kind === "in")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const spending = state.money.entries
    .filter((entry) => entry.kind === "out")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const taxReserve = Math.round(income * state.money.taxRate * 100) / 100;
  const net = Math.round((income - spending - taxReserve) * 100) / 100;
  const bySource = Object.entries(
    state.money.entries
      .filter((entry) => entry.kind === "in")
      .reduce<Record<string, number>>((acc, entry) => {
        acc[entry.source] = (acc[entry.source] ?? 0) + entry.amount;
        return acc;
      }, {}),
  ).map(([source, amount]) => ({ source, amount }));

  return { income, spending, taxReserve, net, bySource };
}
