import { json, notFound, readJson } from "@/lib/api";
import { nowIso } from "@/lib/ids";
import { updateState } from "@/lib/store";
import type { Client } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const patch = await readJson<Partial<Client>>(request);
  let updated: Client | undefined;
  const state = await updateState((draft) => {
    draft.clients = draft.clients.map((client) => {
      if (client.id !== id) return client;
      updated = { ...client, ...patch, id: client.id, updatedAt: nowIso() };
      return updated;
    });
  });
  if (!updated) return notFound("Client not found");
  return json({ client: updated, clients: state.clients });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  let found = false;
  const state = await updateState((draft) => {
    const next = draft.clients.filter((client) => client.id !== id);
    found = next.length !== draft.clients.length;
    draft.clients = next;
  });
  if (!found) return notFound("Client not found");
  return json({ ok: true, clients: state.clients });
}
