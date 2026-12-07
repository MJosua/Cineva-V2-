export interface PostLoginUser {
  role_id?: number | string | null;
  role_name?: string | null;
  [key: string]: unknown;
}

export function isKolUser(user: PostLoginUser | null | undefined): boolean {
  return Number(user?.role_id || 0) === 5;
}

export function isBrandUser(user: PostLoginUser | null | undefined): boolean {
  const roleName = String(user?.role_name || '').trim().toLowerCase();
  return roleName === 'brand' || roleName === 'client' || roleName.includes('brand');
}

/**
 * Resolves the default post-login landing route by role/capability.
 * Explicit `?redirect=` query parameters are handled by the caller.
 */
export function resolvePostLoginRoute(
  user: PostLoginUser | null | undefined,
  canUseAdminDesk: boolean,
): string {
  if (isKolUser(user)) {
    return '/kol/mine';
  }
  if (isBrandUser(user)) {
    return '/brand';
  }
  if (canUseAdminDesk) {
    return '/ops/today';
  }
  return '/service-catalog';
}
