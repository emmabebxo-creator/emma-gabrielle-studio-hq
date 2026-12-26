"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, PageTitle, Pill } from "@/components/ui";

export function LabView() {
  const { state, patch } = useStudio();
  if (!state) return null;

  return (
    <div>
      <PageTitle
        title="Culinary Lab"
        subtitle="Recipes in progress, testing notes, costing, and class curricula."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        {state.lab.map((item, index) => (
          <Card key={item.id}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif text-3xl leading-tight">{item.title}</h2>
              <Pill tone="rose">{item.status}</Pill>
            </div>
            <Eyebrow>Testing notes</Eyebrow>
            <textarea
              value={item.notes}
              onChange={(event) => {
                const lab = [...state.lab];
                lab[index] = { ...item, notes: event.target.value };
                patch({ lab });
              }}
              className="mt-2 h-20 w-full resize-none border-0 bg-transparent text-sm leading-6 outline-none"
            />
            <p className="mt-2 text-sm text-stone">{item.costing}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
