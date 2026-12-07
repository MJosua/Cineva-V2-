/**
 * @purpose Principal resolver for the Cineva Campaign Operations API (/api/cineva/v1), used with
 *   CINEVA_CAMPAIGNS_ENABLED=1 and CINEVA_PRINCIPAL_FACTORY=cinevaKolPrincipal.mjs.
 * It turns the HOTS bearer token into { userId, programId, companyId, product } with the same membership rules as the KOL pilot
 * handlers (CinevaApplications.js): active user, active company, active non-revoked program access, explicit permission keys.
 * kol.publish or kol.approve => product 'hq' (admin desk); kol.apply only => 'creator'; none => refused. Fail-closed: any doubt throws.
 */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const refuse = (status, code, message) => Object.assign(new Error(message), { status, code });

const parsePositiveInt = value => {
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
};

export async function createPrincipalResolver({ pool }) {
  const programId = Number(process.env.CINEVA_KOL_PROGRAM_ID), moduleKey = process.env.CINEVA_KOL_PERMISSION_MODULE, tenantId = process.env.CINEVA_KOL_TENANT_ID;
  if (!Number.isSafeInteger(programId) || programId <= 0 || !moduleKey || !tenantId) throw new Error('CINEVA_KOL_PROGRAM_ID, CINEVA_KOL_PERMISSION_MODULE and CINEVA_KOL_TENANT_ID are required.');
  const defaultTenantNum = parsePositiveInt(tenantId);
  const { verifyTokenHT } = require('./encrypts');
  return async req => {
    let claims;
    try { claims = verifyTokenHT(req.token); } catch { throw refuse(401, 'UNAUTHORIZED', 'Sesi tidak valid. Masuk kembali.'); }
    const userId = parsePositiveInt(claims?.user_id);
    if (!userId) throw refuse(403, 'TENANT_REQUIRED', 'Konteks tenant dan company diperlukan.');
    const headerTenant = req.headers?.['x-tenant-id'];
    if (claims.tenant_id != null && String(claims.tenant_id) !== String(tenantId)) {
      throw refuse(403, 'TENANT_REQUIRED', 'Konteks tenant dan company diperlukan.');
    }
    if (headerTenant != null && String(headerTenant).trim() !== '' && String(headerTenant).trim() !== String(tenantId)) {
      throw refuse(403, 'TENANT_REQUIRED', 'Konteks tenant dan company diperlukan.');
    }
    let companyId = parsePositiveInt(claims.company_id) ?? parsePositiveInt(req.headers?.['x-company-id']);
    if (!companyId) {
      // HOTS /hots_auth/login and /hots_auth/keeplogin issue JWTs without tenant_id/company_id.
      // Resolve company strictly from active, non-revoked program membership in DB (fail-closed).
      const [candidates] = await pool.execute(
        `SELECT DISTINCT a.company_id, u.company_id AS user_company_id
           FROM user_t_program_access a
           JOIN user u ON u.user_id = a.user_id AND u.active = 1
           JOIN m_company c ON c.company_id = a.company_id AND c.is_active = 1
          WHERE a.user_id = ? AND a.program_id = ? AND a.is_active = 1 AND a.revoked_at IS NULL`,
        [userId, programId]);
      if (!candidates.length) throw refuse(403, 'NO_PROGRAM_ACCESS', 'Akses program untuk company ini tidak ditemukan.');
      const tenantMatch = defaultTenantNum ? candidates.find(r => Number(r.company_id) === defaultTenantNum) : null;
      if (tenantMatch) {
        companyId = Number(tenantMatch.company_id);
      } else if (candidates.length === 1) {
        companyId = Number(candidates[0].company_id);
      } else {
        const userMatch = candidates.find(r => Number(r.company_id) === Number(r.user_company_id));
        if (!userMatch) throw refuse(403, 'TENANT_REQUIRED', 'Konteks tenant dan company diperlukan.');
        companyId = Number(userMatch.company_id);
      }
    }
    const [rows] = await pool.execute(
      `SELECT a.access_id, p.permission_key
         FROM user_t_program_access a
         JOIN user u ON u.user_id = a.user_id AND u.active = 1
         JOIN m_company c ON c.company_id = a.company_id AND c.is_active = 1
         LEFT JOIN user_permission p ON p.user_id = a.user_id AND p.company_id = a.company_id AND p.module_key = ? AND p.active = 1
        WHERE a.user_id = ? AND a.company_id = ? AND a.program_id = ? AND a.is_active = 1 AND a.revoked_at IS NULL`,
      [moduleKey, userId, companyId, programId]);
    if (!rows.length) throw refuse(403, 'NO_PROGRAM_ACCESS', 'Akses program untuk company ini tidak ditemukan.');
    if (new Set(rows.map(row => row.access_id)).size > 1) throw refuse(503, 'AMBIGUOUS_MEMBERSHIP', 'Membership ambigu.');
    const permissions = new Set(rows.map(row => row.permission_key).filter(Boolean));
    const product = permissions.has('kol.publish') || permissions.has('kol.approve') ? 'hq' : permissions.has('kol.apply') ? 'creator' : null;
    if (!product) throw refuse(403, 'NO_PERMISSION', 'Izin untuk aksi ini tidak dimiliki.');
    return { userId, programId, companyId, product };
  };
}
