"use client";

import { useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import {
  Card,
  GhostButton,
  Modal,
  PageTitle,
  Pill,
  PrimaryButton,
  TextArea,
  TextField,
} from "@/components/ui";
import type { ContentChannel, ContentItem, ContentStage } from "@/lib/types";

const STAGES: ContentStage[] = ["Idea", "Scripting", "Filming", "Editing", "Scheduled"];

const CHANNELS = [
  "All",
  "YouTube",
  "Substack",
  "Instagram",
  "Books & Little Nature Chefs",
] as const;

export function ContentView({ embedded = false }: { embedded?: boolean }) {
  const { state, mutate } = useStudio();
  const [view, setView] = useState<"board" | "list">("board");
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    platform: "Instagram",
    channel: "Instagram" as ContentChannel,
    pillar: "Studio",
    notes: "",
    stage: "Idea" as ContentStage,
  });

  if (!state) return null;

  const filtered = state.content.filter(
    (item) => channel === "All" || item.channel === channel,
  );

  async function move(item: ContentItem, stage: ContentStage) {
    await mutate(`/api/content/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ stage }),
    });
  }

  return (
    <div>
      {embedded ? (
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-serif text-3xl">Content System</h2>
          <PrimaryButton onClick={() => setOpen(true)}>New content</PrimaryButton>
        </div>
      ) : (
        <PageTitle
          title="Content planner"
          subtitle="Ideas, scripts, filming, and the pieces already scheduled."
          action={<PrimaryButton onClick={() => setOpen(true)}>New content</PrimaryButton>}
        />
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Pill active={view === "board"} onClick={() => setView("board")}>
          Board
        </Pill>
        <Pill active={view === "list"} onClick={() => setView("list")}>
          List
        </Pill>
        {CHANNELS.map((item) => (
          <Pill key={item} active={channel === item} onClick={() => setChannel(item)}>
            {item}
          </Pill>
        ))}
      </div>

      {view === "board" ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {STAGES.map((stage) => {
            const items = filtered.filter((item) => item.stage === stage);
            return (
              <div key={stage} className="min-w-0">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="font-serif text-2xl">{stage}</h2>
                  <span className="text-xs text-stone">{items.length}</span>
                </div>
                <div className="space-y-3">
                  {items.map((item) => (
                    <Card key={item.id} className="p-4">
                      <p className="text-sm font-medium leading-5">{item.title}</p>
                      <p className="mt-2 text-xs text-stone">
                        {item.channel} · {item.pillar}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-stone">{item.notes}</p>
                      <select
                        value={item.stage}
                        onChange={(event) => move(item, event.target.value as ContentStage)}
                        className="mt-3 w-full rounded-xl border border-taupe bg-white px-3 py-1.5 text-xs"
                      >
                        {STAGES.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="space-y-3">
            {filtered.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-taupe py-3 last:border-0">
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-stone">
                    {item.channel} · {item.pillar}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Pill>{item.stage}</Pill>
                  <GhostButton
                    onClick={() => {
                      const index = STAGES.indexOf(item.stage);
                      const next = STAGES[Math.min(index + 1, STAGES.length - 1)];
                      move(item, next);
                    }}
                  >
                    Advance
                  </GhostButton>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Modal title="New content" open={open} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            await mutate("/api/content", {
              method: "POST",
              body: JSON.stringify(form),
            });
            setForm({
              title: "",
              platform: "Instagram",
              channel: "Instagram",
              pillar: "Studio",
              notes: "",
              stage: "Idea",
            });
            setOpen(false);
          }}
        >
          <TextField
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Title"
            required
          />
          <select
            value={form.channel}
            onChange={(event) =>
              setForm({
                ...form,
                channel: event.target.value as ContentChannel,
                platform: event.target.value,
              })
            }
            className="w-full rounded-xl border border-gray bg-white px-3 py-2 text-sm"
          >
            {CHANNELS.filter((item) => item !== "All").map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <TextField
            value={form.pillar}
            onChange={(event) => setForm({ ...form, pillar: event.target.value })}
            placeholder="Pillar"
          />
          <TextArea
            value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
            placeholder="Notes"
            rows={3}
          />
          <PrimaryButton type="submit">Add content</PrimaryButton>
        </form>
      </Modal>
    </div>
  );
}
