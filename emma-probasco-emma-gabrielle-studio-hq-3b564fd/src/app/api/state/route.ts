import { json, readJson } from "@/lib/api";
import { moneySummary, patchState, readState } from "@/lib/store";
import type { StatePatch } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json({ ...state, summary: { money: moneySummary(state) } });
}

export async function PATCH(request: Request) {
  const patch = await readJson<StatePatch>(request);
  const state = await patchState(patch);
  return json({ ...state, summary: { money: moneySummary(state) } });
}

export async function PUT(request: Request) {
  return PATCH(request);
}
