"use client";

import { useMemo, useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import {
  Card,
  Eyebrow,
  Modal,
  PageTitle,
  PrimaryButton,
  ProgressBar,
  TextField,
} from "@/components/ui";
import { formatMoney } from "@/lib/dates";
import type { MoneyAccount, MoneyKind, PaymentMethod } from "@/lib/types";

const PAYMENT_METHODS: PaymentMethod[] = ["Direct Deposit", "Venmo", "Zelle", "Stripe"];

export function MoneyView() {
  const { state, mutate } = useStudio();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    kind: "in" as MoneyKind,
    amount: "",
    source: "Private Cooking Classes",
    paymentMethod: "Stripe" as PaymentMethod,
    category: "Classes",
    note: "",
  });
  const [savingsDraft, setSavingsDraft] = useState<Record<string, string>>({});

  const summary = useMemo(() => {
    if (!state) {
      return { income: 0, spending: 0, taxReserve: 0, net: 0, bySource: [] as { source: string; amount: number }[] };
    }
    const income = state.money.entries
      .filter((entry) => entry.kind === "in")
      .reduce((sum, entry) => sum + entry.amount, 0);
    const spending = state.money.entries
      .filter((entry) => entry.kind === "out")
      .reduce((sum, entry) => sum + entry.amount, 0);
    const taxReserve = Math.round(income * state.money.taxRate * 100) / 100;
    const net = Math.round((income - spending - taxReserve) * 100) / 100;
    const bySourceMap = state.money.entries
      .filter((entry) => entry.kind === "in")
      .reduce<Record<string, number>>((acc, entry) => {
        acc[entry.source] = (acc[entry.source] ?? 0) + entry.amount;
        return acc;
      }, {});
    const sources = [
      "Private Cooking Classes",
      "Weekly Meal Prep",
      "Chef Steph Subcontracting",
    ];
    const bySource = sources.map((source) => ({
      source,
      amount: bySourceMap[source] ?? 0,
    }));
    return { income, spending, taxReserve, net, bySource };
  }, [state]);

  if (!state) return null;

  const accounts: MoneyAccount[] = state.money.accounts ?? state.money.balances ?? [];
  const cashAccounts = accounts.filter((account) => account.kind !== "credit");
  const creditAccounts = accounts.filter((account) => account.kind === "credit");
  const cashTotal = cashAccounts.reduce((sum, account) => sum + account.balance, 0);
  const creditTotal = creditAccounts.reduce((sum, account) => sum + account.balance, 0);
  const maxSource = Math.max(...summary.bySource.map((item) => item.amount), 1);

  return (
    <div>
      <PageTitle
        title="Finance HQ"
        subtitle="Came in, tax reserve, spending, and the quiet work of keeping the studio well."
        action={<PrimaryButton onClick={() => setOpen(true)}>Add money in or out</PrimaryButton>}
      />

      <div className="mb-4 rounded-2xl border border-gray bg-blush px-4 py-3 text-sm text-stone">
        Finance / Bank Sync is live as a read-only connection. Ledger totals stay in the studio money record, and live cash and credit-card balances refresh through the Finance HQ money feed.
      </div>

      <Card className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>Live balances</Eyebrow>
            <p className="mt-2 text-sm text-stone">
              Bank and credit-card snapshots synced into Finance HQ.
            </p>
          </div>
          {accounts.length > 0 ? (
            <p className="text-xs text-stone">
              Cash {formatMoney(cashTotal)} · Credit {formatMoney(creditTotal)}
            </p>
          ) : null}
        </div>
        {accounts.length === 0 ? (
          <p className="mt-4 text-sm text-stone">
            Balances will appear here after the next Finance HQ sync.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {accounts.map((account) => (
              <div key={account.id} className="rounded-2xl bg-white p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-stone">
                  {account.kind}
                  {account.lastFour ? ` · ••${account.lastFour}` : ""}
                </p>
                <p className="mt-2 text-sm">{account.name}</p>
                {account.institution ? (
                  <p className="mt-1 text-xs text-stone">{account.institution}</p>
                ) : null}
                <p className="mt-3 font-serif text-3xl">{formatMoney(account.balance)}</p>
                {typeof account.available === "number" ? (
                  <p className="mt-1 text-xs text-stone">
                    Available {formatMoney(account.available)}
                  </p>
                ) : null}
                {account.lastSyncedAt ? (
                  <p className="mt-2 text-xs text-stone">Synced {account.lastSyncedAt.slice(0, 10)}</p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Came in", value: summary.income },
          { label: "Tax reserve 25%", value: summary.taxReserve },
          { label: "Spending", value: summary.spending },
          { label: "Net kept", value: summary.net },
        ].map((item) => (
          <Card key={item.label}>
            <Eyebrow>{item.label}</Eyebrow>
            <p className="mt-2 font-serif text-4xl">{formatMoney(item.value)}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <Eyebrow>Income by source</Eyebrow>
          <div className="mt-4 space-y-4">
            {summary.bySource.map((item) => (
              <div key={item.source}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{item.source}</span>
                  <span className="text-stone">{formatMoney(item.amount)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray">
                  <div
                    className="h-full rounded-full bg-dusty"
                    style={{ width: `${(item.amount / maxSource) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <Eyebrow>Spending vs budget</Eyebrow>
          <div className="mt-4 space-y-4">
            {state.money.budgets.map((line) => (
              <div key={line.id}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{line.category}</span>
                  <span className="text-stone">
                    {formatMoney(line.spent)} / {formatMoney(line.budget)}
                  </span>
                </div>
                <ProgressBar value={(line.spent / Math.max(line.budget, 1)) * 100} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <Eyebrow>Savings goals</Eyebrow>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {state.money.savings.map((goal) => (
            <div key={goal.id} className="rounded-2xl bg-white p-4">
              <p className="text-sm">{goal.name}</p>
              <p className="mt-1 font-serif text-3xl">
                {formatMoney(goal.current)}
                <span className="ml-1 text-base text-stone">/ {formatMoney(goal.target)}</span>
              </p>
              <div className="mt-3">
                <ProgressBar value={(goal.current / Math.max(goal.target, 1)) * 100} />
              </div>
              <form
                className="mt-3 flex gap-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const amount = Number(savingsDraft[goal.id] || 0);
                  if (!amount) return;
                  await mutate("/api/money", {
                    method: "PATCH",
                    body: JSON.stringify({ savingsId: goal.id, addAmount: amount }),
                  });
                  setSavingsDraft({ ...savingsDraft, [goal.id]: "" });
                }}
              >
                <input
                  value={savingsDraft[goal.id] ?? ""}
                  onChange={(event) =>
                    setSavingsDraft({ ...savingsDraft, [goal.id]: event.target.value })
                  }
                  placeholder="Add"
                  className="w-full rounded-full border border-taupe bg-white px-3 py-1.5 text-sm outline-none"
                />
                <PrimaryButton type="submit" className="px-3 py-1 text-xs">
                  Add
                </PrimaryButton>
              </form>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <Eyebrow>Recent entries</Eyebrow>
        <div className="mt-3 space-y-2">
          {state.money.entries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between gap-3 border-b border-taupe py-2 last:border-0">
              <div>
                <p className="text-sm">{entry.note || entry.source}</p>
                <p className="text-xs text-stone">
                  {entry.date} · {entry.category} · {entry.paymentMethod}
                </p>
              </div>
              <p className={`text-sm ${entry.kind === "in" ? "text-sage" : "text-ink"}`}>
                {entry.kind === "in" ? "+" : "−"}
                {formatMoney(entry.amount)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Modal title="Add money in or out" open={open} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            await mutate("/api/money", {
              method: "POST",
              body: JSON.stringify({
                ...form,
                amount: Number(form.amount),
              }),
            });
            setOpen(false);
            setForm({ ...form, amount: "", note: "" });
          }}
        >
          <select
            value={form.kind}
            onChange={(event) => setForm({ ...form, kind: event.target.value as MoneyKind })}
            className="w-full rounded-xl border border-taupe bg-white px-3 py-2 text-sm"
          >
            <option value="in">Money in</option>
            <option value="out">Money out</option>
          </select>
          <TextField
            value={form.amount}
            onChange={(event) => setForm({ ...form, amount: event.target.value })}
            placeholder="Amount"
            type="number"
            min="0"
            step="0.01"
            required
          />
          <TextField
            value={form.source}
            onChange={(event) => setForm({ ...form, source: event.target.value })}
            placeholder="Source"
          />
          <select
            value={form.paymentMethod}
            onChange={(event) =>
              setForm({ ...form, paymentMethod: event.target.value as PaymentMethod })
            }
            className="w-full rounded-xl border border-gray bg-white px-3 py-2 text-sm"
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method}>{method}</option>
            ))}
          </select>
          <TextField
            value={form.category}
            onChange={(event) => setForm({ ...form, category: event.target.value })}
            placeholder="Category"
          />
          <TextField
            value={form.note}
            onChange={(event) => setForm({ ...form, note: event.target.value })}
            placeholder="Note"
          />
          <PrimaryButton type="submit">Save entry</PrimaryButton>
        </form>
      </Modal>
    </div>
  );
}
