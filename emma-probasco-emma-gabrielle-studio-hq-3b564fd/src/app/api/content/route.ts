import { badRequest, json, readJson } from "@/lib/api";
import { createId, nowIso } from "@/lib/ids";
import { readState, updateState } from "@/lib/store";
import type { ContentChannel, ContentItem } from "@/lib/types";

function inferChannel(platform: string): ContentChannel {
  const value = platform.toLowerCase();
  if (value.includes("youtube")) return "YouTube";
  if (value.includes("substack") || value.includes("newsletter")) return "Substack";
  if (value.includes("book") || value.includes("nature")) return "Books & Little Nature Chefs";
  return "Instagram";
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json(state.content);
}

export async function POST(request: Request) {
  const body = await readJson<Partial<ContentItem>>(request);
  if (!body.title?.trim()) return badRequest("title is required");
  const stamp = nowIso();
  const item: ContentItem = {
    id: body.id ?? createId("content"),
    title: body.title.trim(),
    stage: body.stage ?? "Idea",
    platform: body.platform ?? "Instagram",
    channel: body.channel ?? inferChannel(body.platform ?? "Instagram"),
    pillar: body.pillar ?? "Studio",
    notes: body.notes ?? "",
    scheduledFor: body.scheduledFor,
    createdAt: stamp,
    updatedAt: stamp,
  };
  const state = await updateState((draft) => {
    draft.content.unshift(item);
  });
  return json({ item, content: state.content }, 201);
}
