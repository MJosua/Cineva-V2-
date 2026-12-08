/** @purpose Renders validated JSON page trees through shared blocks in runtime and selectable editor preview modes. */
import { Component, useEffect, useState, type ReactNode, type CSSProperties } from 'react';
import { validatePageDocument, resolveNodeProps, type PageDocument, type PageNode } from '../document.js';
import { isPageNodeVisible, pageLayoutStyle, resolvePageLayout } from '../layout/pageLayout.js';
import { getViewportFromWidth, type Viewport } from '../layout/responsiveLayout.js';
import { createPageRegistry } from './registry.js';
import type { PageRegistry, PageRuntime, PageSelection } from './types.js';

const defaultRegistry = createPageRegistry();
const emptyRuntime: PageRuntime = {};
interface BoundaryProps { children: ReactNode; node: PageNode; runtime: PageRuntime; reset: unknown }
class BlockBoundary extends Component<BoundaryProps, { failed: boolean; reset: unknown }> {
  state = { failed: false, reset: this.props.reset };
  static getDerivedStateFromError() { return { failed: true }; }
  static getDerivedStateFromProps(props: BoundaryProps, state: { reset: unknown }) {
    return props.reset !== state.reset ? { failed: false, reset: props.reset } : null;
  }
  componentDidCatch(error: unknown) { this.props.runtime.onError?.(error, this.props.node); }
  render() { return this.state.failed ? <div role="alert">Component unavailable: {this.props.node.type}</div> : this.props.children; }
}

export interface PageRendererProps {
  document: PageDocument;
  registry?: PageRegistry;
  runtime?: PageRuntime;
  /** Omit to follow the browser width. Pass a viewport for deterministic editor/SSR output. */
  viewport?: Viewport;
  mode?: 'runtime' | 'editor';
  selectedId?: string;
  onSelect?: (selection: PageSelection) => void;
  renderUnknown?: (node: PageNode) => ReactNode;
}

export function PageRenderer({ document, registry = defaultRegistry, runtime = emptyRuntime,
  viewport: explicitViewport, mode = 'runtime', selectedId, onSelect, renderUnknown }: PageRendererProps) {
  // Stable desktop first render also supports hydration. Resize tracking starts after mount.
  const [automaticViewport, setAutomaticViewport] = useState<Viewport>('desktop');
  useEffect(() => {
    if (explicitViewport || typeof window === 'undefined') return;
    const update = () => setAutomaticViewport(getViewportFromWidth(window.innerWidth));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [explicitViewport]);
  const viewport = explicitViewport || automaticViewport;
  const validation = validatePageDocument(document);
  if (!validation.valid) return <div role="alert" data-page-invalid="true">Invalid page: {validation.issues.join(' ')}</div>;

  const renderNode = (node: PageNode, path: number[]): ReactNode => {
    const id = node.id || `node-${path.join('-')}`;
    const visible = isPageNodeVisible(node, viewport, runtime.data, runtime.permissions, runtime.now);
    if (!visible && mode === 'runtime') return null;
    const definition = registry.getBlock(node.type);
    const Component = definition?.component;
    const defaults = node.type === 'row' ? { display: 'flex' as const, direction: 'row' as const } :
      node.type === 'column' ? { display: 'flex' as const, direction: 'column' as const } : {};
    const style: CSSProperties = { ...pageLayoutStyle({ ...defaults, ...resolvePageLayout(node, viewport) }) };
    if (mode === 'editor') {
      style.outline = selectedId === id ? '2px solid #2563eb' : undefined;
      style.outlineOffset = -2;
      if (!visible) style.opacity = 0.35;
    }
    return <div key={id} data-page-node={id} data-page-type={node.type} data-page-hidden={!visible || undefined}
      style={style} onClick={mode === 'editor' ? event => { event.preventDefault(); event.stopPropagation(); onSelect?.({ node, path }); } : undefined}
      onFocus={mode === 'editor' ? event => { event.stopPropagation(); onSelect?.({ node, path }); } : undefined}
      onKeyDown={mode === 'editor' ? event => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault(); event.stopPropagation(); onSelect?.({ node, path });
        }
      } : undefined} tabIndex={mode === 'editor' ? 0 : undefined}>
      <BlockBoundary node={node} runtime={runtime} reset={node}>
        {Component ? <Component node={node} props={resolveNodeProps(node, runtime.data)} runtime={runtime} viewport={viewport} mode={mode}>
          {node.children?.map((child, index) => renderNode(child, [...path, index]))}
        </Component> : renderUnknown ? renderUnknown(node) : <div role="status">Unknown component: {node.type}</div>}
      </BlockBoundary>
    </div>;
  };
  return <div data-page-engine="1" data-page-mode={mode} data-page-viewport={viewport} style={pageLayoutStyle(document.layout)}>
    {document.children.map((node, index) => renderNode(node, [index]))}
  </div>;
}
