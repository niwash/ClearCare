"use client";

// components/theme/display-menu.tsx
// "Display options": one control that opens Easier to read and Dark mode, each with a line on what
// it does (CCARE-318). The two were buttons side by side in the header, which had grown crowded; in
// user testing one participant didn't like how they looked there (P2_6), another felt they didn't
// belong beside the shortlist and login and asked for an accessibility option (P2_2), another
// couldn't find Easier to read (P2_3), and another expected it to make the wording simpler rather
// than the design (P2_5), which the line under it now answers.
//
// On desktop it is the worded button in the header, as before. On phones and tablets it is the round
// button fixed to the bottom-right corner (CCARE-356): the accessibility figure, a bar and the sun,
// icons only, in the corner the menu button left. The panel opens above it there, and under the
// worded button on desktop. Both designs use the round button: its place no longer depends on which
// design is chosen, so switching "Easier to read" doesn't move it out of the corner.
//
// Choosing a setting closes the panel, so the page is seen straight away with it, and the focus goes
// back to the button that opened it. Escape or a click outside closes it too, and Escape also returns
// the focus there.
import { useEffect, useId, useRef, useState } from "react";
import { AccessibilityIcon } from "./accessibility-icon";
import { DesignToggle } from "./design-toggle";
import { ThemeIcon, ThemeToggle } from "./theme-toggle";

export function DisplayMenu() {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const phoneButton = useRef<HTMLButtonElement>(null);
  const desktopButton = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // The focus goes back to whichever of the two buttons is showing.
  function focusButton() {
    (phoneButton.current?.getClientRects().length ? phoneButton.current : desktopButton.current)?.focus();
  }

  // A setting was picked: close the panel so the page shows it, with the focus on the button again
  // rather than on a control that has just been hidden.
  function closeAfterChoosing() {
    setOpen(false);
    focusButton();
  }

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      focusButton();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    // data-tour: the welcome tour's step about display points here. On phones this anchor is the
    // round button in the corner (fixed), so the step highlights it; on desktop it wraps the
    // worded button in the header. page-colours gives the round button and the panel the page's
    // colours, since the anchor sits in the header band, which recolours everything inside it.
    <div
      ref={wrapper}
      data-tour="display"
      className="display-anchor page-colours max-lg:fixed max-lg:bottom-6 max-lg:right-4 max-lg:z-50 lg:relative"
    >
      {/* Phones and tablets: icons only, the accessibility figure, a bar and the sun, as the
          approved mock-ups show (CCARE-356). The bar is the separator between what the two
          settings are about; it is decorative and hidden from the name. */}
      <button
        ref={phoneButton}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Display options"
        onClick={() => setOpen((value) => !value)}
        className="flex size-14 items-center justify-center rounded-full border-2 border-ink bg-primary text-on-primary shadow-lg hover:bg-primary-hover lg:hidden"
      >
        <span className="flex items-center gap-1" aria-hidden="true">
          <AccessibilityIcon size={17} />
          <span className="h-[18px] w-px bg-current opacity-50" />
          <ThemeIcon dark={false} size={17} />
        </span>
      </button>

      {/* Desktop: words only, as the header's right-hand side stays quiet, and each control reads
          by its words. The colours are the brand band's own, so they stay white on blue whichever
          page colours the anchor carries for the round button. */}
      <button
        ref={desktopButton}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="hidden h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-white/40 px-3 text-sm font-semibold text-white/90 hover:text-white focus-visible:outline-white lg:flex"
      >
        Display options
      </button>

      {/* Right-aligned under the worded button, as the header's buttons sit at its right; above the
          round button on phones. Never wider than the window less a margin, so it fits a 375px
          phone. */}
      <div
        id={panelId}
        hidden={!open}
        className="page-colours absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-4 text-ink shadow-lg max-lg:fixed max-lg:bottom-24 max-lg:right-4 max-lg:top-auto max-lg:mt-0"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <DesignToggle onChoose={closeAfterChoosing} />
            <p className="text-sm text-ink-muted">
              Larger text, stronger contrast, underlined links, less animation and a highlight around the mouse
              pointer.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <ThemeToggle onChoose={closeAfterChoosing} />
            <p className="text-sm text-ink-muted">Light text on a dark background.</p>
          </div>
          <p className="text-xs text-ink-muted">Your choices are remembered on this device.</p>
        </div>
      </div>
    </div>
  );
}
