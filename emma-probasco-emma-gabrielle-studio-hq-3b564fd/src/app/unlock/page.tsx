"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/unlock")) {
    return "/dashboard";
  }
  return value;
}

function UnlockForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "That passcode did not match.");
        return;
      }
      router.replace(safeNextPath(searchParams.get("next")));
      router.refresh();
    } catch {
      setError("The studio could not be unlocked just now.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-10">
      <section className="card w-full max-w-md px-7 py-8 sm:px-9 sm:py-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-mauve">
          Emma Gabrielle Studio
        </p>
        <h1 className="mt-3 font-serif text-[40px] leading-none tracking-[-0.03em] text-ink">
          Enter Passcode
        </h1>
        <p className="mt-3 text-sm leading-6 text-stone">
          This headquarters stays private. Enter the studio passcode to open Motherboard.
        </p>

        <form className="mt-7 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-stone">
              Passcode
            </span>
            <input
              type="password"
              name="passcode"
              autoComplete="current-password"
              autoFocus
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              className="w-full rounded-xl border border-gray bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-dusty"
              required
            />
          </label>

          {error ? <p className="text-sm text-ink">{error}</p> : null}

          <button
            type="submit"
            disabled={pending || !passcode}
            className="inline-flex w-full items-center justify-center rounded-full bg-dusty px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-rose-deep disabled:opacity-50"
          >
            {pending ? "Opening…" : "Unlock studio"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function UnlockPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-paper px-4">
          <p className="text-sm text-stone">Opening the studio…</p>
        </main>
      }
    >
      <UnlockForm />
    </Suspense>
  );
}
