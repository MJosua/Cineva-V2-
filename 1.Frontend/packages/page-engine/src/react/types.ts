/** @purpose Defines injected runtime, component registry and editor contracts for JSON page rendering. */
import type { ComponentType, ReactNode } from 'react';
import type { PageNode, PageNodeKind } from '../document.js';
import type { Viewport } from '../layout/responsiveLayout.js';

export interface PageAction { key: string; payload?: unknown; node: PageNode }
export interface PageRuntime {
  data?: Record<string, unknown>;
  permissions?: readonly string[];
  now?: number;
  widgets?: Readonly<Record<string, ComponentType<PageBlockProps>>>;
  onAction?: (action: PageAction) => void | Promise<void>;
  /** 0.4.0 additive: answers keyed by input node id, owned by the host. */
  values?: Readonly<Record<string, unknown>>;
  onInputChange?: (id: string, value: unknown) => void;
  /** Host owns reporting through its SSE/telemetry adapter. No package console logging. */
  onError?: (error: unknown, node: PageNode) => void;
}
export interface PageBlockProps {
  node: PageNode;
  props: Record<string, unknown>;
  runtime: PageRuntime;
  viewport: Viewport;
  mode: 'runtime' | 'editor';
  children?: ReactNode;
}
export interface PageBlockDefinition {
  type: string;
  label?: string;
  component: ComponentType<PageBlockProps>;
  /** 0.3.0 additive: default kind for nodes of this type (a node may still set its own kind). */
  kind?: PageNodeKind;
  /** 0.3.0 additive: props contract version for this type. */
  schemaVersion?: number;
  /** 0.3.0 additive: returns problem strings for props; empty = valid. Runs only when validation is given the registry. */
  validateProps?: (props: Record<string, unknown>) => string[];
  /** 0.3.0 additive: JSON-driven inspector controls for editors (host renders them; the package does not). */
  inspectorConfig?: readonly { key: string; label: string; type: string; hint?: string }[];
}
export interface PageRegistry {
  registerBlock: (definition: PageBlockDefinition, options?: { replace?: boolean }) => PageRegistry;
  getBlock: (type: string) => PageBlockDefinition | undefined;
  listBlocks: () => PageBlockDefinition[];
}
export interface PageSelection { node: PageNode; path: readonly number[] }
