/** @purpose Defines and validates versioned JSON page trees without application or database dependencies. */
import type { Viewport } from './layout/responsiveLayout.js';

export interface PageLayout {
  display?: 'block' | 'grid' | 'flex';
  columns?: number;
  direction?: 'row' | 'column';
  gap?: string | number;
  padding?: string | number;
  margin?: string | number;
  width?: string | number;
  maxWidth?: string | number;
  minHeight?: string | number;
  alignItems?: string;
  justifyContent?: string;
  gridColumn?: string;
  gridRow?: string;
  order?: number;
  backgroundColor?: string;
  color?: string;
  borderRadius?: string | number;
  textAlign?: 'left' | 'center' | 'right';
}

/** 0.3.0 additive: `display` shows content, `input` stores an answer keyed by `id`, `container` holds children. Absent = legacy node (no meaning added). */
export type PageNodeKind = 'display' | 'input' | 'container';
export const PAGE_NODE_KINDS: readonly PageNodeKind[] = ['display', 'input', 'container'];

export interface PageNode {
  id?: string;
  /** 0.3.0: required for `input` nodes; the stable answer key. */
  kind?: PageNodeKind;
  /** 0.3.0: optional display alias for an input (never the storage key). */
  name?: string;
  /** 0.3.0: version of this type's props contract. */
  schemaVersion?: number;
  type: string;
  props?: Record<string, unknown>;
  /** Map a component prop to an own-property path in runtime.data. No expressions. */
  bindings?: Record<string, string>;
  layout?: PageLayout;
  layoutByBreakpoint?: Partial<Record<Viewport, PageLayout>>;
  hiddenByBreakpoint?: Partial<Record<Viewport, boolean>>;
  visibility?: { data_path?: string; equals?: unknown; permissions?: string[]; show_from?: string; hide_from?: string };
  children?: PageNode[];
}

export interface PageDocument {
  schema_version: 1;
  type: 'page';
  id?: string;
  layout?: PageLayout;
  children: PageNode[];
}

export const PAGE_LIMITS = { maxDepth: 32, maxNodes: 2000 } as const;
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);

