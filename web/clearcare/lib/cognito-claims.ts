// The username Cognito signs with, taken from the ID token it issued at sign-in. The SECRET_HASH a
// client secret requires is computed over this exact string, and in this pool it is a UUID, not the
// email people sign in with. Using the email produced a hash the pool rejected before it ever looked
// at the current password.
//
// The token came straight from the pool's token endpoint over TLS in the same request, so reading
// its claims here is safe; this is not accepting a token from a browser.

export function cognitoUsernameFromIdToken(idToken: string | null | undefined): string | null {
  if (!idToken) return null;
  const payload = idToken.split(".")[1];
  if (!payload) return null;

  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<
      string,
      unknown
    >;
    const username = claims["cognito:username"];
    return typeof username === "string" && username.trim() ? username.trim() : null;
  } catch {
    return null;
  }
}
