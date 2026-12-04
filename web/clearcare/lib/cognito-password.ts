// Changes a password in the ClearCare user pool, using the pool's public API. No AWS credentials
// are involved: a user's own access token is enough, and one is minted from the refresh token the
// session already holds. That matters because the access token lasts an hour while the ClearCare
// session lasts seven days, so almost every change would otherwise arrive with an expired token.
//
// The pool's app client has a secret, so both calls carry a SECRET_HASH: a base64 HMAC-SHA256 of
// the username followed by the client id, keyed with the secret (AWS's documented formula).

import { createHmac } from "node:crypto";

const REGION_HOST = /^cognito-idp\.([a-z0-9-]+)\.amazonaws\.com$/;

/** The pool's region, from its issuer, or null when the issuer is not a Cognito one. */
export function cognitoRegion(issuer: string): string | null {
  try {
    return REGION_HOST.exec(new URL(issuer).hostname)?.[1] ?? null;
  } catch {
    return null;
  }
}

/** The SECRET_HASH the app client's secret requires. */
export function secretHash(username: string, clientId: string, clientSecret: string): string {
  return createHmac("sha256", clientSecret).update(`${username}${clientId}`).digest("base64");
}

type Answer =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; code: string; detail?: string };

// The user pool API is JSON over HTTPS with the operation named in a header. The operations used
// here (InitiateAuth with a refresh token, ChangePassword with an access token) need no signing.
async function call(region: string, operation: string, body: Record<string, unknown>): Promise<Answer> {
  let response: Response;
  try {
    response = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
      method: "POST",
      headers: {
        "content-type": "application/x-amz-json-1.1",
        "x-amz-target": `AWSCognitoIdentityProviderService.${operation}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, code: "NetworkError" };
  }

  const answer = (await response.json().catch(() => ({}))) as {
    __type?: string;
    message?: string;
    AuthenticationResult?: { AccessToken?: string };
  };

  if (!response.ok) {
    // NotAuthorizedException, or a namespaced form of it, is the code callers switch on.
    const code = (answer.__type ?? "UnknownError").split("#").pop() ?? "UnknownError";
    return { ok: false, code, detail: answer.message };
  }

  return { ok: true, body: answer as Record<string, unknown> };
}

export type ChangePasswordAnswer =
  | { ok: true }
  | { ok: false; code: string; stage: "refresh" | "change"; detail?: string };

/** Exchanges the session's refresh token for an access token, then changes the password with it. */
export async function changeCognitoPassword(input: {
  issuer: string;
  clientId: string;
  clientSecret: string;
  username: string;
  refreshToken: string;
  previous: string;
  proposed: string;
}): Promise<ChangePasswordAnswer> {
  const region = cognitoRegion(input.issuer);
  if (!region) return { ok: false, code: "InvalidIssuer", stage: "change" };

  const hash = secretHash(input.username, input.clientId, input.clientSecret);

  const refreshed = await call(region, "InitiateAuth", {
    AuthFlow: "REFRESH_TOKEN_AUTH",
    ClientId: input.clientId,
    AuthParameters: { REFRESH_TOKEN: input.refreshToken, SECRET_HASH: hash },
  });
  if (!refreshed.ok) return { ...refreshed, stage: "refresh" };

  const accessToken = (refreshed.body.AuthenticationResult as { AccessToken?: string } | undefined)
    ?.AccessToken;
  if (!accessToken) return { ok: false, code: "NoAccessToken", stage: "refresh" };

  const changed = await call(region, "ChangePassword", {
    AccessToken: accessToken,
    PreviousPassword: input.previous,
    ProposedPassword: input.proposed,
  });

  return changed.ok ? { ok: true } : { ...changed, stage: "change" };
}

/** What to tell the visitor for a failure, without passing on Cognito's own wording. */
export function passwordChangeMessage(
  code: string,
  stage: "refresh" | "change" = "change",
  detail = "",
): string {
  // A refresh failure is about the sign-in, never the password they typed, so it must not say the
  // current password is wrong. The common cause is a session made before its username was kept.
  if (stage === "refresh") {
    if (code === "NetworkError") {
      return "Unable to connect. Check your internet connection and try again.";
    }
    if (
      code === "LimitExceededException" ||
      code === "TooManyRequestsException" ||
      code === "TooManyFailedAttemptsException"
    ) {
      return "You've made too many attempts. Please wait a few minutes before trying again.";
    }
    return "We couldn't verify your session. Please sign in again and try once more.";
  }

  switch (code) {
    case "NotAuthorizedException":
      // An access token minted before the admin scope was requested has no permission to change a
      // password, which is a sign-in that must be renewed, not a wrong password.
      if (/scope/i.test(detail)) {
        return "We couldn't verify your session. Please sign in again and try once more.";
      }
      return "Your current password is incorrect. Please check it and try again.";
    case "InvalidPasswordException":
      return "Your new password doesn't meet the security requirements. Please choose a different password.";
    case "LimitExceededException":
    case "TooManyRequestsException":
    case "TooManyFailedAttemptsException":
      return "You've made too many attempts. Please wait a few minutes before trying again.";
    case "UserNotFoundException":
      return "We couldn't find your account. Please sign out and sign in again.";
    case "NetworkError":
      return "Unable to connect. Check your internet connection and try again.";
    case "InvalidIssuer":
    case "NoAccessToken":
      return "We couldn't verify your session. Please sign in again and try once more.";
    default:
      return "We couldn't change your password right now. Please try again later.";
  }
}
