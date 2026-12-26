import { badRequest, json, readJson } from "@/lib/api";
import { createId, nowIso } from "@/lib/ids";
import { readState, updateState } from "@/lib/store";
import type { CalendarEvent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json(state.events);
}

export async function POST(request: Request) {
  const body = await readJson<Partial<CalendarEvent>>(request);
  if (!body.title?.trim() || !body.date) {
    return badRequest("title and date are required");
  }
  const stamp = nowIso();
  const event: CalendarEvent = {
    id: body.id ?? createId("event"),
    title: body.title.trim(),
    date: body.date,
    start: body.start ?? "09:00",
    end: body.end ?? "10:00",
    location: body.location,
    notes: body.notes,
    clientId: body.clientId,
    createdAt: stamp,
    updatedAt: stamp,
  };
  const state = await updateState((draft) => {
    draft.events.push(event);
  });
  return json({ event, events: state.events }, 201);
}
