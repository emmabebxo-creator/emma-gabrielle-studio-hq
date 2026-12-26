"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, PageTitle, Pill } from "@/components/ui";

export function SalesView() {
  const { state, patch } = useStudio();
  if (!state) return null;

  const inquiries = state.clients.filter((client) => client.status === "Awaiting Reply");

  return (
    <div>
      <PageTitle
        title="Sales & Partnerships"
        subtitle="Inquiries, live Google Analytics traffic, and the relationships that grow the studio."
      />

      <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {state.traffic.map((item) => (
          <Card key={item.label}>
            <Eyebrow>{item.label}</Eyebrow>
            <p className="mt-2 font-serif text-3xl">{item.value}</p>
            <p className="mt-1 text-xs text-stone">{item.detail}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <Eyebrow>Growth pipeline</Eyebrow>
          <div className="mt-4 space-y-3">
            {inquiries.map((client) => (
              <div key={client.id} className="rounded-2xl bg-white px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{client.name}</p>
                    <p className="mt-1 text-sm text-stone">{client.service}</p>
                  </div>
                  <Pill tone="rose">{client.status}</Pill>
                </div>
                <p className="mt-2 text-sm text-stone">{client.notes}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <Eyebrow>Partnerships & outreach</Eyebrow>
          <div className="mt-4 space-y-3">
            {state.partnerships.map((partner, index) => (
              <div key={partner.id} className="rounded-2xl bg-white px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">{partner.name}</p>
                  <Pill>{partner.status}</Pill>
                </div>
                <textarea
                  value={partner.notes}
                  onChange={(event) => {
                    const partnerships = [...state.partnerships];
                    partnerships[index] = { ...partner, notes: event.target.value };
                    patch({ partnerships });
                  }}
                  className="mt-2 h-16 w-full resize-none border-0 bg-transparent text-sm text-stone outline-none"
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
