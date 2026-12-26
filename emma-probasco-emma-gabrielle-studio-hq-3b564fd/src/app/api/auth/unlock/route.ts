import { NextResponse } from "next/server";
import {
  createSessionToken,
  isPageLockEnabled,
  isValidPasscode,
  SESSION_COOKIE,
  sessionCookieOptions,
  sessionSecret,
} from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isPageLockEnabled()) {
    return NextResponse.json({ ok: true, locked: false });
  }

  let passcode = "";
  try {
    const body = (await request.json()) as { passcode?: unknown };
    passcode = typeof body.passcode === "string" ? body.passcode : "";
  } catch {
    return NextResponse.json({ error: "Passcode is required" }, { status: 400 });
  }

  if (!(await isValidPasscode(passcode))) {
    return NextResponse.json({ error: "That passcode did not match." }, { status: 401 });
  }

  const secret = sessionSecret();
  if (!secret) {
    return NextResponse.json({ error: "Studio lock is not configured." }, { status: 500 });
  }

  const token = await createSessionToken(secret);
  const response = NextResponse.json({ ok: true, locked: true });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
