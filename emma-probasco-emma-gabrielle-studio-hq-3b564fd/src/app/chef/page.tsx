"use client";

import { Card, Eyebrow } from "@/components/ui";
import { ClientsView } from "@/components/views/ClientsView";

export default function ChefPage() {
  return (
    <div>
      <ClientsView />
      <Card className="mt-4">
        <Eyebrow>Menus & prep SOPs</Eyebrow>
        <div className="mt-3 space-y-3 text-sm leading-6 text-stone">
          <p>Weekly meal prep is cooked in the client&apos;s home, assembled raw for freezing, and finished later in the oven.</p>
          <p>Amber & Mason Week One menu is finalized for January 4. Kelly Greenleaf&apos;s winter Provençal menu still needs a reply.</p>
          <p>Every freezer-to-oven dish needs finishing labels with oven temperature, bake time, and foil notes.</p>
        </div>
      </Card>
    </div>
  );
}
