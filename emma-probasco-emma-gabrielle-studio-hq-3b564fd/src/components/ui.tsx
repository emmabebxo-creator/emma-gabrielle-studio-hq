"use client";

import { X } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`card p-5 ${className}`}>{children}</section>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-stone">
      {children}
    </p>
  );
}

export function PageTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-[42px] leading-none tracking-[-0.03em] text-ink">
          {title}
        </h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-stone">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function PrimaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full bg-dusty px-4 py-2 text-sm font-medium text-ink transition hover:bg-rose-deep disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full border border-gray bg-white px-3 py-1.5 text-sm text-ink transition hover:bg-gray ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Pill({
  children,
  active = false,
  tone = "neutral",
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  tone?: "neutral" | "sage" | "rose" | "amber";
  onClick?: () => void;
}) {
  const tones = {
    neutral: active ? "bg-dusty text-ink" : "bg-gray text-stone",
    sage: "bg-mauve/40 text-ink",
    rose: "border border-line bg-white text-ink",
    amber: "bg-mauve/30 text-ink",
  };
  const className = `inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${tones[tone]}`;
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {children}
      </button>
    );
  }
  return <span className={className}>{children}</span>;
}

export function CircleCheck({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onChange}
      className={`mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full border transition ${
        checked ? "border-dusty bg-dusty" : "border-mauve bg-white hover:border-dusty"
      }`}
    >
      {checked ? (
        <span className="mx-auto block h-1.5 w-1.5 rounded-full bg-ink" />
      ) : null}
    </button>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-gray">
      <div
        className="h-full rounded-full bg-dusty transition-all"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-gray bg-white px-3 py-2 text-sm outline-none transition focus:border-dusty ${props.className ?? ""}`}
    />
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-gray bg-white px-3 py-2 text-sm outline-none transition focus:border-dusty ${props.className ?? ""}`}
    />
  );
}

export function Modal({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
      <div className="card w-full max-w-lg p-5 shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-3xl text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-stone hover:bg-hover"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyHint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-stone">{children}</p>;
}

export function InlineAdd({
  placeholder,
  onAdd,
}: {
  placeholder: string;
  onAdd: (value: string) => void;
}) {
  return (
    <form
      className="mt-3 flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const input = form.elements.namedItem("value") as HTMLInputElement;
        const value = input.value.trim();
        if (!value) return;
        onAdd(value);
        input.value = "";
      }}
    >
      <input
        name="value"
        placeholder={placeholder}
        className="soft-input flex-1 text-sm text-stone"
      />
      <PrimaryButton type="submit" className="px-3 py-1 text-xs">
        Add
      </PrimaryButton>
    </form>
  );
}
