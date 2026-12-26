import { badRequest, json, readJson } from "@/lib/api";
import { createId, nowIso } from "@/lib/ids";
import { readState, updateState } from "@/lib/store";
import type { Client } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json(state.clients);
}

export async function POST(request: Request) {
  const body = await readJson<Partial<Client>>(request);
  if (!body.name?.trim()) return badRequest("name is required");
  const stamp = nowIso();
  const client: Client = {
    id: body.id ?? createId("client"),
    name: body.name.trim(),
    status: body.status ?? "Awaiting Reply",
    service: body.service ?? "",
    dateLabel: body.dateLabel ?? "",
    date: body.date,
    time: body.time,
    location: body.location,
    amount: body.amount,
    dietary: body.dietary,
    notes: body.notes ?? "",
    links: body.links ?? [],
    createdAt: stamp,
    updatedAt: stamp,
  };
  const state = await updateState((draft) => {
    draft.clients.unshift(client);
  });
  return json({ client, clients: state.clients }, 201);
}
