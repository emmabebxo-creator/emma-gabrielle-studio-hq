"use client";

import { useStudio } from "@/components/StudioProvider";
import {
  Card,
  CircleCheck,
  Eyebrow,
  InlineAdd,
  Pill,
} from "@/components/ui";
import { formatLongDate, greetingFor, yearProgress } from "@/lib/dates";
import type { Task } from "@/lib/types";

export function TodayView() {
  const { state, patch, mutate } = useStudio();
  if (!state) return null;

  const progress = yearProgress();
  const todayTasks = state.tasks.filter((task) => task.list === "today");
  const waiting = state.tasks.filter((task) => task.list === "waiting");

  async function toggle(task: Task) {
    await mutate(`/api/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({ done: !task.done }),
    });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-serif text-[46px] leading-none tracking-[-0.03em]">
            {greetingFor()}, {state.meta.founder}
          </h1>
          <p className="mt-2 text-sm text-stone">{formatLongDate()}</p>
        </div>
        <div className="flex flex-wrap items-end gap-8">
          <label className="block">
            <Eyebrow>Word of the year</Eyebrow>
            <input
              value={state.vision.wordOfYear}
              onChange={(event) =>
                patch({ vision: { wordOfYear: event.target.value } })
              }
              className="mt-1 w-36 border-0 bg-transparent font-serif text-3xl outline-none"
            />
          </label>
          <div>
            <Eyebrow>Year in view</Eyebrow>
            <div className="mt-2 flex gap-1.5 text-[11px] tracking-[0.12em] text-stone">
              {progress.letters.map((letter, index) => (
                <span
                  key={`${letter}-${index}`}
                  className={index === progress.currentIndex ? "text-rose" : ""}
                >
                  {letter}
                </span>
              ))}
            </div>
            <div className="mt-2 h-1 w-44 overflow-hidden rounded-full bg-hover">
              <div className="h-full bg-rose" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {state.horizons.map((card, index) => (
          <Card key={card.label} className="min-h-[132px]">
            <Eyebrow>{card.label}</Eyebrow>
            <textarea
              value={card.value}
              rows={2}
              onChange={(event) => {
                const horizons = state.horizons.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, value: event.target.value } : item,
                );
                patch({ horizons });
              }}
              className="mt-2 h-16 w-full resize-none border-0 bg-transparent font-serif text-[26px] leading-tight outline-none"
            />
            <textarea
              value={card.detail}
              onChange={(event) => {
                const horizons = state.horizons.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, detail: event.target.value } : item,
                );
                patch({ horizons });
              }}
              className="mt-1 h-14 w-full resize-none border-0 bg-transparent text-sm leading-5 text-stone outline-none"
            />
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <Eyebrow>Today&apos;s focus</Eyebrow>
          <textarea
            value={state.today.intention}
            onChange={(event) => patch({ today: { intention: event.target.value } })}
            className="mt-3 h-28 w-full resize-none border-0 bg-transparent font-serif text-2xl leading-snug outline-none"
          />
          <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-stone">Top 3</p>
          <div className="mt-2 space-y-2">
            {state.today.topThree.map((item, index) => (
              <textarea
                key={`top-${index}`}
                value={item}
                rows={2}
                onChange={(event) => {
                  const topThree = [...state.today.topThree];
                  topThree[index] = event.target.value;
                  patch({ today: { topThree } });
                }}
                className="w-full resize-none rounded-xl bg-white px-3 py-2 text-sm leading-5 outline-none"
              />
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <Eyebrow>To do today</Eyebrow>
            <span className="text-xs text-stone">
              {todayTasks.filter((task) => !task.done).length} open
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {todayTasks.map((task) => (
              <div key={task.id} className="flex items-start gap-3">
                <CircleCheck checked={task.done} onChange={() => toggle(task)} />
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${task.done ? "text-stone line-through" : ""}`}>
                    {task.title}
                  </p>
                </div>
                <Pill tone={task.priority === "high" ? "rose" : "neutral"}>{task.priority}</Pill>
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
                  quadrant: "do_now",
                  priority: "medium",
                }),
              })
            }
          />
        </Card>

        <Card>
          <Eyebrow>Waiting on Emma</Eyebrow>
          <div className="mt-4 space-y-3">
            {waiting.map((task) => (
              <div key={task.id} className="flex items-start gap-3">
                <CircleCheck checked={task.done} onChange={() => toggle(task)} />
                <div>
                  <p className={`text-sm ${task.done ? "text-stone line-through" : ""}`}>
                    {task.title}
                  </p>
                  {task.notes ? <p className="mt-1 text-xs text-stone">{task.notes}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
