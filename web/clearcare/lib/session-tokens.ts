// The Cognito tokens inside the encrypted Auth.js session cookie. Read on the server only: a page
// never sees them, because projectSession (auth-config.ts) builds its answer from named fields.
//
// Both cookie names are tried because the secure prefix follows the origin, not this code, and the
// JWT is decoded with the cookie's own name as its salt, as Auth.js encoded it.

import { headers } from "next/headers";
import { getToken } from "next-auth/jwt";

import { originFrom } from "@/lib/request-origin";

export type CognitoTokens = { email: string; username: string; refresh: string };

export async function cognitoSessionTokens(): Promise<CognitoTokens | null> {
  const incoming = await headers();
  const origin = originFrom(
    {
      "x-forwarded-host": incoming.get("x-forwarded-host"),
      "x-forwarded-proto": incoming.get("x-forwarded-proto"),
      host: incoming.get("host"),
    },
    process.env.AUTH_URL,
  );

  const plain = "authjs.session-token";
  const prefixed = "__Secure-authjs.session-token";
  const names = origin.startsWith("https://") ? [prefixed, plain] : [plain, prefixed];
  const cookie = new Headers({ cookie: incoming.get("cookie") ?? "" });

  for (const name of names) {
    const token = await getToken({
      req: { headers: cookie },
      secret: process.env.AUTH_SECRET,
      cookieName: name,
      salt: name,
      secureCookie: name === prefixed,
    });
    if (!token) continue;

    const email = typeof token.email === "string" ? token.email.trim() : "";
    const refresh = typeof token.refresh_token === "string" ? token.refresh_token : "";
    // Cognito's own username when the sign-in stored it; the email only as a fallback, for a pool
    // whose usernames are emails.
    const stored = typeof token.cognito_username === "string" ? token.cognito_username.trim() : "";
    const username = stored || email;
    return email && refresh ? { email, username, refresh } : null;
  }

  return null;
}
