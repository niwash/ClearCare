// app/(site)/account/preferences/page.tsx
// Your saved preferences: the search a signed-in visitor asked the site to remember (ADR-0025),
// shown as the choices it is made of rather than by opening the search with them already applied.
// The profile menu sends a visitor here, and the page offers the two things they came to do: search
// with these choices, or forget them.
//
// The saved search is read on the server, as the search page reads it: the API's token never reaches
// the browser, and the page cannot name another account's saved search.
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { primaryButtonClass } from "@/components/ui/classes";
import { startSignIn } from "@/lib/auth-actions";
import { authRuntime } from "@/lib/auth";
import { authConfigured, sessionSubject } from "@/lib/auth-config";
import { forgetSavedPreferences } from "@/lib/preferences-actions";
import { hasSavedChoices, savedSearchHref, type SavedSearch } from "@/lib/preferences";
import { preferencesConfigured, readSavedSearch } from "@/lib/preferences-api";
import { FILTER_GROUPS, optionFor, SORTS } from "@/lib/search-filters";

export const metadata: Metadata = {
  title: "Saved preferences · ClearCare",
  description: "The county, order and filters your ClearCare account keeps for your next search.",
  // A visitor's own page, like Your alerts and Change password: nothing for a search engine to hold.
  robots: { index: false, follow: false },
};

interface SavedPreferencesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SavedPreferencesPage({ searchParams }: SavedPreferencesPageProps) {
  // Rendered on each request, as the other account pages are: the page reads the session, and a
  // build without the sign-in settings must not bake in a signed-out answer.
  await connection();

  const sub = authConfigured() ? sessionSubject(await authRuntime().auth()) : null;
  const configured = preferencesConfigured();
  // Nothing is read for a visitor who is not signed in, or on a deployment without the API.
  const answer = sub && configured ? await readSavedSearch(sub) : null;
  const saved = answer?.ok ? answer.saved : null;
  const params = await searchParams;
  const forgotten = params.forgotten === "1";
  const problem = typeof params.problem === "string" ? params.problem : "";

  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <Breadcrumb trail={[]} current="Saved preferences" />
      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Saved preferences
      </h1>
      <p className="mt-2 text-ink-muted md:text-lg">
        The choices saved to your account, ready for your next search.
      </p>

      {forgotten && (
        <p role="status" className="mt-4 rounded-md border border-line bg-surface-muted px-4 py-3 text-sm text-ink">
          Your saved preferences have been removed.
        </p>
      )}
      {problem && (
        <p role="alert" className="mt-4 rounded-md border border-line bg-surface-muted px-4 py-3 text-sm text-danger">
          {problem === "unavailable"
            ? "Saved preferences aren't available on this site just now. Nothing has changed."
            : "We couldn't remove your saved preferences. Please try again."}
        </p>
      )}

      {!authConfigured() ? (
        <Notice title="Accounts aren't available yet">
          This site can&apos;t offer accounts, so it can&apos;t keep preferences either. You can still
          search for homes and read their reports.
        </Notice>
      ) : !configured ? (
        <Notice title="Saved preferences aren't available yet">
          This site can&apos;t keep saved preferences just now. Nothing has changed for any search you
          have already made.
        </Notice>
      ) : !sub ? (
        <section className="mt-6 flex max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6 adult:rounded-lg">
          <h2 className="font-heading text-xl font-semibold md:text-2xl">
            Sign in to see your saved preferences
          </h2>
          <p className="text-ink-muted">
            Preferences are kept with your account, so you can choose them on one visit and find them
            again on another.
          </p>
          <form action={startSignIn}>
            <button type="submit" className={primaryButtonClass}>
              Log in
            </button>
          </form>
        </section>
      ) : answer && !answer.ok ? (
        <Notice title="We couldn't read your saved preferences">
          {answer.detail} Nothing has changed for the preferences you already have.
        </Notice>
      ) : saved && hasSavedChoices(saved) ? (
        <SavedChoices saved={saved} />
      ) : (
        <section className="mt-6 flex max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6 adult:rounded-lg">
          <h2 className="font-heading text-xl font-semibold md:text-2xl">No saved preferences yet</h2>
          <p className="text-ink-muted">
            Choose a county, an order or some filters on the search page, then choose{" "}
            <strong className="font-semibold text-ink">Save my preferences</strong>. They will be
            waiting here next time.
          </p>
          <Link
            href="/search"
            className={`${primaryButtonClass} inline-flex h-auto min-h-11 items-center py-2 no-underline`}
          >
            Find a nursing home
          </Link>
        </section>
      )}
    </div>
  );
}

// The saved search as a list of the choices it holds, with the county and the order always shown so
// the page describes a complete search rather than only its filters.
function SavedChoices({ saved }: { saved: SavedSearch }) {
  const sort = SORTS.find((option) => option.value === saved.sort)?.label ?? "Name A–Z";
  const groups = FILTER_GROUPS.map((group) => ({
    key: group.key,
    title: group.title,
    labels: saved.selection[group.key]
      .map((slug) => optionFor(group, slug)?.label)
      .filter((label): label is string => Boolean(label)),
  })).filter((group) => group.labels.length > 0);

  return (
    <>
      <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface adult:rounded-lg">
        <Row term="County">{saved.county ? `Co. ${saved.county}` : "Any county"}</Row>
        <Row term="Sort by">{sort}</Row>
        {groups.map((group) => (
          <Row key={group.key} term={group.title}>
            <ul className="flex flex-wrap gap-2">
              {group.labels.map((label) => (
                <li
                  key={label}
                  className="rounded-full border border-line bg-surface-muted px-3 py-1 text-sm"
                >
                  {label}
                </li>
              ))}
            </ul>
          </Row>
        ))}
      </dl>

      <p className="mt-6 text-sm text-ink-muted">
        To change them, open the search, adjust the filters, then choose Save my preferences.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link
          href={savedSearchHref(saved)}
          className={`${primaryButtonClass} inline-flex h-auto min-h-11 items-center py-2 no-underline`}
        >
          Search with these preferences
        </Link>
        <form action={forgetSavedPreferences}>
          <button
            type="submit"
            className="min-h-11 px-2 text-sm text-ink-muted underline hover:text-ink"
          >
            Forget my preferences
          </button>
        </form>
      </div>
    </>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 px-5 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-ink-muted">{term}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 flex max-w-3xl flex-col gap-2 rounded-2xl border border-line bg-surface p-6 adult:rounded-lg">
      <h2 className="font-heading text-xl font-semibold md:text-2xl">{title}</h2>
      <p className="text-ink-muted">{children}</p>
    </section>
  );
}
