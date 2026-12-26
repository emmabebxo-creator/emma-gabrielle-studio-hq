export interface StudioConnection {
  name: string;
  detail: string;
  status: "Live";
}

export const STUDIO_CONNECTIONS: StudioConnection[] = [
  { name: "Gmail", detail: "3 accounts", status: "Live" },
  { name: "Google Calendar", detail: "3 accounts", status: "Live" },
  { name: "Google Drive", detail: "Studio files", status: "Live" },
  { name: "Google Analytics", detail: "Website traffic", status: "Live" },
  { name: "Stripe", detail: "Invoices and payouts", status: "Live" },
  { name: "Finance / Bank Sync", detail: "Capital One, read-only", status: "Live" },
  { name: "Asana", detail: "Studio tasks", status: "Live" },
];
