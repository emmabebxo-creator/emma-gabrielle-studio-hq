import { json, notFound, readJson } from "@/lib/api";
import { moneySummary, updateState } from "@/lib/store";
import type { MoneyEntry } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const patch = await readJson<Partial<MoneyEntry>>(request);
  let updated: MoneyEntry | undefined;
  const state = await updateState((draft) => {
    draft.money.entries = draft.money.entries.map((entry) => {
      if (entry.id !== id) return entry;
      updated = { ...entry, ...patch, id: entry.id };
      return updated;
    });
  });
  if (!updated) return notFound("Money entry not found");
  return json({ entry: updated, money: state.money, summary: moneySummary(state) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  let found = false;
  const state = await updateState((draft) => {
    const next = draft.money.entries.filter((entry) => entry.id !== id);
    found = next.length !== draft.money.entries.length;
    draft.money.entries = next;
  });
  if (!found) return notFound("Money entry not found");
  return json({ ok: true, money: state.money, summary: moneySummary(state) });
}
