"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, CircleCheck, Eyebrow, InlineAdd, PageTitle } from "@/components/ui";
import type { Quadrant, Task } from "@/lib/types";

const QUADRANTS: { id: Quadrant; title: string; hint: string }[] = [
  { id: "do_now", title: "Do now", hint: "Urgent and important" },
  { id: "schedule", title: "Schedule it", hint: "Important, not urgent" },
  { id: "delegate", title: "Delegate or batch", hint: "Urgent, less important" },
  { id: "let_go", title: "Let go", hint: "Neither urgent nor important" },
];

export function PrioritiesView({ embedded = false }: { embedded?: boolean }) {
  const { state, mutate, patch } = useStudio();
  if (!state) return null;

  async function toggle(task: Task) {
    await mutate(`/api/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({ done: !task.done }),
    });
  }

  async function move(task: Task, quadrant: Quadrant) {
    await mutate(`/api/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({ quadrant }),
    });
  }

  return (
    <div>
      {embedded ? (
        <h2 className="mb-4 font-serif text-3xl">Priorities</h2>
      ) : (
        <PageTitle
          title="Priorities"
          subtitle="Sort everything on your mind by what truly matters. Move a task with the menu beside it."
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {QUADRANTS.map((quadrant) => {
          const tasks = state.tasks.filter((task) => task.quadrant === quadrant.id);
          return (
            <Card key={quadrant.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl">{quadrant.title}</h2>
                  <p className="text-sm text-stone">{quadrant.hint}</p>
                </div>
                <span className="text-xs text-stone">{tasks.length}</span>
              </div>
              <div className="mt-4 space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-3">
                    <CircleCheck checked={task.done} onChange={() => toggle(task)} />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm ${task.done ? "text-stone line-through" : ""}`}>
                        {task.title}
                      </p>
                    </div>
                    <select
                      value={task.quadrant}
                      onChange={(event) => move(task, event.target.value as Quadrant)}
                      className="rounded-full border border-taupe bg-white px-2 py-1 text-[11px] text-stone outline-none"
                    >
                      {QUADRANTS.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.title}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              <InlineAdd
                placeholder="Add here"
                onAdd={(title) =>
                  mutate("/api/tasks", {
                    method: "POST",
                    body: JSON.stringify({
                      title,
                      quadrant: quadrant.id,
                      list: "priority",
                    }),
                  })
                }
              />
            </Card>
          );
        })}
      </div>

      <Card className="mt-4">
        <Eyebrow>Brain dump</Eyebrow>
        <p className="mt-1 text-sm text-stone">Empty your head first, sort it later.</p>
        <div className="mt-4 space-y-2">
          {state.brainDump.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3 rounded-xl bg-white px-3 py-2">
              <p className="text-sm">{item.text}</p>
              <button
                type="button"
                className="text-xs text-stone"
                onClick={() =>
                  patch({
                    brainDump: state.brainDump.filter((entry) => entry.id !== item.id),
                  })
                }
              >
                Clear
              </button>
            </div>
          ))}
        </div>
        <InlineAdd
          placeholder="Drop a thought"
          onAdd={(text) =>
            patch({
              brainDump: [
                { id: `dump_${Date.now()}`, text, createdAt: new Date().toISOString() },
                ...state.brainDump,
              ],
            })
          }
        />
      </Card>
    </div>
  );
}
