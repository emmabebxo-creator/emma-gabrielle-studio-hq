export interface StudioBot {
  id: string;
  name: string;
  href: string;
  role: string;
  pages: string[];
}

function bot(id: string, name: string, role: string, pages: string[]): StudioBot {
  return {
    id,
    name,
    href: `grokbot://app/v1/agent?id=${id}`,
    role,
    pages,
  };
}

export const CHIEF_OF_STAFF = bot(
  "bc2cf56d-fefc-46cc-8c05-c4ca0ca0770d",
  "Emma's Chief of Staff",
  "Command, Dashboard, Studio Signals, Strategy, and Business Brain.",
  ["/dashboard", "/signals", "/strategy", "/brain"],
);

export const PRIVATE_CHEF_STUDIO = bot(
  "30c4a0c2-5f5d-4a6e-92b8-1cacffb1c7d3",
  "Private Chef Studio",
  "Inquiries, clients, menus, meal prep, and service planning.",
  ["/chef"],
);

export const SALES_AND_PARTNERSHIPS = bot(
  "bd00673b-4807-4fc5-b600-a8926781c2df",
  "Sales & Partnerships",
  "Growth pipeline, website traffic, and partnership outreach.",
  ["/sales"],
);

export const CULINARY_LAB = bot(
  "239846cc-34e4-44bb-a867-4efc6ac0dd4f",
  "Culinary Lab",
  "Recipes in progress, testing notes, costing, and class curricula.",
  ["/lab"],
);

export const CREATIVE_STUDIO = bot(
  "85e6176f-8088-43e9-9f91-374cc6c91d8a",
  "Creative Studio",
  "YouTube, Substack, cookbooks, and coloring books.",
  ["/creative"],
);

export const DESIGN_ATELIER = bot(
  "3874ffe0-87ad-4e52-81fd-1dcb4ebc63e2",
  "Design Atelier",
  "Little Nature Chefs, character sheets, and Miette & Clover continuity.",
  ["/creative"],
);

export const FINANCE_AND_STRATEGY = bot(
  "f8e5547f-f1c2-4f4f-8f87-64e08dc022fb",
  "Finance & Strategy",
  "Earnings, cashflow, tax reserve, and studio finance decisions.",
  ["/finance"],
);

export const LIFE_HQ = bot(
  "69056146-083c-438a-a55f-467e1bdeae1b",
  "Life HQ",
  "Personal calendar, Rhea's care, household logistics, and Adventure Desk.",
  ["/life"],
);

export const STUDIO_BOTS: StudioBot[] = [
  CHIEF_OF_STAFF,
  PRIVATE_CHEF_STUDIO,
  SALES_AND_PARTNERSHIPS,
  CULINARY_LAB,
  CREATIVE_STUDIO,
  DESIGN_ATELIER,
  FINANCE_AND_STRATEGY,
  LIFE_HQ,
];

export const KNOWN_BOT_IDS = new Set(STUDIO_BOTS.map((item) => item.id));

export function botById(botId: string): StudioBot | undefined {
  return STUDIO_BOTS.find((item) => item.id === botId);
}

export function botsForPath(pathname: string): StudioBot[] {
  if (pathname.startsWith("/chef")) return [PRIVATE_CHEF_STUDIO];
  if (pathname.startsWith("/sales")) return [SALES_AND_PARTNERSHIPS];
  if (pathname.startsWith("/lab")) return [CULINARY_LAB];
  if (pathname.startsWith("/creative")) return [CREATIVE_STUDIO, DESIGN_ATELIER];
  if (pathname.startsWith("/finance")) return [FINANCE_AND_STRATEGY];
  if (pathname.startsWith("/life")) return [LIFE_HQ];
  return [CHIEF_OF_STAFF];
}

export function botForPath(pathname: string): StudioBot {
  return botsForPath(pathname)[0];
}

export function pageLabel(pathname: string): string {
  const labels: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/signals": "Studio Signals",
    "/strategy": "Strategy & Priorities",
    "/chef": "Private Chef Studio",
    "/sales": "Sales & Partnerships",
    "/lab": "Culinary Lab",
    "/creative": "Creative Studio",
    "/finance": "Finance HQ",
    "/life": "Life",
    "/brain": "Business Brain",
  };
  return labels[pathname] ?? "Studio";
}
