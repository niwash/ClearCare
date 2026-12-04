// tests/cognito-password.test.ts
// Changing a password against the user pool: the SECRET_HASH the app client requires (lib/cognito-password.ts),
// the pool's policy (lib/password-policy.ts) and the wording the visitor gets back.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { cognitoUsernameFromIdToken } from "../lib/cognito-claims.ts";
import {
  cognitoRegion,
  passwordChangeMessage,
  secretHash,
} from "../lib/cognito-password.ts";
import { passwordProblem, PASSWORD_RULES } from "../lib/password-policy.ts";

describe("the pool's password policy", () => {
  test("asks for length and a number, as the pool does", () => {
    assert.deepEqual(PASSWORD_RULES, ["At least 8 characters", "At least one number"]);
  });

  test("A password of seven characters is too short", () => {
    assert.equal(passwordProblem("1234567"), "Your new password must be at least 8 characters long.");
  });

  test("a password with no number is refused", () => {
    assert.equal(passwordProblem("longenough"), "Your new password must contain at least one number.");
  });

  test("a password the pool accepts passes", () => {
    assert.equal(passwordProblem("longenough1"), null);
  });
});

describe("the app client's secret hash", () => {
  test("is the documented base64 HMAC of username and client id", () => {
    // Worked once by hand with the same formula, so a change to the order or key shows here.
    assert.equal(
      secretHash("test@example.com", "abc123", "secret"),
      "fdtg3+m2Xx54cas7jsMVkZrQ8e98uBesXp6ayBmlCX4=",
    );
  });
});

describe("Cognito's own username", () => {
  test("comes from the id token, where it can differ from the email", () => {
    const payload = Buffer.from(
      JSON.stringify({ "cognito:username": "409c99dc-7011-7069-9d0a-43002b9ab4c6", email: "a@b.c" }),
    ).toString("base64url");
    assert.equal(
      cognitoUsernameFromIdToken(`header.${payload}.signature`),
      "409c99dc-7011-7069-9d0a-43002b9ab4c6",
    );
  });

  test("is null when the token is missing or malformed", () => {
    assert.equal(cognitoUsernameFromIdToken(null), null);
    assert.equal(cognitoUsernameFromIdToken("not-a-token"), null);
  });
});

describe("the pool's region", () => {
  test("comes from the issuer", () => {
    assert.equal(
      cognitoRegion("https://cognito-idp.eu-north-1.amazonaws.com/eu-north-1_example"),
      "eu-north-1",
    );
  });

  test("is null for something that is not a Cognito issuer", () => {
    assert.equal(cognitoRegion("https://example.com/"), null);
    assert.equal(cognitoRegion("not a url"), null);
  });
});

describe("what the visitor is told", () => {
  test("a wrong current password says so", () => {
    assert.equal(
      passwordChangeMessage("NotAuthorizedException"),
      "Your current password is incorrect. Please check it and try again.",
    );
  });

  test("a password the pool refuses points at the requirements", () => {
    assert.equal(
      passwordChangeMessage("InvalidPasswordException"),
      "Your new password doesn't meet the security requirements. Please choose a different password.",
    );
  });

  test("a refresh failure points at the sign-in, not the password", () => {
    assert.equal(
      passwordChangeMessage("NotAuthorizedException", "refresh"),
      "We couldn't verify your session. Please sign in again and try once more.",
    );
  });

  test("a network failure while refreshing says to try again", () => {
    assert.match(
      passwordChangeMessage("NetworkError", "refresh"),
      /check your internet connection/i,
    );
  });

  test("throttling asks for a pause", () => {
    assert.match(passwordChangeMessage("LimitExceededException"), /wait a few minutes/i);
  });

  test("an unknown failure does not pass on the provider's words", () => {
    assert.equal(
      passwordChangeMessage("SomethingInternal"),
      "We couldn't change your password right now. Please try again later.",
    );
  });
});
