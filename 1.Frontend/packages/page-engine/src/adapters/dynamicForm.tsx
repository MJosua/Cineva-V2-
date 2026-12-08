/** @purpose Embeds the existing dynamic-form engine using trusted host-supplied definitions and callbacks. */
import { DynamicForm, type DynamicFormProps } from '@hots/dynamic-form';
import type { PageBlockDefinition, PageBlockProps } from '../react/types.js';

/** The host loads schemas and supplies submission/upload/API behavior; JSON only selects a reference. */
export function createDynamicFormBlock(forms: Readonly<Record<string, DynamicFormProps>>): PageBlockDefinition {
  function FormBlock({ props, mode }: PageBlockProps) {
    const ref = typeof props.form_ref === 'string' ? props.form_ref : '';
    const definition = Object.prototype.hasOwnProperty.call(forms, ref) ? forms[ref] : undefined;
    if (!definition) return <div role="status">Form unavailable: {ref}</div>;
    return <DynamicForm {...definition} readOnly={mode === 'editor' || definition.readOnly}
      onSubmit={mode === 'editor' ? () => undefined : definition.onSubmit} />;
  }
  return { type: 'form', label: 'Dynamic form', component: FormBlock };
}
