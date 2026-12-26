import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { createId, nowIso } from "./ids";
import type { BotChatThread, ChatMessage } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "chat.json");

type ChatFile = {
  threads: Record<
    string,
    {
      messages: ChatMessage[];
      webhookUrl: string;
      apiKey: string;
    }
  >;
};

let writeChain: Promise<unknown> = Promise.resolve();

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = writeChain.then(work, work);
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readFileState(): Promise<ChatFile> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    return JSON.parse(await readFile(DATA_FILE, "utf8")) as ChatFile;
  } catch {
    const empty: ChatFile = { threads: {} };
    await writeFile(DATA_FILE, JSON.stringify(empty, null, 2), "utf8");
    return empty;
  }
}

async function persist(state: ChatFile): Promise<void> {
  const tempFile = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tempFile, JSON.stringify(state, null, 2), "utf8");
  await rename(tempFile, DATA_FILE);
}

function publicThread(botId: string, thread: ChatFile["threads"][string]): BotChatThread {
  return {
    botId,
    messages: thread.messages,
    settings: {
      webhookUrl: thread.webhookUrl,
      hasApiKey: Boolean(thread.apiKey),
    },
  };
}

function ensureThread(state: ChatFile, botId: string) {
  if (!state.threads[botId]) {
    state.threads[botId] = { messages: [], webhookUrl: "", apiKey: "" };
  }
  return state.threads[botId];
}

export async function readChat(botId: string): Promise<BotChatThread> {
  return enqueue(async () => {
    const state = await readFileState();
    const thread = ensureThread(state, botId);
    await persist(state);
    return publicThread(botId, thread);
  });
}

export async function readChatSecrets(botId: string) {
  return enqueue(async () => {
    const state = await readFileState();
    return ensureThread(state, botId);
  });
}

export async function updateChatSettings(
  botId: string,
  settings: { webhookUrl?: string; apiKey?: string; clearApiKey?: boolean },
): Promise<BotChatThread> {
  return enqueue(async () => {
    const state = await readFileState();
    const thread = ensureThread(state, botId);
    if (typeof settings.webhookUrl === "string") thread.webhookUrl = settings.webhookUrl.trim();
    if (settings.clearApiKey) thread.apiKey = "";
    if (typeof settings.apiKey === "string" && settings.apiKey.trim()) {
      thread.apiKey = settings.apiKey.trim();
    }
    await persist(state);
    return publicThread(botId, thread);
  });
}

export async function appendChatMessages(
  botId: string,
  messages: Array<Pick<ChatMessage, "role" | "text">>,
): Promise<BotChatThread> {
  return enqueue(async () => {
    const state = await readFileState();
    const thread = ensureThread(state, botId);
    for (const message of messages) {
      thread.messages.push({
        id: createId("msg"),
        role: message.role,
        text: message.text,
        createdAt: nowIso(),
      });
    }
    await persist(state);
    return publicThread(botId, thread);
  });
}
