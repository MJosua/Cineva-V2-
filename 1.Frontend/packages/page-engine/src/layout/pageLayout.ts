/** @purpose Resolves safe page grid/flex layout and visibility for a selected viewport. */
import { parseCustomCss } from '../style/parseCustomCss.js';
import { readDataPath, type PageLayout, type PageNode } from '../document.js';
import type { Viewport } from './responsiveLayout.js';

const keys = ['gap', 'padding', 'margin', 'width', 'maxWidth', 'minHeight', 'alignItems',
  'justifyContent', 'gridColumn', 'gridRow', 'order', 'backgroundColor', 'color', 'borderRadius', 'textAlign'] as const;

export function pageLayoutStyle(layout: PageLayout = {}): Record<string, string | number> {
  const result: Record<string, string | number> = { minWidth: 0, boxSizing: 'border-box' };
  const safe = parseCustomCss(layout);
  for (const key of keys) {
    const value = safe[key];
    // Layout JSON cannot load URLs, escaped CSS or executable values.
    if (value !== undefined && !(typeof value === 'number' && !Number.isFinite(value)) &&
      !/[\\;{}]|\/\*|url\s*\(|@import|expression\s*\(/i.test(String(value))) result[key] = value;
  }
  if (['block', 'grid', 'flex'].includes(layout.display || '')) result.display = layout.display!;
  if (layout.columns !== undefined) {
    const columns = Number(layout.columns);
    if (Number.isInteger(columns) && columns >= 1 && columns <= 12) {
      result.display = 'grid';
      result.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    }
  }
  if (layout.direction === 'row' || layout.direction === 'column') result.flexDirection = layout.direction;
  return result;
}

export function resolvePageLayout(node: PageNode, viewport: Viewport): PageLayout {
  const overrides = node.layoutByBreakpoint || {};
  return { ...node.layout, ...overrides.desktop,
    ...(viewport !== 'desktop' ? overrides.tablet : {}),
    ...(viewport === 'mobile' ? overrides.mobile : {}) };
}

/** Presentation visibility only. The host API must enforce authorization independently. */
export function isPageNodeVisible(node: PageNode, viewport: Viewport, data: unknown,
  permissions: readonly string[] = [], now = Date.now()): boolean {
  if (node.hiddenByBreakpoint?.[viewport]) return false;
  const v = node.visibility;
  if (!v) return true;
  if (v.permissions?.some(p => !permissions.includes(p))) return false;
  if (v.show_from && Date.parse(v.show_from) > now) return false;
  if (v.hide_from && Date.parse(v.hide_from) <= now) return false;
  if (v.data_path) {
    const value = readDataPath(data, v.data_path);
    return Object.prototype.hasOwnProperty.call(v, 'equals') ? value === v.equals : Boolean(value);
  }
  return true;
}

export function safePageUrl(value: unknown, kind: 'link' | 'image' = 'link'): string | undefined {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  if (!url || /[\u0000-\u0020\u007f\\]/.test(url) || url.startsWith('//')) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (kind === 'link' && /^(mailto:|tel:)/i.test(url)) return url;
  if (/^[a-z][a-z\d+.-]*:/i.test(url)) return undefined;
  return url;
}
