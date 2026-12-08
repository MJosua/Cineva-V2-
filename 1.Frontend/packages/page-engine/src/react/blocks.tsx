/** @purpose Supplies safe structural/content blocks and injected widget slots for the shared page renderer. */
import { safePageUrl } from '../layout/pageLayout.js';
import type { PageBlockDefinition, PageBlockProps } from './types.js';

const text = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value) : '';
const Container = ({ children }: PageBlockProps) => <>{children}</>;
const Text = ({ props }: PageBlockProps) => <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{text(props.text)}</p>;
const Heading = ({ props }: PageBlockProps) => {
  const level = Number(props.level || 2);
  const Tag = (`h${level >= 1 && level <= 6 && Number.isInteger(level) ? level : 2}`) as 'h1';
  return <Tag style={{ margin: 0 }}>{text(props.text)}</Tag>;
};
const Image = ({ props }: PageBlockProps) => {
  const src = safePageUrl(props.src, 'image');
  return src ? <img src={src} alt={text(props.alt)} loading="lazy" style={{ display: 'block', maxWidth: '100%', height: 'auto' }} /> : null;
};
const Button = ({ props, node, runtime, mode }: PageBlockProps) => {
  const href = safePageUrl(props.href);
  const label = text(props.label) || 'Continue';
  if (href) return <a href={href} onClick={mode === 'editor' ? e => e.preventDefault() : undefined}>{label}</a>;
  const key = typeof props.action_key === 'string' ? props.action_key : '';
  return <button type="button" disabled={mode === 'editor' || !key || !runtime.onAction}
    onClick={async () => {
      try { await runtime.onAction?.({ key, payload: props.payload, node }); }
      catch (error) { runtime.onError?.(error, node); }
    }}>{label}</button>;
};
const Widget = (args: PageBlockProps) => {
  const key = text(args.props.widget_key);
  const widgets = args.runtime.widgets;
  const Component = widgets && Object.prototype.hasOwnProperty.call(widgets, key) ? widgets[key] : undefined;
  return Component ? <Component {...args} /> : <div role="status">Widget unavailable: {key}</div>;
};
const FormSlot = ({ props }: PageBlockProps) => <div role="status">Form adapter required: {text(props.form_ref)}</div>;

export const builtinPageBlocks: readonly PageBlockDefinition[] = [
  ...['section', 'row', 'column', 'spacer'].map(type => ({ type, component: Container })),
  { type: 'text', component: Text }, { type: 'heading', component: Heading },
  { type: 'image', component: Image }, { type: 'button', component: Button },
  { type: 'widget', component: Widget }, { type: 'form', component: FormSlot },
];
