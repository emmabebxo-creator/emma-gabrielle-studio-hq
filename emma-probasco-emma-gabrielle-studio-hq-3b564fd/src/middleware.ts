import { NextResponse, type NextRequest } from "next/server";
import {
  hasValidSession,
  isApiProtectionEnabled,
  isAuthorizedApiRequest,
  isPageLockEnabled,
  isPublicApiPath,
  safeNextPath,
} from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    if (isPublicApiPath(pathname) || !isApiProtectionEnabled()) {
      return NextResponse.next();
    }
    if (await isAuthorizedApiRequest(request)) {
      return NextResponse.next();
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isPageLockEnabled()) {
    if (pathname === "/unlock") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  const unlocked = await hasValidSession(request);

  if (pathname === "/unlock") {
    if (unlocked) {
      const next = safeNextPath(request.nextUrl.searchParams.get("next"));
      return NextResponse.redirect(new URL(next, request.url));
    }
    return NextResponse.next();
  }

  if (unlocked) {
    return NextResponse.next();
  }

  const unlockUrl = new URL("/unlock", request.url);
  if (pathname !== "/") {
    unlockUrl.searchParams.set("next", pathname);
  }
  return NextResponse.redirect(unlockUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|favicon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
