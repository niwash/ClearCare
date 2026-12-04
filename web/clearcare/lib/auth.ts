import NextAuth, { type NextAuthConfig, type Session } from "next-auth";
import Cognito from "next-auth/providers/cognito";

import { cognitoUsernameFromIdToken } from "@/lib/cognito-claims";
import {
  SESSION_MAX_AGE_SECONDS,
  holdRefreshToken,
  pinSubject,
  projectSession,
  type AuthEnvironment,
} from "@/lib/auth-config";

/** The configuration for the Cognito provider and the ClearCare session. */
export function createAuthConfig(
  env: AuthEnvironment = process.env,
): NextAuthConfig {
  // The two providers are the same client with the same checks; only the entry page differs.
  const client = {
    clientId: env.AUTH_COGNITO_ID,
    clientSecret: env.AUTH_COGNITO_SECRET,
    issuer: env.AUTH_COGNITO_ISSUER,
    checks: ["pkce", "state", "nonce"] as ("pkce" | "state" | "nonce")[],
  };

  return {
    secret: env.AUTH_SECRET,
    // The load balancer passes X-Forwarded-Host on as the client sent it, so on ECS it is AUTH_URL
    // (infra/aws/live/ecs.tf) that fixes the origin; Auth.js then reads no header. Without it, as on
    // a Vercel preview, the origin comes from the forwarded headers Vercel's proxy sets.
    trustHost: true,
    session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
    providers: [
      // One client, two entry pages: Cognito's authorize endpoint always lands on /login, so
      // "Create account" names the hosted /signup page directly. Auth.js adds the state, nonce,
      // PKCE and its own redirect_uri, so it is the same flow with a different entry page. The
      // managed login domain is required, so this provider is always present.
      Cognito({
        ...client,
        authorization: { params: { scope: "openid email profile aws.cognito.signin.user.admin" } },
      }),
      Cognito({
        ...client,
        id: "cognito-signup",
        authorization: {
          url: `${env.COGNITO_DOMAIN ?? ""}/signup`,
          params: { scope: "openid email profile aws.cognito.signin.user.admin" },
        },
      }),
    ],
    callbacks: {
      // Sign-in mints the id a page will see for this account; later reads leave it alone.
      jwt({ token, account, profile }) {
        pinSubject(token as Record<string, unknown>, account, profile);
        // The refresh token stays in the encrypted cookie for the change-password action.
        holdRefreshToken(token as Record<string, unknown>, account);
        // The pool's own username, which is not always the email, for the secret hash.
        const username = cognitoUsernameFromIdToken(account?.id_token);
        if (username) token.cognito_username = username;
        return token;
      },
      session({ session, token }) {
        return projectSession(
          {
            expires: session.expires,
            // next-auth types these as string | null | undefined.
            user: {
              email: session.user?.email ?? undefined,
              name: session.user?.name ?? undefined,
            },
          },
          token as Record<string, unknown>,
        ) as unknown as Session;
      },
    },
  };
}

/**
 * Auth.js is constructed on first use, not at import, so a page that only asks
 * whether sign-in is configured does not need a secret to render.
 */
let runtime: ReturnType<typeof NextAuth> | undefined;

export function authRuntime(): ReturnType<typeof NextAuth> {
  runtime ??= NextAuth(createAuthConfig());
  return runtime;
}
