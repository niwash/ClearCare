"use client";

// While a ticked home is on its way into the comparison table (CCARE-329). CompareSync says which
// home is coming. Nothing here is in a place that moves the table.
import type { ReactNode } from "react";
import { useAddingHome } from "./compare-store";

function Spinner({ className = "" }: { className?: string }) {
  return <span className={`loading-spinner shrink-0 rounded-full border-primary border-t-transparent ${className}`} />;
}

// From desktop width: the place the new column will take, at the table's right edge, as wide as one
// home's column (the share CompareSync's page gives each, a fifth of what the labels leave), between
// the table and the panel for more homes, which narrows for it. Where the row is too narrow for all
// three, it is the one that gives way (its shrink of 999), so the table never narrows and reflows.
// Its name and a spinner at the top, kept in view while the page scrolls, then bars where its
// details will be.
export function AddingColumn() {
  const name = useAddingHome();
  if (!name) return null;
  return (
    <div
      aria-hidden
      className="hidden min-w-0 flex-[0_999_calc((100%_-_12rem)/5)] flex-col gap-4 rounded-2xl border border-line bg-surface p-4 lg:flex adult:rounded-lg"
    >
      <div className="sticky top-[calc(var(--header-offset)+1.5rem)] flex flex-col gap-3">
        <Spinner className="size-6 border-[3px]" />
        <p className="font-heading text-base font-semibold leading-snug break-words hyphens-auto lg:text-lg">{name}</p>
        <p className="text-sm text-ink-muted">Adding to the comparison…</p>
        {[80, 60, 70, 50, 65].map((width, index) => (
          <span key={index} className="h-3 rounded-full bg-surface-muted" style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
  );
}

// On tablets and phones, where the panel for more homes is a strip by the table: a small badge in its
// corner, over it, so the strip keeps its place and its words.
export function AddingBadge() {
  const name = useAddingHome();
  if (!name) return null;
  return (
    <span
      aria-hidden
      className="absolute right-2 top-2 z-10 flex max-w-[70%] items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm font-semibold shadow-md adult:rounded-md"
    >
      <Spinner className="size-4 border-2" />
      <span className="truncate">Adding {name}…</span>
    </span>
  );
}

// The panel for more homes beside the table, from desktop width. While a home is being added it
// narrows (14rem to 10rem at least), so the new column's place gets a column's width without the
// table narrowing and its rows reflowing; while the last free place is being filled it steps aside,
// as it would go once the home arrives anyway.
export function PanelBesideTable({ last, children }: { last: boolean; children: ReactNode }) {
  const name = useAddingHome();
  if (last && name) return null;
  return <div className={`hidden flex-1 lg:flex ${name ? "min-w-40" : "min-w-56"}`}>{children}</div>;
}
