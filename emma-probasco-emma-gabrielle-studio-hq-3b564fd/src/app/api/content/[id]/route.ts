import { json, notFound, readJson } from "@/lib/api";
import { nowIso } from "@/lib/ids";
import { updateState } from "@/lib/store";
import type { ContentItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const patch = await readJson<Partial<ContentItem>>(request);
  let updated: ContentItem | undefined;
  const state = await updateState((draft) => {
    draft.content = draft.content.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, ...patch, id: item.id, updatedAt: nowIso() };
      return updated;
    });
  });
  if (!updated) return notFound("Content not found");
  return json({ item: updated, content: state.content });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  let found = false;
  const state = await updateState((draft) => {
    const next = draft.content.filter((item) => item.id !== id);
    found = next.length !== draft.content.length;
    draft.content = next;
  });
  if (!found) return notFound("Content not found");
  return json({ ok: true, content: state.content });
}
