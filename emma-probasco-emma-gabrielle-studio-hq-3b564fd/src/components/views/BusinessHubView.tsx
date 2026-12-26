"use client";

import { useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import {
  Card,
  CircleCheck,
  Eyebrow,
  InlineAdd,
  Modal,
  PageTitle,
  Pill,
  PrimaryButton,
  ProgressBar,
  TextField,
} from "@/components/ui";
import { createId, nowIso } from "@/lib/ids";
import type { Venture, VentureStatus } from "@/lib/types";

export function BusinessHubView() {
  const { state, patch } = useStudio();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  if (!state) return null;

  function updateVenture(id: string, updater: (venture: Venture) => Venture) {
    patch({
      ventures: state!.ventures.map((venture) =>
        venture.id === id ? { ...updater(venture), updatedAt: nowIso() } : venture,
      ),
    });
  }

  return (
    <div>
      <PageTitle
        title="Business hub"
        subtitle="The four studio pillars, each with a current focus, checklist, and notes."
        action={<PrimaryButton onClick={() => setOpen(true)}>+ New venture</PrimaryButton>}
      />

      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-4">
        {state.ventures.map((venture) => (
          <Card key={venture.id} className="flex min-h-[420px] flex-col">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif text-[28px] leading-tight">{venture.name}</h2>
              <Pill tone={venture.status === "Active" ? "sage" : "rose"}>{venture.status}</Pill>
            </div>
            <p className="mt-2 text-sm text-stone">{venture.summary}</p>
            <label className="mt-4 block">
              <Eyebrow>Current focus</Eyebrow>
              <textarea
                value={venture.focus}
                onChange={(event) =>
                  updateVenture(venture.id, (current) => ({
                    ...current,
                    focus: event.target.value,
                  }))
                }
                className="mt-2 h-16 w-full resize-none border-0 bg-transparent text-sm outline-none"
              />
            </label>
            <div className="mt-2">
              <div className="mb-2 flex justify-between text-xs text-stone">
                <span>Progress</span>
                <span>{venture.progress}%</span>
              </div>
              <ProgressBar value={venture.progress} />
            </div>
            <div className="mt-4 space-y-2">
              {venture.tasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3">
                  <CircleCheck
                    checked={task.done}
                    onChange={() =>
                      updateVenture(venture.id, (current) => {
                        const tasks = current.tasks.map((item) =>
                          item.id === task.id ? { ...item, done: !item.done } : item,
                        );
                        const progress = Math.round(
                          (tasks.filter((item) => item.done).length / Math.max(tasks.length, 1)) * 100,
                        );
                        return { ...current, tasks, progress };
                      })
                    }
                  />
                  <p className={`text-sm ${task.done ? "text-stone line-through" : ""}`}>{task.title}</p>
                </div>
              ))}
            </div>
            <InlineAdd
              placeholder="Add a task"
              onAdd={(title) =>
                updateVenture(venture.id, (current) => ({
                  ...current,
                  tasks: [...current.tasks, { id: createId("vt"), title, done: false }],
                }))
              }
            />
            <label className="mt-4 block flex-1">
              <Eyebrow>Notes & ideas</Eyebrow>
              <textarea
                value={venture.notes}
                onChange={(event) =>
                  updateVenture(venture.id, (current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
                className="mt-2 h-24 w-full resize-none rounded-xl bg-white px-3 py-2 text-sm outline-none"
              />
            </label>
          </Card>
        ))}
      </div>

      <Modal title="New venture" open={open} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            const stamp = nowIso();
            const venture: Venture = {
              id: createId("venture"),
              name: name.trim(),
              status: "Building" as VentureStatus,
              summary: "A new studio offering.",
              focus: "Define the first season of this work.",
              progress: 0,
              tasks: [],
              notes: "",
              createdAt: stamp,
              updatedAt: stamp,
            };
            patch({ ventures: [...state.ventures, venture] });
            setName("");
            setOpen(false);
          }}
        >
          <TextField
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Venture name"
          />
          <PrimaryButton type="submit">Create venture</PrimaryButton>
        </form>
      </Modal>
    </div>
  );
}
