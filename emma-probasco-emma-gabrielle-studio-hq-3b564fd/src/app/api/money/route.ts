import { badRequest, json, readJson } from "@/lib/api";
import { createId, nowIso } from "@/lib/ids";
import { moneySummary, normalizeAccounts, readState, updateState } from "@/lib/store";
import type { MoneyAccount, MoneyEntry } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const state = await readState();
  return json({
    money: state.money,
    summary: moneySummary(state),
  });
}

export async function POST(request: Request) {
  const body = await readJson<Partial<MoneyEntry>>(request);
  if (!body.amount || !body.kind) return badRequest("kind and amount are required");
  const entry: MoneyEntry = {
    id: body.id ?? createId("money"),
    kind: body.kind,
    amount: Number(body.amount),
    source: body.source ?? (body.kind === "in" ? "Studio" : "Studio"),
    paymentMethod: body.paymentMethod ?? "Stripe",
    category: body.category ?? (body.kind === "in" ? "Other income" : "Other"),
    date: body.date ?? new Date().toISOString().slice(0, 10),
    note: body.note ?? "",
    createdAt: nowIso(),
  };
  const state = await updateState((draft) => {
    draft.money.entries.unshift(entry);
    if (entry.kind === "out") {
      const line = draft.money.budgets.find((budget) => budget.category === entry.category);
      if (line) line.spent += entry.amount;
    }
    if (entry.kind === "in") {
      const tax = draft.money.savings.find((goal) => goal.id === "save_tax");
      if (tax) tax.current = Math.round((tax.current + entry.amount * draft.money.taxRate) * 100) / 100;
    }
  });
  return json({ entry, money: state.money, summary: moneySummary(state) }, 201);
}

export async function PATCH(request: Request) {
  const body = await readJson<{
    savingsId?: string;
    addAmount?: number;
    budgetId?: string;
    budget?: number;
    spent?: number;
    accounts?: MoneyAccount[];
    balances?: MoneyAccount[];
  }>(request);
  const state = await updateState((draft) => {
    if (body.savingsId && typeof body.addAmount === "number") {
      const goal = draft.money.savings.find((item) => item.id === body.savingsId);
      if (goal) goal.current = Math.round((goal.current + body.addAmount) * 100) / 100;
    }
    if (body.budgetId) {
      const line = draft.money.budgets.find((item) => item.id === body.budgetId);
      if (line) {
        if (typeof body.budget === "number") line.budget = body.budget;
        if (typeof body.spent === "number") line.spent = body.spent;
      }
    }
    if (body.accounts || body.balances) {
      const accounts = normalizeAccounts(body.accounts ?? body.balances);
      draft.money.accounts = accounts;
      draft.money.balances = accounts;
    }
  });
  return json({ money: state.money, summary: moneySummary(state) });
}
