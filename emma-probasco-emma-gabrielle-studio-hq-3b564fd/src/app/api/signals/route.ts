import { badRequest, json, readJson } from "@/lib/api";
import { createId, nowIso } from "@/lib/ids";
import { readState, updateState } from "@/lib/store";
import type { Signal } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json(state.signals);
}

export async function POST(request: Request) {
  const body = await readJson<Partial<Signal>>(request);
  if (!body.title?.trim() || !body.body?.trim()) {
    return badRequest("title and body are required");
  }
  const signal: Signal = {
    id: body.id ?? createId("signal"),
    from: body.from ?? "Studio",
    title: body.title.trim(),
    body: body.body.trim(),
    kind: body.kind ?? "Updates",
    nextAction: body.nextAction ?? "Review and decide the next studio step.",
    status: body.status ?? "Open",
    createdAt: nowIso(),
    read: body.read ?? false,
  };
  const state = await updateState((draft) => {
    draft.signals.unshift(signal);
  });
  return json({ signal, signals: state.signals }, 201);
}

export async function PATCH(request: Request) {
  const body = await readJson<Partial<Signal> & { id?: string }>(request);
  if (!body.id) return badRequest("id is required");
  const state = await updateState((draft) => {
    draft.signals = draft.signals.map((signal) =>
      signal.id === body.id
        ? {
            ...signal,
            ...body,
            id: signal.id,
            read: body.status === "Resolved" ? true : (body.read ?? signal.read),
          }
        : signal,
    );
  });
  return json(state.signals);
}
