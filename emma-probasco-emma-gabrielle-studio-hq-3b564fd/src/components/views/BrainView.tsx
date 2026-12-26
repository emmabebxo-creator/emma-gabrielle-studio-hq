"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, PageTitle, Pill } from "@/components/ui";
import { STUDIO_BOTS } from "@/lib/bots";
import { STUDIO_CONNECTIONS } from "@/lib/connections";

const MANIFESTO = [
  "A Life Beautifully Lived. A Table Thoughtfully Set.",
  "We believe the everyday deserves to be extraordinary. A meal can be more than nourishment. It can be an expression of love, an invitation to gather, a celebration of the season, and a memory that stays long after the table has been cleared.",
  "We believe in the beauty of slowing down. In fresh ingredients, thoughtful preparation, and the quiet luxury of being cared for. Hospitality is an art. It lives in the details.",
  "Our culinary philosophy is rooted in French technique, inspired by the Mediterranean, and shaped by the abundance of California's seasons.",
  "This is Emma Gabrielle Studio. An invitation to gather, to savor, to celebrate, and to live beautifully.",
];

const STANDARDS = [
  "Prepare ongoing weekly meal-prep orders in the client's home.",
  "Assemble meals primarily raw for freezing and fresh oven cooking later.",
  "Design meals so the client can finish them in the oven without additional stovetop work.",
  "Supply finishing labels with oven temperature, bake time, and foil notes.",
  "Tailor recipes to each household's preferences, dietary restrictions, equipment, and feedback.",
  "Verify safe storage, thawing, and cooking requirements for every dish.",
];

const GUARDRAILS = [
  "Seek Emma's approval before sending external messages, publishing, committing to a client, spending funds, or changing official standards.",
  "Distinguish established information from new proposals. Ask for missing details instead of inventing them.",
  "Keep client information private and limited to the departments that need it.",
  "Treat approved visual references and character sheets as the authority for Miette & Clover.",
  "Record the outcome of work accurately, distinguishing a draft from a completed action.",
];

const SWATCHES = [
  { name: "Blush", hex: "#f4eae9" },
  { name: "Dusty pink", hex: "#d4a3ad" },
  { name: "Mauve", hex: "#bba8b5" },
  { name: "Crisp Off-White", hex: "#fcfbfa" },
  { name: "Light gray", hex: "#f1f1f1" },
  { name: "Black", hex: "#000000" },
];

export function BrainView() {
  const { state, mutate } = useStudio();
  if (!state) return null;

  return (
    <div>
      <PageTitle
        title="Business Brain"
        subtitle="Business Brain v1.0 — manifesto, palette, standards, decisions, and the bot roster."
      />

      <Card className="mb-4">
        <Eyebrow>Manifesto</Eyebrow>
        <h2 className="mt-2 font-serif text-4xl leading-tight">{MANIFESTO[0]}</h2>
        <div className="mt-4 space-y-3 text-sm leading-7 text-stone">
          {MANIFESTO.slice(1).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Card>

      <Card className="mb-4">
        <Eyebrow>Official brand palette</Eyebrow>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {SWATCHES.map((swatch) => (
            <div key={swatch.hex} className="rounded-2xl border border-gray p-3">
              <div
                className="h-16 rounded-xl border border-black/10"
                style={{ background: swatch.hex }}
              />
              <p className="mt-2 text-sm">{swatch.name}</p>
              <p className="text-xs text-stone">{swatch.hex}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <Eyebrow>Weekly meal-prep method</Eyebrow>
          <ul className="mt-4 space-y-3 text-sm leading-6">
            {STANDARDS.map((item) => (
              <li key={item} className="border-b border-gray pb-3 last:border-0">
                {item}
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <Eyebrow>Approval guardrails</Eyebrow>
          <ul className="mt-4 space-y-3 text-sm leading-6">
            {GUARDRAILS.map((item) => (
              <li key={item} className="border-b border-gray pb-3 last:border-0">
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <Eyebrow>Decision log</Eyebrow>
        <div className="mt-4 space-y-3">
          {state.decisions.map((item) => (
            <div key={item.id} className="border-b border-gray pb-3 last:border-0">
              <p className="text-sm">{item.decision}</p>
              <p className="mt-1 text-xs text-stone">
                {item.date} · {item.owner}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <Eyebrow>Connected services</Eyebrow>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {STUDIO_CONNECTIONS.map((connection) => (
            <div key={connection.name} className="rounded-2xl bg-white px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{connection.name}</p>
                <Pill tone="sage">{connection.status}</Pill>
              </div>
              <p className="mt-1 text-xs text-stone">{connection.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {STUDIO_BOTS.map((member) => (
          <Card key={member.id}>
            <Eyebrow>Active</Eyebrow>
            <h3 className="mt-2 font-serif text-3xl leading-tight">{member.name}</h3>
            <p className="mt-2 text-sm leading-6 text-stone">{member.role}</p>
            <a
              href={member.href}
              className="mt-3 inline-block text-sm text-stone underline-offset-2 hover:underline"
            >
              Open in Grok Bot
            </a>
          </Card>
        ))}
      </div>

      <Card className="mt-4">
        <Eyebrow>Studio links</Eyebrow>
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href="https://emmagabrielle.net"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-gray px-4 py-2 text-sm hover:bg-hover"
          >
            emmagabrielle.net
          </a>
          <a
            href="https://instagram.com/emma.gabrielle.studio"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-gray px-4 py-2 text-sm hover:bg-hover"
          >
            @emma.gabrielle.studio
          </a>
        </div>
      </Card>

      <Card className="mt-4">
        <Eyebrow>Studio Signals</Eyebrow>
        <div className="mt-4 space-y-3">
          {state.signals.map((signal) => (
            <div key={signal.id} className="rounded-2xl bg-white px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">{signal.title}</p>
                <Pill tone={signal.status === "Open" ? "rose" : "neutral"}>{signal.from}</Pill>
              </div>
              <p className="mt-2 text-sm leading-6 text-stone">{signal.body}</p>
              {signal.status !== "Resolved" ? (
                <button
                  type="button"
                  className="mt-2 text-xs text-stone"
                  onClick={() =>
                    mutate("/api/signals", {
                      method: "PATCH",
                      body: JSON.stringify({ id: signal.id, status: "Resolved" }),
                    })
                  }
                >
                  Mark resolved
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
