"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { StatePatch, StudioState } from "@/lib/types";

type StudioContextValue = {
  state: StudioState | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  patch: (partial: StatePatch) => Promise<void>;
  mutate: (path: string, init?: RequestInit) => Promise<unknown>;
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudioState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/state", { cache: "no-store" });
    if (response.status === 401) {
      window.location.href = "/unlock";
      throw new Error("Studio is locked");
    }
    if (!response.ok) throw new Error("Unable to load studio state");
    const next = (await response.json()) as StudioState;
    setState(next);
    setError(null);
  }, []);

  useEffect(() => {
    refresh()
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load studio");
      })
      .finally(() => setLoading(false));
  }, [refresh]);

  const patch = useCallback(async (partial: StatePatch) => {
    setState((current) => {
      if (!current) return current;
      return {
        ...current,
        ...partial,
        meta: { ...current.meta, ...partial.meta },
        today: { ...current.today, ...partial.today },
        vision: { ...current.vision, ...partial.vision },
        money: partial.money ?? current.money,
        sprint: partial.sprint ?? current.sprint,
        life: partial.life ? { ...current.life, ...partial.life } : current.life,
      };
    });
    const response = await fetch("/api/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(partial),
    });
    if (response.status === 401) {
      window.location.href = "/unlock";
      throw new Error("Studio is locked");
    }
    if (!response.ok) throw new Error("Unable to save studio state");
    const next = (await response.json()) as StudioState;
    setState(next);
  }, []);

  const mutate = useCallback(
    async (path: string, init?: RequestInit) => {
      const response = await fetch(path, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(init?.headers ?? {}),
        },
      });
      if (response.status === 401) {
        window.location.href = "/unlock";
        throw new Error("Studio is locked");
      }
      if (!response.ok) throw new Error(`Request failed: ${path}`);
      const payload = await response.json();
      await refresh();
      return payload;
    },
    [refresh],
  );

  const value = useMemo(
    () => ({ state, loading, error, refresh, patch, mutate }),
    [state, loading, error, refresh, patch, mutate],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const context = useContext(StudioContext);
  if (!context) throw new Error("useStudio must be used within StudioProvider");
  return context;
}
