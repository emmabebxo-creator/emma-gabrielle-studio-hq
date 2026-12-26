import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type RedisClientType } from "redis";
import { createSeedState } from "./seed";
import type {
  ContentChannel,
  ContentItem,
  MoneyAccount,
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
const SCHEMA_VERSION = 4;
const REDIS_KEY = "studio:state";

const MOMENTUM_STATUSES: MomentumStatus[] = ["open", "in_motion", "saved", "dismissed"];

let writeChain: Promise<unknown> = Promise.resolve();
let redisClient: RedisClientType | null = null;
let redisConnecting: Promise<RedisClientType> | null = null;

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = writeChain.then(work, work);
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function redisUrl(): string | undefined {
  const value = process.env.REDIS_URL?.trim();
  return value ? value : undefined;
}

export function usingRedis(): boolean {
  return Boolean(redisUrl());
}

async function getRedis(): Promise<RedisClientType> {
  if (redisClient?.isOpen) return redisClient;
  if (redisConnecting) return redisConnecting;

  redisConnecting = (async () => {
    const client = createClient({ url: redisUrl() }) as RedisClientType;
    client.on("error", (err) => console.error("Redis Client Error", err));
    await client.connect();
    redisClient = client;
    return client;
  })();

  try {
    return await redisConnecting;
  } finally {
    redisConnecting = null;
  }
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

export function normalizeAccounts(value: unknown): MoneyAccount[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const account = item as Partial<MoneyAccount>;
    const name = typeof account.name === "string" ? account.name.trim() : "";
    const balance = Number(account.balance);
    if (!name || !Number.isFinite(balance)) return [];
    const next: MoneyAccount = {
      id: typeof account.id === "string" && account.id.trim() ? account.id.trim() : `acct_${index + 1}`,
      name,
      kind: typeof account.kind === "string" && account.kind.trim() ? account.kind.trim() : "other",
      balance,
    };
    if (typeof account.institution === "string" && account.institution.trim()) {
      next.institution = account.institution.trim();
    }
    if (typeof account.available === "number" && Number.isFinite(account.available)) {
      next.available = account.available;
    }
    if (typeof account.currency === "string" && account.currency.trim()) {
      next.currency = account.currency.trim();
    }
    if (typeof account.lastFour === "string" && account.lastFour.trim()) {
      next.lastFour = account.lastFour.trim();
    }
    if (typeof account.lastSyncedAt === "string" && account.lastSyncedAt.trim()) {
      next.lastSyncedAt = account.lastSyncedAt.trim();
    }
    return [next];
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
  const accounts = normalizeAccounts(raw.money?.accounts ?? raw.money?.balances ?? seed.money.accounts);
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
      accounts,
      balances: accounts,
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

async function persistFile(state: StudioState): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tempFile, JSON.stringify(state, null, 2), "utf8");
  await rename(tempFile, DATA_FILE);
}

async function persist(state: StudioState): Promise<StudioState> {
  const accounts = normalizeAccounts(state.money.accounts ?? state.money.balances);
  const next: StudioState = {
    ...state,
    meta: {
      ...state.meta,
      schemaVersion: SCHEMA_VERSION,
      lastSyncedAt: new Date().toISOString(),
    },
    money: {
      ...state.money,
      accounts,
      balances: accounts,
    },
  };

  if (usingRedis()) {
    const redis = await getRedis();
    await redis.set(REDIS_KEY, JSON.stringify(next));
    return next;
  }

  await persistFile(next);
  return next;
}

async function readRawState(): Promise<Partial<StudioState> | null> {
  if (usingRedis()) {
    const redis = await getRedis();
    const rawStr = await redis.get(REDIS_KEY);
    if (!rawStr) return null;
    return JSON.parse(rawStr) as Partial<StudioState>;
  }

  await mkdir(DATA_DIR, { recursive: true });
  try {
    return JSON.parse(await readFile(DATA_FILE, "utf8")) as Partial<StudioState>;
  } catch {
    return null;
  }
}

async function ensureStore(): Promise<StudioState> {
  const raw = await readRawState();
  if (!raw) {
    const seed = createSeedState();
    return persist(seed);
  }
  const migrated = migrateState(raw);
  if ((raw.meta?.schemaVersion ?? 1) < SCHEMA_VERSION) {
    return persist(migrated);
  }
  return migrated;
}

export async function readState(): Promise<StudioState> {
  return enqueue(() => ensureStore());
}

export async function writeState(state: StudioState): Promise<StudioState> {
  return enqueue(() => persist(migrateState(state)));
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
    if (patch.money) {
      const accounts = normalizeAccounts(
        patch.money.accounts ?? patch.money.balances ?? state.money.accounts,
      );
      state.money = {
        ...state.money,
        ...patch.money,
        accounts,
        balances: accounts,
      };
    }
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
  const accounts = state.money.accounts ?? [];
  const cash = accounts
    .filter((account) => account.kind !== "credit")
    .reduce((sum, account) => sum + account.balance, 0);
  const credit = accounts
    .filter((account) => account.kind === "credit")
    .reduce((sum, account) => sum + account.balance, 0);

  return {
    income,
    spending,
    taxReserve,
    net,
    bySource,
    cash: Math.round(cash * 100) / 100,
    credit: Math.round(credit * 100) / 100,
    accountCount: accounts.length,
  };
}
