"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "./AppShell";
import { StudioProvider } from "./StudioProvider";

export function StudioGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/unlock") {
    return <>{children}</>;
  }
  return (
    <StudioProvider>
      <AppShell>{children}</AppShell>
    </StudioProvider>
  );
}
