/** @purpose Resolve condition 1 and validate all container flavours and checkout-wide SKU MOQ without mutating orders. */
import { evaluateContainerLoad } from '../cbm/evaluateContainerLoad.js';
import defaultRules from '../cbm/defaultContainerRules.js';

export const MAX_FLAVOUR_CONDITION = 1;
export function maxFlavourValue(value) {
  if (!/^[1-4]$/.test(String(value))) return 2;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 4 ? n : 2;
}
export function resolveMaxFlavour(conditions = []) {
  const rule = (conditions || []).find(c => Number(c?.id ?? c?.conditions) === 1
    && (c.active === undefined || Number(c.active) === 1));
  return maxFlavourValue(rule?.value);
}
export const filledFlavour = f => f && Number(f.sku) > 1;
const yes = v => v === true || v === 1 || v === '1' || v === 'true';

/** A supplied snapshot wins; legacy rows fall back to sku1..3. Never truncate saved rows to a new limit. */
export function readFlavours(row = {}) {
  let saved = row.flavours_json;
  if (typeof saved === 'string') saved = JSON.parse(saved);
  if (Array.isArray(saved)) return saved.map(f => ({ ...f }));
  if (Array.isArray(row.Flavour)) return row.Flavour.map(f => ({ ...f }));
  return [1, 2, 3].filter(i => Number(row[`sku${i}`]) > 1).map(i => ({
    sku: String(row[`sku${i}`]), qty: Number(row[`qty${i}`]) || 0,
    product_name: row[`product_name_${i}`], product_sku: row[`prod_sku_${i}`] ?? row[`prod_sku${i}`]
  }));
}

/** Pair-only exceptions must not silently fall back when a third/fourth SKU is present. */
export function flavourRuleConflict(lines, conditions = [], companyId, catalog = {}) {
  const active = lines.filter(filledFlavour);
  if (active.length <= 2) return null;
  const loads = active.map(f => Number(catalog[String(f.sku)]?.cont40hc));
  const ratioMix = conditions.some(c => Number(c.id) === 25) && new Set(loads).size > 1;
  const matchingPair = conditions.some(c => {
    if (Number(c.id) !== 23) return false;
    try {
      const config = typeof c.value === 'string' ? JSON.parse(c.value) : c.value;
      return config && loads.includes(Number(config.loadA)) && loads.includes(Number(config.loadB));
    } catch { return false; }
  });
  if (ratioMix || matchingPair) {
    return 'Mixing condition 23/25 currently supports at most 2 flavours per container.';
  }
  if (Number(companyId) === 195 && loads.includes(3840) && loads.includes(4182)) return 'Taiwan mixed-container rules currently support at most 2 flavours.';
  if (Number(companyId) === 116 && loads.some(n => n > 0 && n <= 3900) && loads.some(n => n >= 4100)) return 'Shanghai mixed-container rules currently support at most 2 flavours.';
  if (active.some(f => String(f.sku) === '3840') && active.some(f => String(f.sku) === '4182')) {
    return 'The special 3840/4182 MOQ pair currently supports at most 2 flavours.';
  }
  return null;
}

/** orders: serialized API shape [{detail:[{cont_size,cont_qty,bulk,custom,Flavour:[]}]}].
 * MOQ pools across ALL orders in this checkout. Size selects moq20 versus moq.
 * If the SKU occurs in multiple contexts, all applicable minimums must hold (max threshold).
 * Bulk quantities are already order totals in the existing wire format; expanded groups are counted once.
 */
