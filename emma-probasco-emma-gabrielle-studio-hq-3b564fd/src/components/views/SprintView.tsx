"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, CircleCheck, Eyebrow, PageTitle, ProgressBar } from "@/components/ui";

export function SprintView({ embedded = false }: { embedded?: boolean }) {
  const { state, patch } = useStudio();
  if (!state) return null;

  const sprintGoals = state.goals.filter((goal) => state.sprint.goalIds.includes(goal.id));

  return (
    <div>
      {embedded ? (
        <h2 className="mb-4 font-serif text-3xl">Q1 2027 sprint</h2>
      ) : (
        <PageTitle title="Q1 sprint" subtitle={state.sprint.window} />
      )}

      <Card className="mb-4">
        <Eyebrow>Sprint theme</Eyebrow>
        <input
          value={state.sprint.theme}
          onChange={(event) =>
            patch({ sprint: { ...state.sprint, theme: event.target.value } })
          }
          className="mt-2 w-full border-0 bg-transparent font-serif text-4xl outline-none"
        />
        <div className="mt-4 flex items-center justify-between text-xs text-stone">
          <span>Sprint progress</span>
          <span>{state.sprint.progress}%</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={state.sprint.progress} />
        </div>
      </Card>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <Eyebrow>Sprint outcomes</Eyebrow>
          <div className="mt-4 space-y-3">
            {state.sprint.outcomes.map((outcome) => (
              <div key={outcome.id} className="flex items-start gap-3">
                <CircleCheck
                  checked={outcome.done}
                  onChange={() => {
                    const outcomes = state.sprint.outcomes.map((item) =>
                      item.id === outcome.id ? { ...item, done: !item.done } : item,
                    );
                    const progress = Math.round(
                      (outcomes.filter((item) => item.done).length / outcomes.length) * 100,
                    );
                    patch({ sprint: { ...state.sprint, outcomes, progress } });
                  }}
                />
                <p className={`text-sm ${outcome.done ? "text-stone line-through" : ""}`}>
                  {outcome.title}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <Eyebrow>Goals in this sprint</Eyebrow>
          <div className="mt-4 space-y-4">
            {sprintGoals.map((goal) => (
              <div key={goal.id}>
                <div className="mb-2 flex justify-between gap-3">
                  <p className="text-sm">{goal.title}</p>
                  <span className="text-xs text-stone">{goal.progress}%</span>
                </div>
                <ProgressBar value={goal.progress} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {state.sprint.months.map((month, index) => (
          <Card key={month.month}>
            <Eyebrow>{month.month}</Eyebrow>
            <input
              value={month.theme}
              onChange={(event) => {
                const months = state.sprint.months.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, theme: event.target.value } : item,
                );
                patch({ sprint: { ...state.sprint, months } });
              }}
              className="mt-2 w-full border-0 bg-transparent font-serif text-3xl outline-none"
            />
            <textarea
              value={month.focus}
              onChange={(event) => {
                const months = state.sprint.months.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, focus: event.target.value } : item,
                );
                patch({ sprint: { ...state.sprint, months } });
              }}
              className="mt-2 h-16 w-full resize-none border-0 bg-transparent text-sm outline-none"
            />
            <p className="text-sm text-stone">{month.notes}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
