"use client";

import { useEffect, useRef } from "react";
import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, PageTitle, Pill } from "@/components/ui";
import type { MomentumMove, MomentumStatus } from "@/lib/types";
import { GoalsView } from "./GoalsView";
import { PrioritiesView } from "./PrioritiesView";
import { SprintView } from "./SprintView";

function AutoTextarea({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const field = ref.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      rows={2}
      onChange={(event) => onChange(event.target.value)}
      className="mt-1 w-full resize-none overflow-hidden border-0 bg-transparent text-sm leading-6 text-stone outline-none"
    />
  );
}

const STATUS_LABEL: Record<MomentumStatus, string> = {
  open: "New idea",
  in_motion: "In motion",
  saved: "Saved",
  dismissed: "Dismissed",
};

export function StrategyView() {
  const { state, patch } = useStudio();
  if (!state) return null;

  function updateMove(id: string, changes: Partial<MomentumMove>) {
    const momentum = state!.momentum.map((item) =>
      item.id === id ? { ...item, ...changes } : item,
    );
    patch({ momentum });
  }

  return (
    <div>
      <PageTitle
        title="Strategy & Priorities"
        subtitle="Daily momentum, the Eisenhower matrix, and the year ahead."
      />

      <Card className="mb-6">
        <Eyebrow>3 Daily Momentum Moves</Eyebrow>
        <p className="mt-2 text-sm text-stone">
          Three fresh, creative needle-movers from your Chief of Staff — separate from your to-do list.
        </p>
        <div className="mt-4 space-y-3">
          {state.momentum.map((move) => (
            <div
              key={move.id}
              className={`rounded-2xl bg-white px-4 py-3 ${
                move.status === "dismissed" ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <input
                    value={move.title}
                    onChange={(event) => updateMove(move.id, { title: event.target.value })}
                    className="w-full border-0 bg-transparent text-sm font-medium outline-none"
                  />
                  <AutoTextarea
                    value={move.detail}
                    onChange={(detail) => updateMove(move.id, { detail })}
                  />
                </div>
                <Pill tone={move.status === "open" ? "rose" : "sage"}>
                  {STATUS_LABEL[move.status]}
                </Pill>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {move.status === "dismissed" ? (
                  <Pill onClick={() => updateMove(move.id, { status: "open" })}>Restore</Pill>
                ) : (
                  <>
                    <Pill
                      active={move.status === "in_motion"}
                      onClick={() => updateMove(move.id, { status: "in_motion" })}
                    >
                      In motion
                    </Pill>
                    <Pill
                      active={move.status === "saved"}
                      onClick={() => updateMove(move.id, { status: "saved" })}
                    >
                      Saved
                    </Pill>
                    <Pill onClick={() => updateMove(move.id, { status: "dismissed" })}>
                      Dismiss
                    </Pill>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <PrioritiesView embedded />
      <div className="mt-8">
        <GoalsView embedded />
      </div>
      <div className="mt-8">
        <SprintView embedded />
      </div>
    </div>
  );
}
