"use server";

import { authRuntime } from "@/lib/auth";
import { authConfigured, sessionSubject } from "@/lib/auth-config";
import {
  changeCognitoPassword,
  passwordChangeMessage,
} from "@/lib/cognito-password";
import type { ChangePasswordState } from "@/lib/change-password-state";
import { passwordProblem } from "@/lib/password-policy";
import { cognitoSessionTokens } from "@/lib/session-tokens";

const UNAVAILABLE = "We couldn't change your password right now. Please try again later.";
const EXPIRED = "We couldn't verify your session. Please sign in again and try once more.";

export async function changePassword(
  _previous: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  if (!authConfigured()) return { status: "error", message: UNAVAILABLE };

  // The session is checked first so a signed-out post gets a clear answer rather than a Cognito
  // error about a missing token.
  const sub = sessionSubject(await authRuntime().auth());
  if (!sub) return { status: "error", message: EXPIRED };

  const current = String(formData.get("current") ?? "");
  const proposed = String(formData.get("new") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!current) {
    return { status: "error", field: "current", message: "Please enter your current password." };
  }
  const problem = passwordProblem(proposed);
  if (problem) return { status: "error", field: "new", message: problem };
  if (proposed !== confirm) {
    return { status: "error", field: "confirm", message: "The passwords don't match. Please try again." };
  }

  const tokens = await cognitoSessionTokens();
  if (!tokens) return { status: "error", message: EXPIRED };

  const issuer = process.env.AUTH_COGNITO_ISSUER;
  const clientId = process.env.AUTH_COGNITO_ID;
  const clientSecret = process.env.AUTH_COGNITO_SECRET;
  if (!issuer || !clientId || !clientSecret) return { status: "error", message: UNAVAILABLE };

  const answer = await changeCognitoPassword({
    issuer,
    clientId,
    clientSecret,
    username: tokens.username,
    refreshToken: tokens.refresh,
    previous: current,
    proposed,
  });

  if (answer.ok) return { status: "success" };
  return {
    status: "error",
    message: passwordChangeMessage(answer.code, answer.stage, answer.detail),
  };
}
