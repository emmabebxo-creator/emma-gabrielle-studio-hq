import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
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

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "studio.json");
const SCHEMA_VERSION = 3;

const MOMENTUM_STATUSES: MomentumStatus[] = ["open", "in_motion", "saved", "dismissed"];

let writeChain: Promise<unknown> = Promise.resolve();

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = writeChain.then(work, work);
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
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
  const tempFile = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tempFile, JSON.stringify(next, null, 2), "utf8");
  await rename(tempFile, DATA_FILE);
  return next;
}

async function ensureStore(): Promise<StudioState> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = JSON.parse(await readFile(DATA_FILE, "utf8")) as Partial<StudioState>;
    const migrated = migrateState(raw);
    if ((raw.meta?.schemaVersion ?? 1) < SCHEMA_VERSION) {
      return persist(migrated);
    }
    return migrated;
  } catch {
    const seed = createSeedState();
    await writeFile(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export async function readState(): Promise<StudioState> {
  return enqueue(() => ensureStore());
}

export async function writeState(state: StudioState): Promise<StudioState> {
  return enqueue(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    return persist(state);
  });
}

export async function updateState(
  mutator: (state: StudioState) => StudioState | void,
): Promise<StudioState> {
  return enqueue(async () => {
    const current = await ensureStore();
    const draft = structuredClone(current);
    const result = mutator(draft) ?? draft;
    return persist(result);
  });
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
