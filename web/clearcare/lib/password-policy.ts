// The user pool's password policy (infra/aws/modules/cognito/main.tf): length and a number, nothing
// else. The site asks for exactly what Cognito enforces, so a password it accepts is never refused
// by the pool, and one it refuses is never accepted here.

export const PASSWORD_RULES = ["At least 8 characters", "At least one number"] as const;

/** What is wrong with a new password, or null when the pool would accept it. */
export function passwordProblem(password: string): string | null {
  if (password.length < 8) return "Your new password must be at least 8 characters long.";
  if (!/[0-9]/.test(password)) return "Your new password must contain at least one number.";
  return null;
}
