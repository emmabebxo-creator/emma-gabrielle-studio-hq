"use client";

import { MessageCircle, Settings, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { botsForPath, pageLabel } from "@/lib/bots";
import type { BotChatThread } from "@/lib/types";
import { GhostButton, PrimaryButton, TextField } from "./ui";

export function ChatDrawer() {
  const pathname = usePathname();
  const pageBots = useMemo(() => botsForPath(pathname), [pathname]);
  const [botId, setBotId] = useState(pageBots[0].id);
  const bot = pageBots.find((item) => item.id === botId) ?? pageBots[0];
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [thread, setThread] = useState<BotChatThread | null>(null);
  const [draft, setDraft] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setBotId(pageBots[0].id);
    setOpen(false);
    setSettingsOpen(false);
    setDraft("");
  }, [pageBots]);

  useEffect(() => {
    if (!open) return;
    fetch(`/api/chat/${bot.id}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((payload: BotChatThread) => {
        setThread(payload);
        setWebhookUrl(payload.settings.webhookUrl);
      })
      .catch(() => setThread(null));
  }, [bot.id, open]);

  async function sendMessage() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const response = await fetch(`/api/chat/${bot.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        page: pageLabel(pathname),
        botName: bot.name,
      }),
    });
    const payload = (await response.json()) as BotChatThread;
    setThread(payload);
    setDraft("");
    setSending(false);
  }

  async function saveSettings() {
    const response = await fetch(`/api/chat/${bot.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        webhookUrl,
        apiKey: apiKey.trim() || undefined,
      }),
    });
    const payload = (await response.json()) as BotChatThread;
    setThread(payload);
    setApiKey("");
    setSettingsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-30 inline-flex max-w-[260px] items-center gap-2 rounded-full bg-dusty px-4 py-3 text-sm font-medium text-ink shadow-[0_12px_30px_rgba(0,0,0,0.12)]"
      >
        <MessageCircle size={16} />
        Ask {bot.name}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/25">
          <button
            type="button"
            className="h-full flex-1"
            aria-label="Close chat"
            onClick={() => setOpen(false)}
          />
          <aside className="flex h-full w-full max-w-md flex-col border-l border-line bg-blush">
            <div className="border-b border-gray px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-stone">
                    {pageLabel(pathname)}
                  </p>
                  <h2 className="mt-1 font-serif text-3xl text-ink">{bot.name}</h2>
                  <a
                    href={bot.href}
                    className="mt-2 inline-block text-sm text-stone underline-offset-2 hover:underline"
                  >
                    Open in Grok Bot
                  </a>
                  {pageBots.length > 1 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {pageBots.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setBotId(item.id)}
                          className={`rounded-full px-3 py-1 text-xs ${
                            item.id === bot.id ? "bg-dusty text-ink" : "bg-white text-stone"
                          }`}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen((value) => !value)}
                    className="rounded-full p-2 text-stone hover:bg-hover"
                    aria-label="Drawer settings"
                  >
                    <Settings size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-full p-2 text-stone hover:bg-hover"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {settingsOpen ? (
                <div className="mt-4 space-y-3 rounded-2xl border border-gray bg-white p-3">
                  <TextField
                    value={webhookUrl}
                    onChange={(event) => setWebhookUrl(event.target.value)}
                    placeholder="Optional Grok Bot webhook URL"
                  />
                  <TextField
                    value={apiKey}
                    onChange={(event) => setApiKey(event.target.value)}
                    placeholder={
                      thread?.settings.hasApiKey
                        ? "xAI API key saved — enter a new key to replace"
                        : "Optional xAI API key"
                    }
                    type="password"
                  />
                  <PrimaryButton type="button" onClick={saveSettings}>
                    Save settings
                  </PrimaryButton>
                </div>
              ) : null}
            </div>

            <div className="studio-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {(thread?.messages ?? []).length === 0 ? (
                <p className="text-sm text-stone">
                  Workshop a note for {bot.name}. Messages stay with this bot across pages and reloads.
                </p>
              ) : (
                thread?.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`rounded-2xl px-3 py-2 text-sm leading-6 ${
                      message.role === "user" ? "bg-white text-ink" : "bg-gray text-ink"
                    }`}
                  >
                    {message.text}
                  </div>
                ))
              )}
            </div>

            <form
              className="border-t border-gray p-4"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage();
              }}
            >
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={`Write to ${bot.name}`}
                rows={3}
                className="w-full rounded-2xl border border-gray bg-white px-3 py-2 text-sm outline-none focus:border-dusty"
              />
              <div className="mt-3 flex justify-end gap-2">
                <GhostButton type="button" onClick={() => setOpen(false)}>
                  Close
                </GhostButton>
                <PrimaryButton type="submit" disabled={sending}>
                  Send
                </PrimaryButton>
              </div>
            </form>
          </aside>
        </div>
      ) : null}
    </>
  );
}
