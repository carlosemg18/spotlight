// Single source of truth for the app's top-level sections (SPEC §3).

export type ViewId =
  | 'speak'
  | 'shadow'
  | 'vocab'
  | 'interview'
  | 'progress'
  | 'settings';

export interface NavItem {
  id: ViewId;
  label: string;
  icon: string; // emoji — decorative; always paired with the text label
  /** One-line description of the section's job. */
  blurb: string;
}

/** The five sections in the large-target bottom navigation bar. */
export const NAV_ITEMS: NavItem[] = [
  {
    id: 'speak',
    label: 'Speak',
    icon: '🎤',
    blurb: 'Daily speaking reps in four modes, each with a model answer to learn from.',
  },
  {
    id: 'shadow',
    label: 'Shadow',
    icon: '🔁',
    blurb: 'TED-style shadowing: hear a line, repeat it, match the rhythm.',
  },
  {
    id: 'vocab',
    label: 'Vocab',
    icon: '📚',
    blurb: 'Browse word lists and run a daily spaced-repetition practice session.',
  },
  {
    id: 'interview',
    label: 'Interview',
    icon: '💼',
    blurb: 'A question bank for your target roles — practice answering out loud.',
  },
  {
    id: 'progress',
    label: 'Progress',
    icon: '📊',
    blurb: 'Streaks, mastery, and your saved weekly two-minute recordings.',
  },
];

export const SETTINGS_ITEM: NavItem = {
  id: 'settings',
  label: 'Settings',
  icon: '⚙️',
  blurb: 'Text size, contrast, speech voice and rate, and optional AI.',
};

export function navItem(id: ViewId): NavItem {
  return NAV_ITEMS.find((n) => n.id === id) ?? SETTINGS_ITEM;
}
