// app/(site)/account/password/page.tsx
// Change password: the account's own page, reached from the profile menu. It changes the password in
// Cognito, not in ClearCare: the account lives there, and the app only holds a session for it. The
// page is centred at the width of one form rather than filling the column, so the form does not sit
// against the left edge with empty space beside it.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { primaryButtonClass } from "@/components/ui/classes";
import { startSignIn } from "@/lib/auth-actions";
import { authRuntime } from "@/lib/auth";
import { authConfigured, sessionSubject } from "@/lib/auth-config";
import { cognitoSessionTokens } from "@/lib/session-tokens";

export const metadata: Metadata = {
  title: "Change password · ClearCare",
  description: "Set a new password for your ClearCare account.",
  // A visitor's own page, like Your alerts: nothing for a search engine to hold.
  robots: { index: false, follow: false },
};

export default async function ChangePasswordPage() {
  // Rendered on each request, as Your alerts is: the page reads the session, and a build without
  // the sign-in settings must not bake in a signed-out answer.
  await connection();

  const session = authConfigured() ? await authRuntime().auth() : null;
  if (!sessionSubject(session)) redirect("/");

  // A session made before the refresh token was kept has no way to prove the password change to
  // Cognito. Say so before the form is filled in, and sign in again, which returns to this page.
  const tokens = await cognitoSessionTokens();

  return (
    <div className="mx-auto w-full max-w-[40rem]">
      <Breadcrumb trail={[]} current="Change password" />
      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Change password
      </h1>

      {tokens ? (
        <>
          <p className="mt-2 text-ink-muted md:text-lg">
            Use your current password to set a new one. You will stay signed in on this device.
          </p>

          <ChangePasswordForm />
        </>
      ) : (
        <section aria-labelledby="sign-in-again-h" className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-sm adult:rounded-lg adult:shadow-none md:p-7">
          <h2 id="sign-in-again-h" className="font-heading text-xl font-semibold">
            Sign in again
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Your sign-in is out of date, so it cannot change your password. Sign in again and you
            will come straight back here.
          </p>
          <form action={startSignIn} className="mt-4">
            <button type="submit" className={primaryButtonClass}>
              Sign in again
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
