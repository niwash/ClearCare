"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Icon } from "@/components/ui/icons";
import { signOut, startSignIn, startSignUp } from "@/lib/auth-actions";

// The signed-in or signed-out controls.
//
// The session is read in the browser, from the route Auth.js already serves, rather than in the
// page. Three things follow: the pages stay static, because a server read makes every page that
// shows the header render per request and a page prerendered before the variables existed would
// never show the controls at all; the header is the same on every page; and that route re-signs
// the cookie on each visit, which is what keeps the seven-day limit an idle one.
//
// The header renders these controls three times, so the three would each ask for the session at
// once. This holds the request they share while it is in flight and drops it once it settles, so a
// later page load asks again and nothing stale survives a sign-out.
type SessionState =
  | { status: "unconfigured" }
  | { status: "signed-out" }
  | { status: "signed-in"; email: string };

let inFlight: Promise<SessionState> | null = null;

function readSession(): Promise<SessionState> {
  inFlight ??= fetch("/api/auth/session", { cache: "no-store" })
    .then(async (response): Promise<SessionState> => {
      // The route answers 503 while the variables are missing, so the site says nothing about
      // accounts rather than offering a control that cannot work.
      if (!response.ok) return { status: "unconfigured" };
      const session = (await response.json()) as { user?: { email?: string } };
      const email = session?.user?.email;
      return email ? { status: "signed-in", email } : { status: "signed-out" };
    })
    .catch((): SessionState => ({ status: "unconfigured" }))
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

// The session, for each control that needs its own answer. The shared request above means the
// header's controls cost one call between them however many are rendered.
function useSession() {
  const [state, setState] = useState<SessionState | { status: "loading" }>({ status: "loading" });

  useEffect(() => {
    let live = true;
    readSession().then((result) => {
      if (live) setState(result);
    });
    return () => {
      live = false;
    };
  }, []);

  return state;
}

// "Your account": one round button with a person on it, which opens a short menu of the account's
// own pages. The header used to greet the visitor by name and put Log out beside it, taking two
// places for what is one menu; the email is still shown, at the top of the menu.
//
// The menu is drawn in a portal rather than inside the header, so it is not clipped by the
// navigation band's sideways scroll on a phone. It sits under the button, right-aligned with the
// header's other controls, and is measured when it opens since the header itself scrolls away.
function ProfileMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // Measured on the click that opens it: the header scrolls away, so its place changes between
  // opens, and the menu is drawn outside the header from this. The menu's right edge meets the
  // button's, in the same coordinates as a fixed element, so the reserved scrollbar gutter cannot
  // pull it left of the icon.
  function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = button.current?.getBoundingClientRect();
    if (rect) {
      const viewport = document.documentElement.clientWidth;
      const width = Math.min(288, viewport - 16);
      setBox({
        top: rect.bottom + 8,
        left: Math.min(Math.max(8, rect.right - width), viewport - 8 - width),
        width,
      });
    }
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!wrapper.current?.contains(target) && !panel.current?.contains(target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    // The button moves with the page, so a menu left open would drift away from it.
    const closeOnMove = () => setOpen(false);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnMove);
    window.addEventListener("scroll", closeOnMove, true);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnMove);
      window.removeEventListener("scroll", closeOnMove, true);
    };
  }, [open]);

  // Keyboard users land in the menu rather than on the page behind it, since the menu is drawn at
  // the end of the document.
  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  const item =
    "flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-ink no-underline hover:bg-surface-muted hover:text-ink";

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`Account menu, signed in as ${email}`}
        onClick={toggle}
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted hover:text-ink"
      >
        <Icon name="account" className="size-5" />
      </button>

      {open &&
        box &&
        createPortal(
          <div
            ref={panel}
            id={panelId}
            tabIndex={-1}
            aria-label="Account"
            className="page-colours fixed z-50 rounded-lg border border-line bg-surface p-2 text-ink shadow-lg"
            style={{ top: box.top, left: box.left, width: box.width }}
          >
            <div className="border-b border-line px-3 pb-3 pt-2">
              <p className="text-xs text-ink-muted">Signed in as</p>
              <p className="truncate text-sm font-semibold" title={email}>
                {email}
              </p>
            </div>
            <div className="mt-2 flex flex-col gap-0.5">
              <Link href="/account/preferences" className={item} onClick={() => setOpen(false)}>
                <Icon name="preferences" className="size-4 text-ink-muted" />
                Saved preferences
              </Link>
              <Link href="/alerts" className={item} onClick={() => setOpen(false)}>
                <Icon name="bell" className="size-4 text-ink-muted" />
                Alerts
              </Link>
              <Link href="/account/password" className={item} onClick={() => setOpen(false)}>
                <Icon name="lock" className="size-4 text-ink-muted" />
                Change password
              </Link>
            </div>
            {/* A form action, so the browser cannot be sent here by another site, and Auth.js
                clears its own cookies with the options it set them with. It is not also closed on
                click: taking the menu away takes the form with it, and the form is the sign-out. */}
            <form action={signOut} className="mt-2 border-t border-line pt-2">
              <button type="submit" className={`${item} w-full text-left`}>
                <Icon name="logout" className="size-4 text-ink-muted" />
                Log out
              </button>
            </form>
          </div>,
          document.body,
        )}
    </div>
  );
}

