import type { Messages } from "@/lib/i18n";

export function authErrorMessage(
  t: Messages,
  error: string | undefined,
): string {
  switch (error) {
    case "INVALID_CREDENTIALS":
    case "USER_NOT_FOUND":
      return t.invalidCredentials;
    case "PASSWORD_TOO_SHORT":
      return t.passwordRule;
    default:
      return t.errorGeneric;
  }
}
