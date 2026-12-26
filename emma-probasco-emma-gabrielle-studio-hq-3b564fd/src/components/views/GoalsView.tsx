"use client";

import { useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import { Card, CircleCheck, Eyebrow, PageTitle, Pill, ProgressBar } from "@/components/ui";
import { nowIso } from "@/lib/ids";
import type { GoalArea } from "@/lib/types";

const AREAS: Array<"All areas" | GoalArea> = [
  "All areas",
  "Studio",
  "Culinary",
  "Creative",
  "Wealth",
  "Wellness",
];

export function GoalsView({ embedded = false }: { embedded?: boolean }) {
  const { state, patch } = useStudio();
  const [area, setArea] = useState<(typeof AREAS)[number]>("All areas");
  if (!state) return null;

  const goals =
    area === "All areas" ? state.goals : state.goals.filter((goal) => goal.area === area);

  return (
    <div>
      {embedded ? (
        <h2 className="mb-4 font-serif text-3xl">Goals & vision</h2>
      ) : (
        <PageTitle
          title="Goals & vision"
          subtitle="The year ahead, the person you are becoming, and the work that gets you there."
        />
      )}

      <div className="mb-5 grid gap-3 lg:grid-cols-3">
        <Card>
          <Eyebrow>Word of the year</Eyebrow>
          <input
            value={state.vision.wordOfYear}
            onChange={(event) => patch({ vision: { wordOfYear: event.target.value } })}
            className="mt-2 w-full border-0 bg-transparent font-serif text-5xl outline-none"
          />
        </Card>
        <Card>
          <Eyebrow>2027 Vision</Eyebrow>
          <textarea
            value={state.vision.vision2027}
            onChange={(event) => patch({ vision: { vision2027: event.target.value } })}
            className="mt-2 h-32 w-full resize-none border-0 bg-transparent font-serif text-xl leading-7 outline-none"
          />
        </Card>
        <Card>
          <Eyebrow>Who I&apos;m becoming</Eyebrow>
          <textarea
            value={state.vision.whoImBecoming}
            onChange={(event) => patch({ vision: { whoImBecoming: event.target.value } })}
            className="mt-2 h-32 w-full resize-none border-0 bg-transparent font-serif text-xl leading-7 outline-none"
          />
        </Card>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {AREAS.map((item) => (
          <Pill key={item} active={area === item} onClick={() => setArea(item)}>
            {item}
          </Pill>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => (
          <Card key={goal.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>
                  {goal.area} · {goal.horizon}
                </Eyebrow>
                <h2 className="mt-2 font-serif text-[28px] leading-tight">{goal.title}</h2>
              </div>
              <span className="text-xs text-stone">{goal.progress}%</span>
            </div>
            <div className="mt-3">
              <ProgressBar value={goal.progress} />
            </div>
            <div className="mt-4 space-y-2">
              {goal.milestones.map((milestone) => (
                <div key={milestone.id} className="flex items-start gap-3">
                  <CircleCheck
                    checked={milestone.done}
                    onChange={() => {
                      const goalsNext = state.goals.map((item) => {
                        if (item.id !== goal.id) return item;
                        const milestones = item.milestones.map((entry) =>
                          entry.id === milestone.id ? { ...entry, done: !entry.done } : entry,
                        );
                        const progress = Math.round(
                          (milestones.filter((entry) => entry.done).length /
                            Math.max(milestones.length, 1)) *
                            100,
                        );
                        return { ...item, milestones, progress, updatedAt: nowIso() };
                      });
                      patch({ goals: goalsNext });
                    }}
                  />
                  <p className={`text-sm ${milestone.done ? "text-stone line-through" : ""}`}>
                    {milestone.title}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-stone">{goal.notes}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
