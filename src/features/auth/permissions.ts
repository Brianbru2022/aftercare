import { UserRole } from "@prisma/client";

export function canManageSites(role: UserRole) {
  return role === UserRole.ADMIN;
}

export function canManagePlots(role: UserRole) {
  return role === UserRole.ADMIN;
}

export function canCreateCases(role: UserRole) {
  return ([UserRole.ADMIN, UserRole.AFTERCARE_MANAGER, UserRole.COORDINATOR] as UserRole[]).includes(role);
}

export function canEditCases(role: UserRole) {
  return canCreateCases(role) || role === UserRole.SITE_MANAGER;
}
