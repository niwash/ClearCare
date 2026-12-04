"use server";

// lib/preferences-actions.ts
// Forgetting the saved search from its own page, as the search page's button does from the bar
// (ADR-0025). The account is read from the session here, never from the form, so a post can only
// remove the signed-in visitor's own saved search. It answers by returning to the page, which reads
// the account again and shows what is left.
import { redirect } from "next/navigation";

import { authRuntime } from "@/lib/auth";
import { authConfigured, sessionSubject } from "@/lib/auth-config";
import { forgetSavedSearch, preferencesConfigured } from "@/lib/preferences-api";

const PAGE = "/account/preferences";

export async function forgetSavedPreferences(): Promise<void> {
  const sub = authConfigured() ? sessionSubject(await authRuntime().auth()) : null;
  // A session that ended while the page was open: the page itself asks the visitor to sign in.
  if (!sub) redirect(PAGE);

  if (!preferencesConfigured()) redirect(`${PAGE}?problem=unavailable`);

  const answer = await forgetSavedSearch(sub);
  redirect(answer.ok ? `${PAGE}?forgotten=1` : `${PAGE}?problem=failed`);
}
