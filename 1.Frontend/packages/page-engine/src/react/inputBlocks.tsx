/** @purpose Supplies input blocks (text-input, textarea) whose answers are keyed by stable node id, for host-owned submission. */
import type { PageBlockDefinition, PageBlockProps } from './types.js';

const label = (props: Record<string, unknown>) => typeof props.label === 'string' ? props.label : '';
const placeholder = (props: Record<string, unknown>) => typeof props.placeholder === 'string' ? props.placeholder : undefined;

function valueOf(args: PageBlockProps): string {
  const raw = args.node.id ? args.runtime.values?.[args.node.id] : undefined;
  return typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '';
}

function InputControl({ args, multiline }: { args: PageBlockProps; multiline: boolean }) {
  const id = args.node.id || '';
  const disabled = args.mode === 'editor' || !id;
  const common = {
    id: `pe-${id}`,
    'aria-required': args.props.required === true ? true : undefined,
    disabled,
    value: valueOf(args),
    placeholder: placeholder(args.props),
    style: { width: '100%', boxSizing: 'border-box' as const, padding: '8px 10px' },
    onChange: (event: { target: { value: string } }) => args.runtime.onInputChange?.(id, event.target.value),
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label htmlFor={`pe-${id}`}>{label(args.props)}{args.props.required === true ? ' *' : ''}</label>
      {multiline ? <textarea rows={4} {...common} /> : <input type="text" {...common} />}
    </div>
  );
}

const validateInputProps = (props: Record<string, unknown>): string[] => {
  const issues: string[] = [];
  if (props.label !== undefined && typeof props.label !== 'string') issues.push('label must be a string.');
  if (props.placeholder !== undefined && typeof props.placeholder !== 'string') issues.push('placeholder must be a string.');
  if (props.required !== undefined && typeof props.required !== 'boolean') issues.push('required must be boolean.');
  return issues;
};

export const inputPageBlocks: readonly PageBlockDefinition[] = [
  { type: 'text-input', kind: 'input', schemaVersion: 1, validateProps: validateInputProps,
    component: (args: PageBlockProps) => <InputControl args={args} multiline={false} /> },
  { type: 'textarea', kind: 'input', schemaVersion: 1, validateProps: validateInputProps,
    component: (args: PageBlockProps) => <InputControl args={args} multiline /> },
];
