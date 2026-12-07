/** @purpose Applies JSON-configured secondary secret masking to database output without treating output names as an authorization boundary. */
'use strict';
const defaults = require('./policy.json');
function createDataSecurity({ extraPattern, mask = defaults.mask } = {}) {
  const secret = new RegExp(defaults.authentication_secret_pattern, 'i');
  const extra = extraPattern ? new RegExp(extraPattern, 'i') : null;
  const normalize = key => String(key).replace(/([a-z0-9])([A-Z])/g, '$1_$2');
  const isSecret = key => secret.test(normalize(key)) || Boolean(extra?.test(normalize(key)));
  function redact(value, depth = 0) {
    if (depth > 30) return mask;
    if (Array.isArray(value)) return value.map(v => redact(v, depth + 1));
    if (value && typeof value === 'object' && !(value instanceof Date) && !Buffer.isBuffer(value)) {
      return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, isSecret(key) && v != null ? mask : redact(v, depth + 1)]));
    }
    // Drivers may return JSON as text. Only parse complete JSON containers, never arbitrary text.
    if (typeof value === 'string' && /^[\s]*[\[{]/.test(value)) {
      try { return JSON.stringify(redact(JSON.parse(value), depth + 1)); } catch { /* ordinary text */ }
    }
    return value;
  }
  return { isSecret, redact };
}
module.exports = { createDataSecurity, policy: defaults };
