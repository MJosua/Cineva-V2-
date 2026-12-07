import type { ReusableColumn } from '@hots/table-engine';
import type { AdminApplicant } from '../cineva-kol/kolPilotModel';

export interface EavCellEntry {
  cstm_col: string;
  lbl_col: string;
  value: string;
}

/** Converts AdminApplicant.answers into EAV entries without renaming keys. */
export function applicantAnswerEntries(answers: AdminApplicant['answers']): EavCellEntry[] {
  if (!answers || answers.length === 0) return [];
  return answers.map((item) => ({
    cstm_col: item.key,
    lbl_col: item.label,
    value: item.value,
  }));
}

/** Projects EAV entries onto a flat table row keyed strictly by cstm_col. */
export function extractEavRowFields(entries: readonly EavCellEntry[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of entries) {
    if (!entry.cstm_col) continue;
    out[entry.cstm_col] = entry.value ?? '';
  }
  return out;
}

/** Builds ReusableColumn definitions from EAV entries while preserving cstm_col and lbl_col. */
export function eavColumnsFromEntries<T extends Record<string, unknown>>(
  entrySets: readonly (readonly EavCellEntry[])[],
  options?: { editable?: boolean },
): ReusableColumn<T>[] {
  const seen = new Map<string, string>();
  for (const entries of entrySets) {
    for (const entry of entries) {
      if (entry.cstm_col && !seen.has(entry.cstm_col)) {
        seen.set(entry.cstm_col, entry.lbl_col || entry.cstm_col);
      }
    }
  }
  return Array.from(seen.entries()).map(([cstmCol, lblCol]) => ({
    key: cstmCol,
    label: lblCol,
    mode: options?.editable ? 'editable' : 'readonly',
    editType: 'text',
    onSaveField: cstmCol,
    sortable: true,
    filterable: true,
    hideable: true,
  }));
}

/** Serializes flat row fields back into EAV tuples without dropping custom attributes. */
export function toEavPayload(
  row: Record<string, unknown>,
  originalEntries: readonly EavCellEntry[],
): EavCellEntry[] {
  return originalEntries.map((entry) => ({
    cstm_col: entry.cstm_col,
    lbl_col: entry.lbl_col,
    value: row[entry.cstm_col] !== undefined ? String(row[entry.cstm_col] ?? '') : entry.value,
  }));
}
