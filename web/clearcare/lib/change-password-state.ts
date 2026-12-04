// The state a change of password reports back to its form. Kept apart from the server action so the
// client form can name it without importing the action's module for a value.

export type ChangePasswordField = "current" | "new" | "confirm";

export type ChangePasswordState = {
  status: "idle" | "error" | "success";
  message?: string;
  field?: ChangePasswordField;
};