export function validateFlavourCheckout({ orders = [], catalog = {}, conditions = [], companyId,
  maxFlavours = resolveMaxFlavour(conditions), pallet = false, draft = false, rules = defaultRules }) {
  conditions = conditions.filter(c => c && (c.active === undefined || Number(c.active) === 1));
  const errors = [], totals = {}, minimums = {}, where = {};
  orders.forEach((order, oi) => (order.detail || []).forEach((d, di) => {
    if (String(d.cont_size) === '8') return; // Existing truck path retains its separate rules.
    if (yes(d.bulk)) { // Bulk: only the checkout-wide MOQ applies (qty is already the order total); size selects moq20 vs moq.
      (d.Flavour || []).forEach((f, fi) => {
        if (!filledFlavour(f)) return;
        const sku = String(f.sku), product = catalog[sku];
        if (!product) return;
        totals[sku] = (totals[sku] || 0) + (Number(f.qty) || 0);
        minimums[sku] = Math.max(minimums[sku] || 0, Number(String(d.cont_size) === '1' ? product.moq20 : product.moq) || 0);
        (where[sku] = where[sku] || []).push({ order: oi + 1, container: di + 1, flavour: fi, bulk: true });
      });
      return;
    }
    const lines = (d.Flavour || []).filter(filledFlavour);
    const add = (code, message, extra = {}) => errors.push({ code, message, order: oi + 1, container: di + 1, ...extra });
    if (lines.length > maxFlavourValue(maxFlavours)) add('MAX_FLAVOUR', `Maximum ${maxFlavourValue(maxFlavours)} flavours per container.`);
    if (!draft && !lines.length) add('EMPTY_CONTAINER', 'Choose at least one flavour.');
    if (!draft && lines.length && (!filledFlavour(d.Flavour?.[0]) || !(Number(d.Flavour[0].qty) > 0))) {
      add('FIRST_FLAVOUR_REQUIRED', 'Flavour I needs a SKU and positive quantity to identify the container factory.');
    }
    const conflict = flavourRuleConflict(lines, conditions, companyId, catalog);
    if (conflict) add('FLAVOUR_RULE_CONFLICT', conflict);
    const seen = new Set(), factories = new Set();
    for (const f of lines) {
      const sku = String(f.sku), qty = Number(f.qty), product = catalog[sku];
      if (seen.has(sku)) add('DUPLICATE_SKU', `SKU ${sku} is selected more than once in this container.`, { sku });
      seen.add(sku);
      if (!product) { add('UNKNOWN_SKU', `SKU ${sku} is unavailable in the distributor catalogue.`, { sku }); continue; }
      if (product.tolling_id != null) factories.add(String(product.tolling_id));
      if (!Number.isSafeInteger(qty) || qty < 0 || (!draft && qty === 0)) {
        add('INVALID_QTY', `SKU ${sku} needs a positive whole-carton quantity.`, { sku }); continue;
      }
      const pair = lines.length === 2 && lines.some(x => String(x.sku) === '3840') && lines.some(x => String(x.sku) === '4182');
      const moq = pair ? 1920 : Number(String(d.cont_size) === '1' ? product.moq20 : product.moq) || 0;
      totals[sku] = (totals[sku] || 0) + qty;
      minimums[sku] = Math.max(minimums[sku] || 0, moq);
      (where[sku] = where[sku] || []).push({ order: oi + 1, container: di + 1, flavour: (d.Flavour || []).indexOf(f), bulk: false });
      if (pallet) {
        const unit = Number(product.qty_per_pallet);
        if (!(unit > 0) || qty % unit !== 0) add('PALLET_MULTIPLE', `SKU ${sku} must use whole pallets.`, { sku });
      }
    }
    if (factories.size > 1) add('MIXED_FACTORY', 'Flavours in one container must have the same factory.');
    if (!draft && pallet && !yes(d.custom) && lines.length) {
      const total = lines.reduce((sum, f) => sum + Number(f.qty) / Number(catalog[String(f.sku)]?.qty_per_pallet || 0), 0);
      const required = String(d.cont_size) === '1' ? 10 : 20;
      if (total !== required) add('PALLET_TOTAL', `Container requires exactly ${required} pallets (current ${total}).`);
    }
    if (!draft && !conflict && lines.length) {
      const capKey = String(d.cont_size) === '1' ? 'cont20' : String(d.cont_size) === '2' ? 'cont40' : 'cont40hc';
      const caps = lines.map(f => Number(catalog[String(f.sku)]?.[capKey]));
      const sameLoad = caps.length > 0 && caps.every(n => n > 0 && n === caps[0]);
      const pair23 = lines.length === 2 && conditions.some(c => {
        if (Number(c.id) !== 23) return false;
        try {
          const config = typeof c.value === 'string' ? JSON.parse(c.value) : c.value;
          const loads = lines.map(f => Number(catalog[String(f.sku)]?.cont40hc));
          return config && loads.includes(Number(config.loadA)) && loads.includes(Number(config.loadB));
        } catch { return false; }
      });
      if (!yes(d.custom) && lines.length === 2 && !pair23 && conditions.some(c => Number(c.id) === 25)) {
        const usedRatio = lines.reduce((sum, f, i) => sum + Number(f.qty) / caps[i], 0);
        if (!Number.isFinite(usedRatio) || usedRatio > 1 + 1e-9) add('RATIO_EXCEEDED', 'Condition 25: combined container-load ratio exceeds 100%.');
      }
      const load = evaluateContainerLoad({ flavours: lines, containerSize: d.cont_size,
        custom: yes(d.custom), catalog, companyId, rules, specialConditions: conditions });
      if (load.skipped && !yes(d.custom)) {
        if (sameLoad) {
          if (lines.reduce((s, f) => s + Number(f.qty), 0) > caps[0]) add('qty_cap_exceeded', 'Combined quantity exceeds container capacity.');
        } else add('CAPACITY_UNKNOWN', 'Container capacity or carton dimensions are missing.');
      }
      for (const m of load.messages.filter(m => m.level === 'error')) add(m.code, `Container load is invalid (${m.code}).`, m);
    }
  }));
  if (!draft) Object.entries(totals).forEach(([sku, total]) => {
    if (total < minimums[sku]) {
      const lines = where[sku] || [], last = lines[lines.length - 1] || {};
      const at = [...new Set(lines.map(l => `Order ${l.order}${l.bulk ? ' (bulk)' : `, Container ${l.container}`}`))].join('; ');
      errors.push({ code: 'BELOW_MOQ', sku, used: total, limit: minimums[sku], short: minimums[sku] - total,
        order: last.order, container: last.container, lines,
        message: `SKU ${sku}: checkout total ${total} is below MOQ ${minimums[sku]} (short ${minimums[sku] - total})${at ? ` - ${at}` : ''}.` });
    }
  });
  return { errors, totals, minimums };
}
