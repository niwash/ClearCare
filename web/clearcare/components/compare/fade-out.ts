"use client";

// A home leaving the comparison table (CCARE-329): its column fades out before it goes, so it doesn't
// vanish at once, then done() takes it off the list and the page redraws without it. The column's
// cells are marked with data-home (app/(site)/compare/page.tsx); compare-leaving fades them
// (globals.css), then compare-gone hides the column, so the table closes up at once while the page
// redraws in the background. With reduced motion or in the adult-centred design it is hidden
// straight away; when the home isn't in the table, done() simply runs.
const LEAVE_MS = 200;
const leaving = new Set<string>();

export function fadeOutThen(id: string, done: () => void) {
  if (leaving.has(id)) return;
  const cells = document.querySelectorAll<HTMLElement>(`.compare-col[data-home="${CSS.escape(id)}"]`);
  // Its <col> too, so the column's width goes with it.
  const column = document.querySelectorAll<HTMLElement>(`[data-home="${CSS.escape(id)}"]`);
  const still =
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.design === "adult-centred";
  if (cells.length === 0) {
    done();
    return;
  }
  // Then hidden at once, so the table closes up without waiting for the server to redraw it.
  const hide = () => column.forEach((element) => element.classList.add("compare-gone"));
  if (still) {
    hide();
    done();
    return;
  }
  leaving.add(id);
  cells.forEach((cell) => cell.classList.add("compare-leaving"));
  window.setTimeout(() => {
    leaving.delete(id);
    hide();
    done();
  }, LEAVE_MS);
}

// A home put back straight after (Undo in the saved homes' panel): its cells may still be on the page,
// faded and hidden, until it redraws, so they are shown again.
export function showAgain(id: string) {
  document
    .querySelectorAll<HTMLElement>(`[data-home="${CSS.escape(id)}"]`)
    .forEach((element) => element.classList.remove("compare-leaving", "compare-gone"));
}
