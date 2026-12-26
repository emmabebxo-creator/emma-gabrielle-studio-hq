import { badRequest, json, readJson } from "@/lib/api";
import {
  appendChatMessages,
  readChat,
  readChatSecrets,
  updateChatSettings,
} from "@/lib/chat-store";
import { botById, CHIEF_OF_STAFF, KNOWN_BOT_IDS } from "@/lib/bots";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function botName(botId: string) {
  return botById(botId)?.name ?? CHIEF_OF_STAFF.name;
}

async function replyFromXai(
  apiKey: string,
  botLabel: string,
  page: string,
  history: { role: "user" | "assistant"; text: string }[],
) {
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "grok-4",
      messages: [
        {
          role: "system",
          content: `You are ${botLabel} for Emma Gabrielle Studio. Current page: ${page}. Reply warmly, clearly, and briefly.`,
        },
        ...history.map((message) => ({
          role: message.role,
          content: message.text,
        })),
      ],
    }),
  });
  if (!response.ok) {
    throw new Error("xAI request failed");
  }
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return payload.choices?.[0]?.message?.content?.trim() || "";
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ botId: string }> },
) {
  const { botId } = await context.params;
  if (!KNOWN_BOT_IDS.has(botId)) return badRequest("Unknown bot");
  return json(await readChat(botId));
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ botId: string }> },
) {
  const { botId } = await context.params;
  if (!KNOWN_BOT_IDS.has(botId)) return badRequest("Unknown bot");
  const body = await readJson<{
    webhookUrl?: string;
    apiKey?: string;
    clearApiKey?: boolean;
  }>(request);
  return json(await updateChatSettings(botId, body));
}

export async function POST(
  request: Request,
  context: { params: Promise<{ botId: string }> },
) {
  const { botId } = await context.params;
  if (!KNOWN_BOT_IDS.has(botId)) return badRequest("Unknown bot");
  const body = await readJson<{
    text?: string;
    page?: string;
    botName?: string;
  }>(request);
  if (!body.text?.trim()) return badRequest("text is required");

  const label = body.botName?.trim() || botName(botId);
  const page = body.page?.trim() || "Studio";
  await appendChatMessages(botId, [{ role: "user", text: body.text.trim() }]);

  const secrets = await readChatSecrets(botId);
  let assistantText = `Saved for ${label} — open live chat or connect a webhook in drawer settings to auto-reply.`;

  try {
    if (secrets.webhookUrl) {
      const response = await fetch(secrets.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          botId,
          botName: label,
          page,
          message: body.text.trim(),
        }),
      });
      if (response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { reply?: string; text?: string }
          | null;
        assistantText =
          payload?.reply?.trim() ||
          payload?.text?.trim() ||
          `Sent to ${label}. The webhook accepted the message.`;
      } else {
        assistantText = `Saved for ${label}. The webhook did not accept the message, so it is stored here for later.`;
      }
    } else if (secrets.apiKey) {
      const thread = await readChat(botId);
      const reply = await replyFromXai(
        secrets.apiKey,
        label,
        page,
        thread.messages.map((message) => ({ role: message.role, text: message.text })),
      );
      if (reply) assistantText = reply;
    }
  } catch {
    assistantText = `Saved for ${label}. Auto-reply could not complete, so the message is stored here.`;
  }

  const thread = await appendChatMessages(botId, [
    { role: "assistant", text: assistantText },
  ]);
  return json(thread, 201);
}
