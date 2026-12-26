"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useStudio } from "@/components/StudioProvider";
import { Card, CircleCheck, Eyebrow, InlineAdd, PageTitle } from "@/components/ui";
import { formatLongDate, hourLabel, parseIsoDate, timeToMinutes, toIsoDate } from "@/lib/dates";

export function DailyPlannerView() {
  const { state, patch, mutate } = useStudio();
  const params = useSearchParams();
  const date = params.get("date") || toIsoDate();
  const day = parseIsoDate(date);

  const events = useMemo(
    () => (state ? state.events.filter((event) => event.date === date) : []),
    [date, state],
  );

  if (!state) return null;

  const todos = state.tasks.filter(
    (task) => task.list === "today" || task.dueDate === date,
  );

  return (
    <div>
      <PageTitle
        title={formatLongDate(day)}
        subtitle="Focus, top three, and the hours of the day."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-4">
          <Card>
            <Eyebrow>Focus</Eyebrow>
            <textarea
              value={state.today.intention}
              onChange={(event) => patch({ today: { intention: event.target.value } })}
              className="mt-3 h-28 w-full resize-none border-0 bg-transparent font-serif text-2xl leading-snug outline-none"
            />
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-stone">Top 3</p>
            <div className="mt-2 space-y-2">
              {state.today.topThree.map((item, index) => (
                <div key={`daily-top-${index}`} className="flex items-start gap-3">
                  <span className="mt-1 h-[18px] w-[18px] rounded-full border border-line" />
                  <input
                    value={item}
                    onChange={(event) => {
                      const topThree = [...state.today.topThree];
                      topThree[index] = event.target.value;
                      patch({ today: { topThree } });
                    }}
                    className="w-full border-0 bg-transparent text-sm outline-none"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <Eyebrow>To do list</Eyebrow>
            <div className="mt-4 space-y-3">
              {todos.map((task) => (
                <div key={task.id} className="flex items-start gap-3">
                  <CircleCheck
                    checked={task.done}
                    onChange={() =>
                      mutate(`/api/tasks/${task.id}`, {
                        method: "PATCH",
                        body: JSON.stringify({ done: !task.done }),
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
                mutate("/api/tasks", {
                  method: "POST",
                  body: JSON.stringify({
                    title,
                    list: "today",
                    dueDate: date,
                    quadrant: "do_now",
                  }),
                })
              }
            />
          </Card>
        </div>

        <Card>
          <Eyebrow>Schedule</Eyebrow>
          <div className="mt-4 space-y-0">
            {Array.from({ length: 14 }, (_, index) => {
              const hour = 7 + index;
              const slotEvents = events.filter((event) => {
                const startHour = Math.floor(timeToMinutes(event.start) / 60);
                return startHour === hour;
              });
              return (
                <div key={hour} className="grid grid-cols-[88px_1fr] gap-3 border-t border-taupe py-3">
                  <p className="text-xs text-stone">{hourLabel(index)}</p>
                  <div className="space-y-2">
                    {slotEvents.map((event) => (
                      <div key={event.id} className="rounded-xl bg-white px-3 py-2">
                        <p className="text-sm">{event.title}</p>
                        <p className="text-xs text-stone">
                          {event.start}–{event.end}
                          {event.location ? ` · ${event.location}` : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
