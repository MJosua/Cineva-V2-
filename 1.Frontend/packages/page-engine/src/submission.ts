/** @purpose Builds a host submission from input nodes keyed by stable id, checking required answers without any I/O. */
import { listInputNodes, type PageDocument } from './document.js';

export interface SubmissionResult { answers: Record<string, unknown>; issues: string[] }

/** Answers are keyed by node id only. Renaming `name` or moving a node never changes the key. Unknown keys are dropped. */
export function buildSubmission(document: unknown, values: Readonly<Record<string, unknown>>): SubmissionResult {
  const answers: Record<string, unknown> = {};
  const issues: string[] = [];
  const doc = document as PageDocument;
  const nodes = listInputNodes(document);
  const requiredById = new Map<string, boolean>();
  // Re-read props for required flags; listInputNodes only reports location.
  const walk = (list: unknown[] | undefined) => {
    for (const node of list || []) {
      if (!node || typeof node !== 'object') continue;
      const n = node as { id?: string; kind?: string; props?: Record<string, unknown>; children?: unknown[] };
      if (n.kind === 'input' && n.id) requiredById.set(n.id, n.props?.required === true);
      walk(n.children);
    }
  };
  walk(doc?.children);
  for (const input of nodes) {
    const raw = values[input.id];
    const empty = raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
    if (requiredById.get(input.id) && empty) issues.push(`Answer required: ${input.name || input.id}.`);
    if (!empty) answers[input.id] = raw;
  }
  return { answers, issues };
}