// The placement decides the shape: the header has the round account button, and the phone menu keeps
// the same rows as the links above it, one under the other.
export function AccountControls({ variant }: { variant: "header" | "menu" }) {
  const state = useSession();

  const inMenu = variant === "menu";
  // The menu's own links are rows of text, so an action there is a row too.
  const menuRow =
    "flex min-h-11 w-full items-center text-base text-ink no-underline hover:text-ink";
  const primaryClass =
    "inline-flex h-11 items-center rounded-md bg-primary px-3 text-sm font-semibold text-on-primary hover:bg-primary-hover";

  // The header's account control is only for the desktop band: on phones and tablets, in either
  // design, the account lives in the menu (CCARE-356).
  const wrapper = variant === "header" ? "hidden lg:block" : "";

  if (state.status === "loading" || state.status === "unconfigured") return null;

  if (state.status === "signed-in") {
    if (inMenu) {
      return (
        <div className={wrapper}>
          <div className="flex flex-col">
            <p className="pt-2 text-xs text-ink-muted">Signed in as</p>
            <span
              className="flex min-h-11 items-center truncate text-base text-ink-muted"
              title={state.email}
            >
              {state.email}
            </span>
            <Link href="/account/preferences" className={menuRow}>
              Saved preferences
            </Link>
            <Link href="/alerts" className={menuRow}>
              Alerts
            </Link>
            <Link href="/account/password" className={menuRow}>
              Change password
            </Link>
            {/* A form action, so the browser cannot be sent here by another site, and Auth.js
                clears its own cookies with the options it set them with. */}
            <form action={signOut}>
              <button type="submit" className={`${menuRow} text-left`}>
                Log out
              </button>
            </form>
          </div>
        </div>
      );
    }

    return (
      <div className={wrapper}>
        <ProfileMenu email={state.email} />
      </div>
    );
  }

  // One button in the header, which had grown crowded (P2_6, CCARE-318). It opens
  // Cognito's sign-in page, which links to its sign-up page, so the one button serves both. The
  // phone menu has a row to spare for each, and for the privacy notice.
  if (!inMenu) {
    return (
      <div className={wrapper}>
        <form action={startSignIn}>
          <button type="submit" className={`${primaryClass} whitespace-nowrap`}>
            Log in / Sign up
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={wrapper}>
      <div className="flex flex-col">
        <form action={startSignIn}>
          <button type="submit" className={`${menuRow} text-left`}>
            Log in
          </button>
        </form>
        <form action={startSignUp}>
          <button type="submit" className={`${menuRow} text-left`}>
            Create account
          </button>
        </form>
        {/* Cognito's sign-up page cannot link to our notice, so the notice is reachable from the
            place where an account is made. The header is too tight to carry it. */}
        <Link href="/privacy" className={`${menuRow} text-sm text-ink-muted underline`}>
          How we use your details
        </Link>
      </div>
    </div>
  );
}
