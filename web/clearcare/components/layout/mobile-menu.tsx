"use client";

import { useRef, useState, type ReactNode } from "react";

// The standard design's navigation on phones and tablets (CCARE-356): a hamburger in the header's
// top band, beside the saved homes' heart, that opens the links in a sheet from the right edge, as
// the saved homes' panel does. It was a round "Menu" button fixed to the bottom-right corner, which
// the display button now has (display-menu.tsx). Hidden on desktop. Both designs use it on phones
// and tablets, as the adult-centred design used to keep the links in a band of their own there.
//
// A modal dialog, so focus stays in it; Escape, Close, a link or a tap beside it closes it, and the
// browser gives the focus back to the hamburger. It slides in and out (mobile-menu, globals.css).
export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  function show() {
    if (!dialog.current?.open) dialog.current?.showModal();
    setOpen(true);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={show}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-haspopup="dialog"
        aria-label="Menu"
        // The welcome tour points here on its steps about the links, on phones and tablets.
        data-tour="menu"
        className="flex size-11 items-center justify-center rounded-md text-ink hover:bg-white/10 md:size-13"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="size-[22px] md:size-[26px]">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {/* page-colours: the sheet takes the page's own colours, not the header band's blue, as the
          saved homes' panel does. A click on the backdrop lands on the dialog itself, outside the
          sheet; a link pressed inside closes it too, so it doesn't stay open over the next page. */}
      <dialog
        ref={dialog}
        id="mobile-menu"
        aria-labelledby="mobile-menu-h"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialog.current || (event.target as Element).closest("a")) dialog.current?.close();
        }}
        className="mobile-menu page-colours fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-sm border-l border-line bg-surface p-0 text-ink shadow-xl"
      >
        <div className="relative flex h-full flex-col gap-4 overflow-y-auto p-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="size-4">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
              Close
            </button>
          </div>
          <h2 id="mobile-menu-h" className="font-heading text-xl font-semibold">
            Menu
          </h2>
          <nav aria-label="Main">{children}</nav>
        </div>
      </dialog>
    </div>
  );
}
