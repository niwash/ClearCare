"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type Theme } from "./theme";
import { ToggleState, toggleButtonClass } from "./toggle-state";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  const media = matchMedia(DARK_QUERY);
  listeners.add(listener);
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

function shownTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function chooseTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // If storage is blocked, keep the theme until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

// The theme the page is shown in: the one chosen with the toggle, or else the system's. null on the
// server and until hydration, which cannot know it.
export function useShownTheme(): Theme | null {
  return useSyncExternalStore(subscribe, shownTheme, () => null);
}

// The mode being shown, as a picture (CCARE-296): a sun in light mode, a moon in dark mode. The sun
// until the theme is known, as light is the default. On the Dark mode button and the Display
// button that opens it (display-menu.tsx).
export function ThemeIcon({ dark, size = 18 }: { dark: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0">
      {dark ? (
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </>
      )}
    </svg>
  );
}

// "Dark mode", with a sun or a moon for the mode being shown, and its state in words, as Easier to
// read beside it is (design-toggle.tsx).
// It was a moon alone, labelled only for screen readers; in user testing (P2_1, CCARE-258) the
// participant asked to turn on dark mode pressed Easier to read first, the one with words.
// onChoose lets the panel around it close once the choice is made (display-menu.tsx).
export function ThemeToggle({ onChoose }: { onChoose?: () => void }) {
  // Unpressed and disabled, with no state in words, until the theme is known.
  const theme = useShownTheme();
  const dark = theme === "dark";
  const other: Theme = dark ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => {
        chooseTheme(other);
        onChoose?.();
      }}
      disabled={theme === null}
      aria-pressed={dark}
      className={toggleButtonClass}
    >
      <ThemeIcon dark={dark} />
      <span>
        Dark mode
        <ToggleState on={theme === null ? null : dark} />
      </span>
    </button>
  );
}
