"use client";

import { useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import {
  Card,
  Eyebrow,
  Modal,
  PageTitle,
  Pill,
  PrimaryButton,
  TextArea,
  TextField,
} from "@/components/ui";
import type { Signal, SignalKind, SignalStatus } from "@/lib/types";

const FILTERS: Array<"All" | SignalKind> = ["All", "Wins", "Updates", "Leaks", "Bot Handoffs"];
const STATUSES: SignalStatus[] = ["Open", "Approved", "Resolved"];

export function SignalsView() {
  const { state, mutate } = useStudio();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    from: "Chief of Staff",
    title: "",
    body: "",
    kind: "Updates" as SignalKind,
    nextAction: "",
  });
  if (!state) return null;

  const signals =
    filter === "All" ? state.signals : state.signals.filter((signal) => signal.kind === filter);

  async function update(signal: Signal, patch: Partial<Signal>) {
    await mutate("/api/signals", {
      method: "PATCH",
      body: JSON.stringify({ id: signal.id, ...patch }),
    });
  }

  return (
    <div>
      <PageTitle
        title="Studio Signals"
        subtitle="Wins, updates, leaks, and bot handoffs across the studio."
        action={<PrimaryButton onClick={() => setOpen(true)}>Add signal</PrimaryButton>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Pill key={item} active={filter === item} onClick={() => setFilter(item)}>
            {item}
          </Pill>
        ))}
      </div>

      <div className="space-y-3">
        {signals.map((signal) => (
          <Card key={signal.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Eyebrow>{signal.from}</Eyebrow>
                <h2 className="mt-2 font-serif text-3xl">{signal.title}</h2>
              </div>
              <div className="flex gap-2">
                <Pill tone="rose">{signal.kind}</Pill>
                <Pill>{signal.status}</Pill>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone">{signal.body}</p>
            <p className="mt-3 text-sm">
              <span className="text-stone">Next action · </span>
              {signal.nextAction}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {STATUSES.map((status) => (
                <Pill
                  key={status}
                  active={signal.status === status}
                  onClick={() => update(signal, { status })}
                >
                  {status}
                </Pill>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Modal title="Add signal" open={open} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            await mutate("/api/signals", {
              method: "POST",
              body: JSON.stringify(form),
            });
            setOpen(false);
            setForm({ ...form, title: "", body: "", nextAction: "" });
          }}
        >
          <TextField
            value={form.from}
            onChange={(event) => setForm({ ...form, from: event.target.value })}
            placeholder="Source bot"
          />
          <TextField
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Title"
            required
          />
          <select
            value={form.kind}
            onChange={(event) => setForm({ ...form, kind: event.target.value as SignalKind })}
            className="w-full rounded-xl border border-gray bg-white px-3 py-2 text-sm"
          >
            {FILTERS.filter((item) => item !== "All").map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <TextArea
            value={form.body}
            onChange={(event) => setForm({ ...form, body: event.target.value })}
            placeholder="Context"
            rows={3}
            required
          />
          <TextField
            value={form.nextAction}
            onChange={(event) => setForm({ ...form, nextAction: event.target.value })}
            placeholder="Recommended next action"
          />
          <PrimaryButton type="submit">Save signal</PrimaryButton>
        </form>
      </Modal>
    </div>
  );
}
