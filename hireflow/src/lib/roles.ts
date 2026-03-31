export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  USER: "USER",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export function isAdmin(role: Role | undefined) {
  return role === ROLES.SUPER_ADMIN || role === ROLES.ADMIN;
}

