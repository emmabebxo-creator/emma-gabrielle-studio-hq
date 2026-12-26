"use client";

import { useStudio } from "@/components/StudioProvider";
import { Card, Eyebrow, PageTitle, Pill } from "@/components/ui";
import { ContentView } from "./ContentView";

const HOMES = [
  { title: "YouTube", detail: "Classes, kitchen films, and workshop stories." },
  { title: "Substack", detail: "A Seat at the Table, the studio newsletter." },
  { title: "Cookbooks", detail: "Seasonal studio books rooted in French technique." },
  { title: "Coloring Books", detail: "Little Nature Chefs pages for small hands." },
  { title: "Children's Books", detail: "Miette & Clover, with Design Atelier continuity." },
];

export function CreativeStudioView() {
  const { state, patch } = useStudio();
  if (!state) return null;

  return (
    <div>
      <PageTitle
        title="Creative Studio"
        subtitle="YouTube, Substack, books, and the Little Nature Chefs world."
      />

      <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {HOMES.map((home) => (
          <Card key={home.title}>
            <Eyebrow>{home.title}</Eyebrow>
            <p className="mt-2 text-sm leading-6 text-stone">{home.detail}</p>
          </Card>
        ))}
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-2">
        {state.creativeProjects.map((project, index) => (
          <Card key={project.id}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif text-3xl leading-tight">{project.title}</h2>
              <Pill tone="rose">{project.status}</Pill>
            </div>
            <p className="mt-2 text-xs text-stone">{project.channel}</p>
            <textarea
              value={project.notes}
              onChange={(event) => {
                const creativeProjects = [...state.creativeProjects];
                creativeProjects[index] = { ...project, notes: event.target.value };
                patch({ creativeProjects });
              }}
              className="mt-3 h-16 w-full resize-none border-0 bg-transparent text-sm leading-6 outline-none"
            />
          </Card>
        ))}
      </div>

      <ContentView embedded />
    </div>
  );
}
