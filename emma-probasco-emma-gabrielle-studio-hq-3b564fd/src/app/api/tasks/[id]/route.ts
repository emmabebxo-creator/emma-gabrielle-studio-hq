import { json, notFound, readJson } from "@/lib/api";
import { nowIso } from "@/lib/ids";
import { updateState } from "@/lib/store";
import type { Task } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const patch = await readJson<Partial<Task>>(request);
  let updated: Task | undefined;
  const state = await updateState((draft) => {
    draft.tasks = draft.tasks.map((task) => {
      if (task.id !== id) return task;
      updated = { ...task, ...patch, id: task.id, updatedAt: nowIso() };
      return updated;
    });
  });
  if (!updated) return notFound("Task not found");
  return json({ task: updated, tasks: state.tasks });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  let found = false;
  const state = await updateState((draft) => {
    const next = draft.tasks.filter((task) => task.id !== id);
    found = next.length !== draft.tasks.length;
    draft.tasks = next;
  });
  if (!found) return notFound("Task not found");
  return json({ ok: true, tasks: state.tasks });
}
