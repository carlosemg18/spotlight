// Typed access to the JSON seed content. Content lives as JSON in src/content/
// (SPEC §4) so it can be expanded by appending entries — no code changes needed.

import vocabData from './vocab.json';
import type { VocabCategory, VocabWord } from './types';

export const VOCAB: VocabWord[] = vocabData as VocabWord[];

/** Display metadata for the category filter (label + icon). */
export const VOCAB_CATEGORIES: {
  id: VocabCategory;
  label: string;
  icon: string;
}[] = [
  { id: 'everyday', label: 'Everyday', icon: '💬' },
  { id: 'phrasal', label: 'Phrasal verbs', icon: '🔗' },
  { id: 'compound', label: 'Compound', icon: '🧩' },
  { id: 'common', label: 'Connectors', icon: '✨' },
  { id: 'data-science', label: 'Data science', icon: '📊' },
];

export function categoryLabel(id: VocabCategory): string {
  return VOCAB_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function vocabById(id: string): VocabWord | undefined {
  return VOCAB.find((w) => w.id === id);
}
