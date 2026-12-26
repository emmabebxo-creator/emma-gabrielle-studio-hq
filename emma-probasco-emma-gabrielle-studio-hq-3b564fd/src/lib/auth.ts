export const SESSION_COOKIE = "egs_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const encoder = new TextEncoder();

function trimEnv(value: string | undefined): string | undefined {
  const next = value?.trim();
  return next ? next : undefined;
}

export function studioPasscode(): string | undefined {
  return trimEnv(process.env.STUDIO_PASSCODE);
}

export function botSyncSecret(): string | undefined {
  return trimEnv(process.env.BOT_SYNC_SECRET);
}

export function sessionSecret(): string | undefined {
  return trimEnv(process.env.SESSION_SECRET) ?? studioPasscode();
}

export function isPageLockEnabled(): boolean {
  return Boolean(studioPasscode());
}

export function isApiProtectionEnabled(): boolean {
  return Boolean(studioPasscode() || botSyncSecret());
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function clearedSessionCookieOptions() {
  return {
    ...sessionCookieOptions(),
    maxAge: 0,
  };
}

function bytesToHex(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return Array.from(view, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function sha256(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return new Uint8Array(digest);
}

export async function timingSafeEqual(left: string, right: string): Promise<boolean> {
  const [leftHash, rightHash] = await Promise.all([sha256(left), sha256(right)]);
  let diff = left.length === right.length ? 0 : 1;
  for (let i = 0; i < leftHash.length; i += 1) {
    diff |= leftHash[i] ^ rightHash[i];
  }
  return diff === 0;
}

async function hmacHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return bytesToHex(signature);
}

export async function createSessionToken(secret: string): Promise<string> {
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const nonce = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const payload = `v1.${expiresAt}.${nonce}`;
  const signature = await hmacHex(secret, payload);
  return `${payload}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;
  const [, expiresRaw, nonce, signature] = parts;
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  if (!nonce || !signature) return false;
  const expected = await hmacHex(secret, `v1.${expiresRaw}.${nonce}`);
  const expectedBytes = hexToBytes(expected);
  const actualBytes = hexToBytes(signature);
  if (!expectedBytes || !actualBytes || expectedBytes.length !== actualBytes.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < expectedBytes.length; i += 1) {
    diff |= expectedBytes[i] ^ actualBytes[i];
  }
  return diff === 0;
}

export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export function readBearerToken(request: Request): string | undefined {
  const header = request.headers.get("authorization");
  if (!header) return undefined;
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  return token ? token : undefined;
}

export async function isValidPasscode(candidate: string): Promise<boolean> {
  const expected = studioPasscode();
  if (!expected) return false;
  return timingSafeEqual(candidate, expected);
}

export async function hasValidSession(request: Request): Promise<boolean> {
  return verifySessionToken(readCookie(request, SESSION_COOKIE), sessionSecret());
}

export async function hasValidBotSyncAuth(request: Request): Promise<boolean> {
  const secret = botSyncSecret();
  const bearer = readBearerToken(request);
  if (!secret || !bearer) return false;
  return timingSafeEqual(bearer, secret);
}

export async function isAuthorizedApiRequest(request: Request): Promise<boolean> {
  if (!isApiProtectionEnabled()) return true;
  if (await hasValidBotSyncAuth(request)) return true;
  if (await hasValidSession(request)) return true;
  return false;
}

export function isPublicApiPath(pathname: string): boolean {
  return pathname === "/api/auth/unlock" || pathname === "/api/auth/logout";
}

export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/unlock")) {
    return "/dashboard";
  }
  return value;
}
