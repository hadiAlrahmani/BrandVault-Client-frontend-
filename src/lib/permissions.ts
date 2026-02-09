import type { UserRole } from '@/types';

const ROLE_HIERARCHY: Record<UserRole, number> = {
  Admin: 3,
  Manager: 2,
  Designer: 1,
};

/** Returns true if the user's role is at least `minRole`. */
export function hasRole(userRole: UserRole | undefined, minRole: UserRole): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole];
}
