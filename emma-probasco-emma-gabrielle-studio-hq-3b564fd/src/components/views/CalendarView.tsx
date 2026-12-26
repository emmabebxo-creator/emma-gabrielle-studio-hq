"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, GhostButton, PageTitle, PrimaryButton } from "@/components/ui";
import { addDays, formatLongDate, monthMatrix, parseIsoDate, startOfWeek, toIsoDate } from "@/lib/dates";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView() {
  const { state } = useStudio();
  const today = toIsoDate();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [mode, setMode] = useState<"month" | "week">("month");
  const [selected, setSelected] = useState(today);

  const cells = useMemo(
    () => monthMatrix(cursor.year, cursor.month),
    [cursor.month, cursor.year],
  );
  const weekStart = startOfWeek(selected);
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  if (!state) return null;

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  function eventsOn(date: string) {
    return state!.events.filter((event) => event.date === date);
  }

  return (
    <div>
      <PageTitle
        title="Calendar"
        subtitle="Studio days, classes, and kitchen services."
        action={
          <div className="flex gap-2">
            <GhostButton onClick={() => setMode("month")} className={mode === "month" ? "bg-hover" : ""}>
              Month
            </GhostButton>
            <GhostButton onClick={() => setMode("week")} className={mode === "week" ? "bg-hover" : ""}>
              Week
            </GhostButton>
          </div>
        }
      />

      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-3xl">{mode === "month" ? monthLabel : `Week of ${weekStart}`}</h2>
        <div className="flex gap-2">
          <GhostButton
            onClick={() => {
              if (mode === "month") {
                const next = new Date(cursor.year, cursor.month - 1, 1);
                setCursor({ year: next.getFullYear(), month: next.getMonth() });
              } else {
                setSelected(addDays(selected, -7));
              }
            }}
          >
            Previous
          </GhostButton>
          <GhostButton
            onClick={() => {
              setSelected(today);
              const now = new Date();
              setCursor({ year: now.getFullYear(), month: now.getMonth() });
            }}
          >
            Today
          </GhostButton>
          <GhostButton
            onClick={() => {
              if (mode === "month") {
                const next = new Date(cursor.year, cursor.month + 1, 1);
                setCursor({ year: next.getFullYear(), month: next.getMonth() });
              } else {
                setSelected(addDays(selected, 7));
              }
            }}
          >
            Next
          </GhostButton>
        </div>
      </div>

      {mode === "month" ? (
        <Card className="overflow-hidden p-0">
          <div className="grid grid-cols-7 border-b border-taupe bg-hover/60 text-center text-[11px] uppercase tracking-[0.14em] text-stone">
            {WEEKDAYS.map((day) => (
              <div key={day} className="px-2 py-3">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((date, index) => (
              <button
                key={`${date}-${index}`}
                type="button"
                disabled={!date}
                onClick={() => date && setSelected(date)}
                className={`min-h-[108px] border-b border-r border-taupe p-2 text-left align-top ${
                  date === selected ? "bg-white" : "bg-blush"
                } ${date === today ? "ring-1 ring-inset ring-rose/40" : ""}`}
              >
                {date ? (
                  <>
                    <span className="text-sm">{Number(date.slice(-2))}</span>
                    <div className="mt-2 space-y-1">
                      {eventsOn(date).map((event) => (
                        <p key={event.id} className="truncate rounded-md bg-white px-1.5 py-0.5 text-[11px] text-rose-deep">
                          {event.title}
                        </p>
                      ))}
                    </div>
                  </>
                ) : null}
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-7">
          {weekDays.map((date) => (
            <Card key={date} className={date === selected ? "bg-hover" : ""}>
              <button type="button" onClick={() => setSelected(date)} className="w-full text-left">
                <Eyebrow>{date}</Eyebrow>
              </button>
              <div className="mt-3 space-y-2">
                {eventsOn(date).map((event) => (
                  <div key={event.id}>
                    <p className="text-sm">{event.title}</p>
                    <p className="text-xs text-stone">
                      {event.start}–{event.end}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Eyebrow>Selected day</Eyebrow>
            <h3 className="mt-1 font-serif text-3xl">{formatLongDate(parseIsoDate(selected))}</h3>
          </div>
          <Link href={`/daily?date=${selected}`}>
            <PrimaryButton>Open daily planner</PrimaryButton>
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {eventsOn(selected).length === 0 ? (
            <p className="text-sm text-stone">No studio events on this day.</p>
          ) : (
            eventsOn(selected).map((event) => (
              <div key={event.id} className="rounded-2xl bg-white px-4 py-3">
                <p className="text-sm font-medium">{event.title}</p>
                <p className="mt-1 text-xs text-stone">
                  {event.start}–{event.end}
                  {event.location ? ` · ${event.location}` : ""}
                </p>
                {event.notes ? <p className="mt-2 text-sm text-stone">{event.notes}</p> : null}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
