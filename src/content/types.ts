// Domain data models (SPEC §12). Content ships as JSON in src/content/ and is
// validated against these types. Runtime state (progress, recordings, settings)
// lives in IndexedDB via Dexie (see src/lib/db.ts).

export type VocabCategory =
  | 'everyday'
  | 'phrasal'
  | 'compound'
  | 'common'
  | 'data-science';

export interface VocabWord {
  id: string;
  term: string;
  category: VocabCategory[];
  partOfSpeech: string; // "verb", "noun", "phrasal verb", ...
  definition: string; // plain-language
  examples: string[]; // >= 2 sentences
  usageNote?: string;
  difficulty?: 1 | 2 | 3;
  // pronunciation handled at runtime via TTS (term + each example)
}

export interface VocabProgress {
  // one per word, in IndexedDB
  wordId: string;
  ease: number; // SM-2 ease factor (start 2.5)
  intervalDays: number; // current interval
  repetitions: number;
  dueDate: string; // ISO date
  lastGrade?: 0 | 1 | 2 | 3; // Again/Hard/Good/Easy
}

export type SpeakMode = 'impromptu' | 'pitch' | 'inspire' | 'vocab';

export interface SpeakingPrompt {
  id: string;
  mode: SpeakMode;
  prompt: string;
  modelAnswer?: string; // a strong, attainable example
  techniques?: string[]; // e.g. ["rule of three", "contrast", "vivid image"]
}

export interface ShadowLine {
  id: string;
  theme: string; // "Openers", "Storytelling", ...
  text: string;
}

export type InterviewCategory =
  | 'behavioral'
  | 'project-story'
  | 'sql'
  | 'python'
  | 'ml'
  | 'data-engineering'
  | 'system-design';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  roles: string[]; // ["Analytics Engineer", "ML Engineer", ...]
  question: string;
  evaluates: string; // what the interviewer is looking for
  tips?: string; // STAR outline / pointers
}

export interface Recording {
  // weekly 2-min talk, in IndexedDB
  id: string;
  date: string;
  topic: string;
  audioBlob: Blob;
  transcript?: string;
  score?: number;
}

/** Whole-UI text scale, driven by the A / A+ / A++ control (SPEC §2). */
export type TextScale = 1 | 1.25 | 1.5;

export interface Settings {
  textScale: TextScale;
  /** Extra-strong contrast mode beyond the already-AAA default palette. */
  highContrast: boolean;
  ttsVoiceURI?: string;
  ttsRate: number; // default 0.95
  aiEnabled: boolean;
}
