"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, PageTitle } from "@/components/ui";

const FIELDS = [
  { key: "personalCalendar", label: "Personal calendar" },
  { key: "rheaCare", label: "Rhea's care" },
  { key: "household", label: "Household logistics" },
  { key: "adventureDesk", label: "Adventure Desk" },
] as const;

export function LifeView() {
  const { state, patch } = useStudio();
  if (!state) return null;

  return (
    <div>
      <PageTitle
        title="Life"
        subtitle="A quiet place for home, care, and the days that belong to Emma."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map((field) => (
          <Card key={field.key}>
            <Eyebrow>{field.label}</Eyebrow>
            <textarea
              value={state.life[field.key]}
              onChange={(event) => patch({ life: { ...state.life, [field.key]: event.target.value } })}
              className="mt-3 h-28 w-full resize-none border-0 bg-transparent text-sm leading-6 outline-none"
            />
          </Card>
        ))}
      </div>
    </div>
  );
}
