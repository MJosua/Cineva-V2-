/**
 * Authenticated deep-link builders for outbound WhatsApp / Lark notifications.
 * Reconciles 1-click link UX with Cineva security rules:
 * - Never bypasses ProtectedRoute or issues unauthenticated magic tokens.
 * - Relies on ProtectedRoute's `?redirect=` contract: if the user already has an active session (`hots_tokek`),
 *   they land straight on the target screen; if expired, `/login?redirect=...` authenticates once and returns them there.
 */

function normalizeOrigin(baseUrl?: string): string {
  if (baseUrl) return baseUrl.replace(/\/+$/, '');
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return '';
}

export function buildRedirectLoginPath(targetPath: string): string {
  const normalized = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  return `/login?redirect=${encodeURIComponent(normalized)}`;
}

export function kolWorkDeepLink(applicationId: number | string, baseUrl?: string): string {
  const path = `/kol/mine/${encodeURIComponent(String(applicationId))}`;
  return `${normalizeOrigin(baseUrl)}${path}`;
}

export function kolJobDeepLink(jobId: number | string, baseUrl?: string): string {
  const path = `/kol/jobs/${encodeURIComponent(String(jobId))}`;
  return `${normalizeOrigin(baseUrl)}${path}`;
}

export function brandApprovalDeepLink(campaignId?: string, baseUrl?: string): string {
  const query = campaignId ? `?campaign=${encodeURIComponent(campaignId)}` : '';
  return `${normalizeOrigin(baseUrl)}/brand/approvals${query}`;
}

export function brandReportDeepLink(campaignId?: string, baseUrl?: string): string {
  const query = campaignId ? `?campaign=${encodeURIComponent(campaignId)}` : '';
  return `${normalizeOrigin(baseUrl)}/brand/reports${query}`;
}

export function buildWhatsAppTemplateMessage(params: {
  recipientName: string;
  actionLabel: string;
  url: string;
  deadlineWib?: string;
}): string {
  const lines = [
    `Halo ${params.recipientName},`,
    `Silakan ${params.actionLabel} melalui tautan terautentikasi berikut:`,
    params.url,
  ];
  if (params.deadlineWib) lines.push(`Tenggat: ${params.deadlineWib} (WIB).`);
  lines.push('Jika diminta masuk, login sekali dengan akun Cineva Anda untuk langsung menuju halaman terkait.');
  return lines.join('\n');
}
