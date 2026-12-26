"use client";

import { useState } from "react";
import { useStudio } from "@/components/StudioProvider";
import {
  Card,
  Modal,
  PageTitle,
  Pill,
  PrimaryButton,
  TextArea,
  TextField,
} from "@/components/ui";
import type { Client, ClientStatus } from "@/lib/types";

const STATUSES: ClientStatus[] = ["Paid", "Confirmed", "Awaiting Reply", "Invoice Due"];

function statusTone(status: ClientStatus) {
  if (status === "Paid" || status === "Confirmed") return "sage" as const;
  if (status === "Invoice Due") return "amber" as const;
  return "rose" as const;
}

const emptyForm = {
  name: "",
  status: "Awaiting Reply" as ClientStatus,
  service: "",
  dateLabel: "",
  location: "",
  dietary: "",
  notes: "",
};

export function ClientsView() {
  const { state, mutate } = useStudio();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState(emptyForm);
  if (!state) return null;

  function startCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function startEdit(client: Client) {
    setEditing(client);
    setForm({
      name: client.name,
      status: client.status,
      service: client.service,
      dateLabel: client.dateLabel,
      location: client.location ?? "",
      dietary: client.dietary ?? "",
      notes: client.notes,
    });
    setOpen(true);
  }

  return (
    <div>
      <PageTitle
        title="Private Chef Studio"
        subtitle="Active clients, bookings, inquiries, menus, and the next conversation."
        action={<PrimaryButton onClick={startCreate}>Add client</PrimaryButton>}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        {state.clients.map((client) => (
          <Card key={client.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-3xl">{client.name}</h2>
                <p className="mt-1 text-sm text-stone">{client.service}</p>
              </div>
              <Pill tone={statusTone(client.status)}>{client.status}</Pill>
            </div>
            <p className="mt-3 text-sm">{client.dateLabel}</p>
            {client.location ? <p className="mt-1 text-sm text-stone">{client.location}</p> : null}
            {client.amount ? (
              <p className="mt-1 text-sm text-stone">Paid ${client.amount.toFixed(0)}</p>
            ) : null}
            {client.dietary ? (
              <p className="mt-3 text-sm leading-6 text-ink">{client.dietary}</p>
            ) : null}
            <p className="mt-3 text-sm leading-6 text-stone">{client.notes}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {client.links.map((link) => (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  className="rounded-full border border-taupe px-3 py-1 text-xs text-stone hover:bg-hover"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => startEdit(client)}
                className="rounded-full bg-white px-3 py-1 text-xs text-ink"
              >
                Edit
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        title={editing ? "Edit client" : "Add client"}
        open={open}
        onClose={() => setOpen(false)}
      >
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            if (editing) {
              await mutate(`/api/clients/${editing.id}`, {
                method: "PATCH",
                body: JSON.stringify(form),
              });
            } else {
              await mutate("/api/clients", {
                method: "POST",
                body: JSON.stringify(form),
              });
            }
            setOpen(false);
          }}
        >
          <TextField
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Name"
            required
          />
          <select
            value={form.status}
            onChange={(event) =>
              setForm({ ...form, status: event.target.value as ClientStatus })
            }
            className="w-full rounded-xl border border-taupe bg-white px-3 py-2 text-sm"
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <TextField
            value={form.service}
            onChange={(event) => setForm({ ...form, service: event.target.value })}
            placeholder="Service"
          />
          <TextField
            value={form.dateLabel}
            onChange={(event) => setForm({ ...form, dateLabel: event.target.value })}
            placeholder="Date"
          />
          <TextField
            value={form.location}
            onChange={(event) => setForm({ ...form, location: event.target.value })}
            placeholder="Location"
          />
          <TextArea
            value={form.dietary}
            onChange={(event) => setForm({ ...form, dietary: event.target.value })}
            placeholder="Dietary preferences"
            rows={3}
          />
          <TextArea
            value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
            placeholder="Notes"
            rows={3}
          />
          <PrimaryButton type="submit">{editing ? "Save client" : "Add client"}</PrimaryButton>
        </form>
      </Modal>
    </div>
  );
}
