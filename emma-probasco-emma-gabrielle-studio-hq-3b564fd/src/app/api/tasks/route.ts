import { badRequest, json, readJson } from "@/lib/api";
import { createId, nowIso } from "@/lib/ids";
import { readState, updateState } from "@/lib/store";
import type { Task } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json(state.tasks);
}

export async function POST(request: Request) {
  const body = await readJson<Partial<Task>>(request);
  if (!body.title?.trim()) return badRequest("title is required");
  const stamp = nowIso();
  const task: Task = {
    id: body.id ?? createId("task"),
    title: body.title.trim(),
    done: body.done ?? false,
    quadrant: body.quadrant ?? "schedule",
    priority: body.priority ?? "medium",
    list: body.list ?? "priority",
    dueDate: body.dueDate,
    notes: body.notes,
    ventureId: body.ventureId,
    createdAt: stamp,
    updatedAt: stamp,
  };
  const state = await updateState((draft) => {
    draft.tasks.unshift(task);
  });
  return json({ task, tasks: state.tasks }, 201);
}
