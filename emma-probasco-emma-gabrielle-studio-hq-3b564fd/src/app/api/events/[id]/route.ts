import { json, notFound, readJson } from "@/lib/api";
import { nowIso } from "@/lib/ids";
import { updateState } from "@/lib/store";
import type { CalendarEvent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const patch = await readJson<Partial<CalendarEvent>>(request);
  let updated: CalendarEvent | undefined;
  const state = await updateState((draft) => {
    draft.events = draft.events.map((event) => {
      if (event.id !== id) return event;
      updated = { ...event, ...patch, id: event.id, updatedAt: nowIso() };
      return updated;
    });
  });
  if (!updated) return notFound("Event not found");
  return json({ event: updated, events: state.events });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  let found = false;
  const state = await updateState((draft) => {
    const next = draft.events.filter((event) => event.id !== id);
    found = next.length !== draft.events.length;
    draft.events = next;
  });
  if (!found) return notFound("Event not found");
  return json({ ok: true, events: state.events });
}
