"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";

import { Icon } from "@/components/ui/icons";
import { primaryButtonClass, textInputClass } from "@/components/ui/classes";
import { changePassword } from "@/lib/account-actions";
import type { ChangePasswordState } from "@/lib/change-password-state";
import { PASSWORD_RULES } from "@/lib/password-policy";

const START: ChangePasswordState = { status: "idle" };

// The form and its answer. The errors are written for the visitor, not Cognito's wording: the one
// they can act on is that the current password did not match, and everything else asks them to try
// again or sign in again.
export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, START);
  const [shown, setShown] = useState(false);
  const id = useId();

  if (state.status === "success") {
    return (
      <div className="mt-6">
        <div
          role="status"
          className="rounded-2xl border border-line bg-tint-sage p-5 shadow-sm adult:rounded-lg adult:shadow-none md:p-7"
        >
          <h2 className="font-heading text-xl font-semibold">Your password has been changed</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Use the new password the next time you sign in. You are still signed in on this device.
          </p>
        </div>
        <Link href="/" className="mt-4 inline-flex font-semibold text-primary underline">
          Back to ClearCare
        </Link>
      </div>
    );
  }

  const error = state.status === "error" ? state : null;
  const type = shown ? "text" : "password";
  const fieldProps = (field: "current" | "new" | "confirm") => ({
    id: `${id}-${field}`,
    type,
    "aria-invalid": error?.field === field || undefined,
    "aria-describedby": error?.field === field ? `${id}-${field}-error` : undefined,
  });

  return (
    <div className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-sm adult:rounded-lg adult:shadow-none md:p-7">
      <form action={action} className="flex flex-col gap-5">
        <div>
          <h2 id="password-h" className="font-heading text-xl font-semibold">
            Your password
          </h2>
          <p className="mt-1 text-sm text-ink-muted">Your new password needs:</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {PASSWORD_RULES.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <Icon name="tick" className="mt-1 size-4 text-primary" />
                {rule}
              </li>
            ))}
          </ul>
        </div>

        {error && !error.field && (
          <p role="alert" className="rounded-md border border-danger/40 bg-surface-muted px-3 py-2 text-sm font-semibold text-danger">
            {error.message}
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-current`} className="text-sm font-semibold">
            Current password
          </label>
          <input
            {...fieldProps("current")}
            name="current"
            autoComplete="current-password"
            className={`${textInputClass} w-full aria-invalid:border-danger`}
          />
          {error?.field === "current" && (
            <p id={`${id}-current-error`} role="alert" className="text-sm font-semibold text-danger">
              {error.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-new`} className="text-sm font-semibold">
            New password
          </label>
          <input
            {...fieldProps("new")}
            name="new"
            autoComplete="new-password"
            className={`${textInputClass} w-full aria-invalid:border-danger`}
          />
          {error?.field === "new" && (
            <p id={`${id}-new-error`} role="alert" className="text-sm font-semibold text-danger">
              {error.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-confirm`} className="text-sm font-semibold">
            Confirm new password
          </label>
          <input
            {...fieldProps("confirm")}
            name="confirm"
            autoComplete="new-password"
            className={`${textInputClass} w-full aria-invalid:border-danger`}
          />
          {error?.field === "confirm" && (
            <p id={`${id}-confirm-error`} role="alert" className="text-sm font-semibold text-danger">
              {error.message}
            </p>
          )}
        </div>

        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={shown}
            onChange={(event) => setShown(event.target.checked)}
            className="size-5 accent-primary"
          />
          Show passwords
        </label>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className={`${primaryButtonClass} disabled:opacity-60`}>
            {pending ? "Changing password…" : "Change password"}
          </button>
          <Link href="/" className="text-sm text-ink-muted underline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
