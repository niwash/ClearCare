"use client";

// components/guides/section-accordion.tsx
// What a guide whose sections are one-at-a-time <details> needs from the browser: a link to a
// section opens it, and a section opened by its header stays in view when the one above it closes.
// The sections themselves are server-rendered and work without this; it only adds to them.
import { useEffect } from "react";

// The guide's sections share a name, which is what makes them one at a time. Worked examples and
// other <details> inside them have none, so they're left alone.
function isSection(element: Element | null): element is HTMLDetailsElement {
  return element instanceof HTMLDetailsElement && element.name !== "";
}

// Opens the section a link points at (such as /guides/fair-deal#fair-deal-assessment, from a centre
// page), or the section holding the part it points at, on arrival and whenever the address's #
// changes, then brings that into view. The ids are plain
// ASCII, so the # is used as it is: decoding a broken escape such as "#%" throws. aliases: old ids
// that still lead to a section, so a link shared or found before it was renamed still opens it,
// such as #how-much-will-you-pay for Fair Deal Explained's Fair Deal assessment (CCARE-336).
function openFromHash(aliases: Readonly<Record<string, string>>) {
  const hash = window.location.hash.slice(1);
  if (!hash) return;
  const id = aliases[hash] ?? hash;
  const target = document.getElementById(id);
  const section = target?.closest("details");
  if (!target || !section) return;
  if (!section.open) {
    section.open = true;
    // The part linked to, which is the section itself or something inside it, such as one step of
    // How to Apply (CCARE-325).
    target.scrollIntoView();
  }
  // Opening it closes the open one, which may be above it, such as How to Apply for its link to
  // Contacts: as that one shrinks, the part linked to rises off the top of the window, so it's
  // brought back once the page has settled, as for a click on a header. Checked even when it's
  // already open: Chrome opens a <details> a link points at itself, before the # changes.
  settle(() => {
    if (section.open && target.getBoundingClientRect().top < 0) target.scrollIntoView();
  });
}

// Once the browser has opened a section and closed the other, and again once the accordions' slide
// (globals.css, CCARE-203) of 0.3s is over, as the closing one is still shrinking before then.
function settle(check: () => void) {
  requestAnimationFrame(check);
  setTimeout(check, 350);
}

// Opening a section closes the open one (they share a name). When that one is above, the page
// shrinks over it and can carry the new section's header off the top of the window, so it's
// brought back. Only for a click on the header (Enter and Space click it too): when find in page
// opens a section, the browser has already scrolled to the match.
function keepInView(event: MouseEvent) {
  const summary = event.target instanceof Element ? event.target.closest("summary") : null;
  const section = summary?.parentElement ?? null;
  if (!isSection(section)) return;
  settle(() => {
    if (section.open && section.getBoundingClientRect().top < 0) section.scrollIntoView();
  });
}

const NO_ALIASES = {};

export function SectionAccordion({ aliases = NO_ALIASES }: { aliases?: Readonly<Record<string, string>> }) {
  useEffect(() => {
    const open = () => openFromHash(aliases);
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", keepInView);
    return () => {
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", keepInView);
    };
  }, [aliases]);

  return null;
}
