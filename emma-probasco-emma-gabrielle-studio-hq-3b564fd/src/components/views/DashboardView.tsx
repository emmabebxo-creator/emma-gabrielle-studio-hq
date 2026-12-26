"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, CircleCheck, Eyebrow, GhostButton, Pill } from "@/components/ui";
import { formatLongDate, formatShortDate, greetingFor, yearProgress } from "@/lib/dates";
import type { Leak, Task } from "@/lib/types";

export function DashboardView() {
  const { state, patch, mutate } = useStudio();
  if (!state) return null;

  const progress = yearProgress();
  const openLeaks = state.leaks.filter((leak) => leak.status === "open");
  const waiting = state.tasks.filter((task) => task.list === "waiting");
  const upcoming = [...state.events].sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));

  async function updateLeak(leak: Leak, status: Leak["status"]) {
    await patch({
      leaks: state!.leaks.map((item) =>
        item.id === leak.id
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item,
      ),
    });
  }

  async function toggle(task: Task) {
    await mutate(`/api/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({ done: !task.done }),
    });
  }

  return (
    <div>
      <Card className="mb-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Eyebrow>Leaks, Issues & Hang-ups</Eyebrow>
            <h2 className="mt-2 font-serif text-3xl">Nothing slips through</h2>
          </div>
          <Pill tone="rose">{openLeaks.length} open</Pill>
        </div>
        <div className="mt-4 space-y-3">
          {state.leaks.map((leak) => (
            <div key={leak.id} className="rounded-2xl bg-white px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-sm font-medium ${leak.status !== "open" ? "text-stone line-through" : ""}`}>
                    {leak.title}
                  </p>
                  <p className="mt-1 text-sm text-stone">{leak.detail}</p>
                </div>
                <Pill tone={leak.status === "open" ? "rose" : "neutral"}>{leak.status}</Pill>
              </div>
              {leak.status === "open" ? (
                <div className="mt-3 flex gap-2">
                  <GhostButton onClick={() => updateLeak(leak, "resolved")}>Resolve</GhostButton>
                  <GhostButton onClick={() => updateLeak(leak, "snoozed")}>Snooze</GhostButton>
                </div>
              ) : (
                <GhostButton className="mt-3" onClick={() => updateLeak(leak, "open")}>
                  Reopen
                </GhostButton>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-serif text-[46px] leading-none tracking-[-0.03em]">
            {greetingFor()}, {state.meta.founder}
          </h1>
          <p className="mt-2 text-sm text-stone">{formatLongDate()}</p>
        </div>
        <div>
          <Eyebrow>Year in view</Eyebrow>
          <div className="mt-2 flex gap-1.5 text-[11px] tracking-[0.12em] text-stone">
            {progress.letters.map((letter, index) => (
              <span key={`${letter}-${index}`} className={index === progress.currentIndex ? "text-ink" : ""}>
                {letter}
              </span>
            ))}
          </div>
          <div className="mt-2 h-1 w-44 overflow-hidden rounded-full bg-gray">
            <div className="h-full bg-dusty" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <Eyebrow>Today & upcoming</Eyebrow>
          <div className="mt-4 space-y-3">
            {upcoming.map((event) => (
              <div key={event.id} className="rounded-2xl bg-white px-3 py-3">
                <p className="text-sm font-medium">{event.title}</p>
                <p className="mt-1 text-xs text-stone">
                  {formatShortDate(event.date)} · {event.start}–{event.end}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <Eyebrow>Top 3 focus</Eyebrow>
          <div className="mt-4 space-y-2">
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
          <Eyebrow>Waiting on Emma</Eyebrow>
          <div className="mt-4 space-y-3">
            {waiting.map((task) => (
              <div key={task.id} className="flex items-start gap-3">
                <CircleCheck checked={task.done} onChange={() => toggle(task)} />
                <div>
                  <p className={`text-sm ${task.done ? "text-stone line-through" : ""}`}>{task.title}</p>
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