/** Own-property reads only; never traverses prototypes or evaluates expressions. */
export function readDataPath(data: unknown, path: string): unknown {
  if (!path || path.length > 512) return undefined;
  let current = data;
  for (const part of path.split('.')) {
    if (forbidden.has(part) || !current || typeof current !== 'object' ||
      !Object.prototype.hasOwnProperty.call(current, part)) return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function resolveNodeProps(node: PageNode, data: unknown): Record<string, unknown> {
  const result = Object.assign(Object.create(null), node.props || {}) as Record<string, unknown>;
  for (const [key, path] of Object.entries(node.bindings || {})) {
    if (!forbidden.has(key)) result[key] = readDataPath(data, path);
  }
  return result;
}

/** Bounded validation also rejects cyclic in-memory input and unsupported schema versions. */
/** Minimal structural view of a registry, so the validator stays free of React imports. */
export interface PageBlockLookup {
  getBlock: (type: string) => { validateProps?: (props: Record<string, unknown>) => string[] } | undefined;
}

/** 0.3.0 additive: every `input` node in document order, for the host's submission contract. */
export function listInputNodes(input: unknown): Array<{ id: string; name?: string; type: string; path: readonly number[] }> {
  const out: Array<{ id: string; name?: string; type: string; path: readonly number[] }> = [];
  const seen = new WeakSet<object>();
  const walk = (nodes: unknown[], path: number[], depth: number) => {
    if (depth > PAGE_LIMITS.maxDepth) return;
    nodes.forEach((node, index) => {
      if (!isRecord(node) || seen.has(node)) return;
      seen.add(node);
      const here = [...path, index];
      if (node.kind === 'input' && typeof node.id === 'string' && node.id) {
        out.push({ id: node.id, name: typeof node.name === 'string' ? node.name : undefined, type: String(node.type), path: here });
      }
      if (Array.isArray(node.children)) walk(node.children, here, depth + 1);
    });
  };
  if (isRecord(input) && Array.isArray(input.children)) walk(input.children, [], 1);
  return out;
}

export function validatePageDocument(input: unknown, options?: { registry?: PageBlockLookup }): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!isRecord(input) || input.schema_version !== 1 || input.type !== 'page' || !Array.isArray(input.children)) {
    return { valid: false, issues: ['Expected a page with schema_version: 1 and a children array.'] };
  }
  const seen = new WeakSet<object>();
  const ids = new Set<string>();
  let count = 0;
  function walk(nodes: unknown[], depth: number) {
    if (depth > PAGE_LIMITS.maxDepth) { issues.push('Page nesting exceeds 32 levels.'); return; }
    for (const node of nodes) {
      if (++count > PAGE_LIMITS.maxNodes) { issues.push('Page exceeds 2000 nodes.'); return; }
      if (!isRecord(node) || typeof node.type !== 'string' || !/^[a-zA-Z][\w.-]{0,79}$/.test(node.type)) {
        issues.push('Each node needs a valid component type.'); continue;
      }
      if (seen.has(node)) { issues.push('A node is repeated or cyclic.'); continue; }
      seen.add(node);
      if (node.id !== undefined) {
        if (typeof node.id !== 'string' || !node.id || ids.has(node.id)) issues.push('Node IDs must be non-empty and unique.');
        else ids.add(node.id);
      }
      if (node.kind !== undefined && !PAGE_NODE_KINDS.includes(node.kind as PageNodeKind)) issues.push('Node kind must be display, input or container.');
      if (node.kind === 'input' && (typeof node.id !== 'string' || !node.id)) issues.push('Input nodes need a stable id.');
      if (node.name !== undefined && typeof node.name !== 'string') issues.push('Node name must be a string.');
      if (node.schemaVersion !== undefined && (!Number.isInteger(node.schemaVersion) || (node.schemaVersion as number) < 1)) issues.push('Node schemaVersion must be a positive integer.');
      if (options?.registry) {
        const definition = options.registry.getBlock(node.type);
        if (!definition) issues.push(`Unknown block type: ${node.type}.`);
        else if (definition.validateProps && isRecord(node.props)) {
          for (const problem of definition.validateProps(node.props)) issues.push(`${node.type}: ${problem}`);
        }
      }
      for (const key of ['props', 'bindings', 'layout', 'layoutByBreakpoint', 'hiddenByBreakpoint', 'visibility']) {
        if (node[key] !== undefined && !isRecord(node[key])) issues.push(`${node.type}.${key} must be an object.`);
      }
      if (isRecord(node.bindings) && Object.values(node.bindings).some(p => typeof p !== 'string')) issues.push('Binding paths must be strings.');
      if (isRecord(node.layoutByBreakpoint) && Object.values(node.layoutByBreakpoint).some(v => !isRecord(v))) issues.push('Viewport layouts must be objects.');
      if (isRecord(node.hiddenByBreakpoint) && Object.values(node.hiddenByBreakpoint).some(v => typeof v !== 'boolean')) issues.push('Viewport visibility must be boolean.');
      if (isRecord(node.visibility)) {
        const v = node.visibility;
        if (v.data_path !== undefined && typeof v.data_path !== 'string') issues.push('Visibility data_path must be a string.');
        if (v.permissions !== undefined && (!Array.isArray(v.permissions) || v.permissions.some(p => typeof p !== 'string'))) issues.push('Visibility permissions must be strings.');
        for (const key of ['show_from', 'hide_from']) {
          if (v[key] !== undefined && (typeof v[key] !== 'string' || !Number.isFinite(Date.parse(v[key] as string)))) issues.push('Visibility dates must be valid date strings.');
        }
      }
      if (node.children !== undefined) {
        if (Array.isArray(node.children)) walk(node.children, depth + 1);
        else issues.push('Node children must be an array.');
      }
      if (issues.length >= 20 || count > PAGE_LIMITS.maxNodes) return;
    }
  }
  if (input.layout !== undefined && !isRecord(input.layout)) issues.push('Page layout must be an object.');
  walk(input.children, 1);
  return { valid: issues.length === 0, issues: issues.slice(0, 20) };
}
