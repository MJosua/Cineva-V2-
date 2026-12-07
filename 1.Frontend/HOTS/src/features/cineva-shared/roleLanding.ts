export interface PostLoginUser {
  role_id?: number | string | null;
  role_name?: string | null;
  [key: string]: unknown;
}

/** HQ/admin capability from whatever the session carries (permissions, admin flags, admin user 101). The server still decides every action. */
export function hasHqAccess(user: PostLoginUser | null | undefined): boolean {
  if (!user) return false;
  const u = user as Record<string, unknown>;
  const raw = u.permissions;
  const perms = Array.isArray(raw) ? raw.map(String) : typeof raw === 'string' ? raw.split(/[\s,]+/) : [];
  if (perms.some(p => p === 'kol.publish' || p === 'kol.approve' || p === '*')) return true;
  if (u.is_admin === true || u.is_admin === 1 || u.isAdmin === true) return true;
  if (/admin/i.test(String(user.role_name || ''))) return true;
  return [u.id, u.user_id, u.uid].some(v => String(v ?? '') === '101');
}

export function isKolUser(user: PostLoginUser | null | undefined): boolean {
  return Number(user?.role_id || 0) === 5 && !hasHqAccess(user);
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
