import type { User as AppUser } from "./user";
import type { SessionTokens } from "./auth";

declare module "#auth-utils" {
  interface User extends AppUser {}

  interface SecureSessionData extends SessionTokens {}
}

export {};
