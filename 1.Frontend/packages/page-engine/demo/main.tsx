/** @purpose Demonstrates a shared JSON renderer with visual selection, responsive editing and a real injected form. */
import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PageRenderer, createPageRegistry, type PageSelection, type PageBlockProps } from '@hots/page-engine/react';
import { createDynamicFormBlock } from '@hots/page-engine/adapters/dynamic-form';
import type { PageDocument, PageNode, Viewport } from '@hots/page-engine';
import initialDocument from './document.json';
import '@hots/dynamic-form/styles.css';
import './style.css';

function Summary({ runtime }: PageBlockProps) {
  const person = String(runtime.data?.name || 'Your name');
  return <article className="summary"><span className="badge">LIVE WIDGET</span><h2>A place for {person}.</h2>
    <p>Data comes from the form. Layout comes from the page engine.</p><div className="summary-line"><span>Session</span><strong>Platform workshop</strong></div>
    <div className="summary-line"><span>Format</span><strong>Interactive</strong></div></article>;
}
function patchNode(document: PageDocument, path: readonly number[], patch: Partial<PageNode>): PageDocument {
  const update = (nodes: PageNode[], depth: number): PageNode[] => nodes.map((node, index) => index !== path[depth] ? node :
    depth === path.length - 1 ? { ...node, ...patch } : { ...node, children: update(node.children || [], depth + 1) });
  return { ...document, children: update(document.children, 0) };
}
function App() {
  const [document, setDocument] = useState(initialDocument as PageDocument);
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [mode, setMode] = useState<'editor' | 'runtime'>('editor');
  const [selection, setSelection] = useState<PageSelection>();
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const registry = useMemo(() => createPageRegistry().registerBlock(createDynamicFormBlock({ registration: {
    schema: { title: 'Registration', layout: { columns: 1, hideStepProgress: true, hideSectionProgressLabel: true }, sections: [{ title: '', hideHeading: true, fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, placeholder: 'e.g. Alex' },
      { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'alex@example.com' },
    ] }] },
    submitLabel: 'Reserve my place',
    className: 'demo-embedded-form',
    onChange: values => setName(String(values.name || '')),
    onSubmit: values => setNotice(`Reservation preview for ${values.name}. Demo only; no data was saved.`),
  } }), { replace: true }), []);
  const selected = selection?.path.reduce<PageNode | undefined>((node, index, depth) =>
    depth === 0 ? document.children[index] : node?.children?.[index], undefined);
  const edit = (patch: Partial<PageNode>) => selection && setDocument(current => patchNode(current, selection.path, patch));
  const move = (delta: number) => {
    if (!selection) return;
    const path = [...selection.path];
    const index = path.pop()!;
    const parent = path.reduce<PageNode | undefined>((node, i, depth) => depth === 0 ? document.children[i] : node?.children?.[i], undefined);
    const siblings = [...(parent ? parent.children || [] : document.children)];
    if (index + delta < 0 || index + delta >= siblings.length) return;
    [siblings[index], siblings[index + delta]] = [siblings[index + delta], siblings[index]];
    setDocument(path.length ? patchNode(document, path, { children: siblings }) : { ...document, children: siblings });
    setSelection({ node: selected!, path: [...path, index + delta] });
  };
  return <div className="studio"><header className="toolbar"><div className="brand"><span className="logo">H</span><div><strong>Page studio</strong><small>Shared renderer · local demo</small></div></div>
    <div className="segmented" aria-label="Viewport">{(['desktop', 'tablet', 'mobile'] as const).map(v => <button key={v} aria-pressed={viewport === v} onClick={() => setViewport(v)}>{v}</button>)}</div>
    <button className="primary" onClick={() => { setMode(mode === 'editor' ? 'runtime' : 'editor'); setNotice(''); }}>{mode === 'editor' ? 'Try runtime' : 'Back to editor'}</button></header>
    <div className="workspace"><aside className="inspector"><span className="badge">COMPOSITION</span><h2>One page. Many engines.</h2><p>Select an element on the canvas to edit its properties.</p>
      <div className="state"><span>Renderer</span><strong>{mode}</strong></div><div className="state"><span>Viewport</span><strong>{viewport}</strong></div>
      {selected ? <div className="controls"><h3>{selected.id || selected.type}</h3><small>{selected.type}</small>
        {typeof selected.props?.text === 'string' && <label>Text<textarea value={selected.props.text} onChange={e => edit({ props: { ...selected.props, text: e.target.value } })} /></label>}
        <label>Columns<select value={(selected.layoutByBreakpoint?.[viewport]?.columns ?? selected.layout?.columns ?? '') as string | number} onChange={e => {
          const columns = Number(e.target.value);
          edit(viewport === 'desktop' ? { layout: { ...selected.layout, columns } } : { layoutByBreakpoint: { ...selected.layoutByBreakpoint, [viewport]: { ...selected.layoutByBreakpoint?.[viewport], columns } } });
        }}><option value="" disabled>Keep layout</option>{[1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={!!selected.hiddenByBreakpoint?.[viewport]} onChange={e => edit({ hiddenByBreakpoint: { ...selected.hiddenByBreakpoint, [viewport]: e.target.checked } })} /> Hide on {viewport}</label>
        <div className="reorder"><button onClick={() => move(-1)}>Move up</button><button onClick={() => move(1)}>Move down</button></div>
      </div> : <div className="empty">Select a block to get started</div>}
      <details><summary>Advanced · JSON definition</summary><pre>{JSON.stringify(document, null, 2)}</pre></details>
    </aside><main className="canvas-area"><div className="canvas-label"><span>{mode === 'editor' ? 'VISUAL PREVIEW' : 'RUNTIME PREVIEW'}</span><span>Schema v1 · {viewport}</span></div>
      <div className="canvas" style={{ width: viewport === 'mobile' ? 390 : viewport === 'tablet' ? 820 : '100%' }}>
        <PageRenderer document={document} registry={registry} viewport={viewport} mode={mode} selectedId={selected?.id} onSelect={setSelection}
          runtime={{ data: { name, campaign: { message: 'One JSON document. The same renderer in the editor and in runtime.' } }, widgets: { summary: Summary },
            onAction: () => setNotice('The host receives a named action. The renderer does not execute JSON as code.'),
            onError: () => setNotice('A component reported an error.') }} />
      </div>{notice && <div className="notice" role="status">{notice}</div>}
    </main></div><footer className="studio-footer">PAGE ENGINE 0.2 <span>Form engine + widget registry + responsive layout</span></footer></div>;
}
createRoot(window.document.getElementById('root')!).render(<App />);
