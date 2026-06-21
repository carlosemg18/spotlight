// Typed access to the JSON seed content. Content lives as JSON in src/content/
// (SPEC §4) so it can be expanded by appending entries — no code changes needed.

import vocabData from './vocab.json';
import promptsData from './prompts.json';
import type {
  SpeakingPrompt,
  SpeakMode,
  VocabCategory,
  VocabWord,
} from './types';

export const VOCAB: VocabWord[] = vocabData as VocabWord[];
export const PROMPTS: SpeakingPrompt[] = promptsData as SpeakingPrompt[];

/** Display metadata for the four Speak modes (SPEC §5). */
export const SPEAK_MODES: {
  id: SpeakMode;
  label: string;
  icon: string;
  blurb: string;
}[] = [
  { id: 'impromptu', label: 'Impromptu', icon: '⚡',
    blurb: 'A vivid prompt to answer on the spot — about 60 seconds.' },
  { id: 'pitch', label: 'Pitch an idea', icon: '🎯',
    blurb: 'Explain or persuade a specific audience — about 60 seconds.' },
  { id: 'inspire', label: 'Inspire', icon: '✨',
    blurb: 'Build a short uplifting message around a theme.' },
  { id: 'vocab', label: 'Vocab upgrade', icon: '💎',
    blurb: 'Restate a plain sentence in richer English, out loud.' },
];

export function promptsForMode(mode: SpeakMode): SpeakingPrompt[] {
  return PROMPTS.filter((p) => p.mode === mode);
}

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
