# Spotlight — Speaking & Confidence Trainer

> A personal, mobile-first PWA that helps an advanced non-native English speaker
> become a confident, inspirational speaker — through daily speaking reps,
> spaced-repetition vocabulary, shadowing, and interview prep.

This file is the master brief for the project. Drop it in the repo root and let Claude Code
read it before building. Build **incrementally**, module by module, in the order given in
[§12 Roadmap](#12-build-roadmap).

---

## 1. Who this is for (and why it matters)

The single user is an advanced (B2–C1), **not beginner**, English speaker:

- A data scientist / data engineer who already works, presents, and earned a U.S. master's in English.
- Native Spanish speaker (Colombian). The real gaps are **automaticity** (speaking without mentally translating), **delivery**, and **confidence under pressure** — *not* grammar or knowledge.
- **Actively job hunting** for Analytics Engineer / Senior Data Engineer / ML Engineer roles.
- Wants to become an **inspirational speaker** and to express ideas without hesitation.

Design implication: favor **speaking volume and confidence** over study. Every feature should
end in the user *talking out loud* or *hearing correct speech*, not reading silently.

---

## 2. Non-negotiable accessibility requirements

**The user has low vision. These are hard requirements, verified on every screen — not optional settings.**

- **Dark mode is the default and only required theme.** Near-black background (`#0E0E12`), never pure black (`#000`) on pure white.
- **High contrast everywhere.** Target **WCAG AAA (≥ 7:1)** for all body text and ≥ 4.5:1 for large text and UI. No gray-on-gray, no low-opacity placeholder text below 4.5:1.
- **Large type by default.** Base font size **20px**, with an in-app text-size control (`A` / `A+` / `A++`) that scales the whole UI via `rem` (1.0× / 1.25× / 1.5×). Respect OS-level text scaling too.
- **Use a low-vision-optimized font.** Body/UI in **Atkinson Hyperlegible** (designed by the Braille Institute for low-vision readability). It is the legibility backbone; do not swap it for a decorative face on content screens.
- **Big tap targets.** Minimum **56×56px** interactive areas, generous spacing, no tiny icons-only buttons (always pair icon + text label).
- **Visible keyboard focus.** 3px solid gold focus ring with 2px offset on every focusable element.
- **Respect `prefers-reduced-motion`** (disable non-essential animation) and `prefers-contrast`.
- **Screen-reader friendly.** Semantic HTML, ARIA labels on all controls, live regions for dynamic feedback. Low-vision users often pair magnification with a screen reader.
- **Audio reinforcement.** Anything worth reading should be playable as speech (TTS) so the user can rely on hearing, not only seeing.

When in doubt, choose the bigger, higher-contrast, more legible option. Accessibility outranks aesthetics.

---

## 3. The product at a glance

Five sections, reached from a **large-target bottom navigation bar** (icon **and** text label):

| Section | Icon | Job |
|---|---|---|
| **Speak** | 🎤 | Daily speaking reps in 4 modes, each with a model answer to learn from |
| **Shadow** | 🔁 | TED-style shadowing player: hear a line, repeat it, match the rhythm |
| **Vocab** | 📚 | Browse word lists + a daily spaced-repetition practice session |
| **Interview** | 💼 | Question bank for target roles → practice answering out loud |
| **Progress** | 📊 | Streaks, mastery, and saved weekly 2-minute recordings |

Settings (text size, contrast, TTS voice/rate, optional AI key) live behind a gear in the header.

---

## 4. Tech stack & architecture

Chosen for: mobile/PWA, offline-first, easy for Claude Code to extend, and works with on-device speech.

- **React 18 + Vite + TypeScript** — fast, maintainable, great Claude Code support.
- **Tailwind CSS** with a custom accessible token config (see [§10](#10-design-system)).
- **PWA** via `vite-plugin-pwa` — installable to the phone home screen, offline-capable, with a web app manifest and service worker.
- **Dexie (IndexedDB)** for all local data: vocab progress, sessions, settings, and recorded audio blobs. Everything stays on-device.
- **Web Speech API**:
  - `SpeechSynthesis` for **text-to-speech** (words, examples, prompts, shadowing lines).
  - `SpeechRecognition` for live transcription of spoken answers (Chrome/Android best; degrade gracefully to typing where unavailable).
- **MediaRecorder API** for the weekly 2-minute talk (actual replayable audio, stored as a blob).
- **Content as JSON** in `src/content/` (vocab, prompts, model answers, interview questions, shadowing lines). This is why the app works offline and is trivial to expand — adding words means appending to a JSON file.
- **Optional AI** (coaching feedback, dynamic prompts) via a small serverless function so the API key stays server-side (see [§11](#11-optional-ai-features)). The app must be **fully usable without AI configured.**

Suggested structure:

```
src/
  app/                 # routing, layout, bottom nav, providers
  components/          # shared UI (Button, Card, TTSButton, Recorder, ...)
  features/
    speak/             # 4 modes + model answers
    shadow/            # shadowing player
    vocab/             # browse + daily practice (spaced repetition)
    interview/         # question bank + practice
    progress/          # streaks, mastery, recordings
    settings/          # accessibility + AI config
  content/             # *.json seed content (expandable)
  lib/
    tts.ts             # speech synthesis wrapper
    speech.ts          # speech recognition wrapper
    srs.ts             # SM-2 spaced repetition
    db.ts              # Dexie schema
    ai.ts              # optional Anthropic API client (calls serverless)
  styles/              # tailwind + tokens
api/                   # serverless function(s) for optional AI
public/                # manifest, icons, service worker assets
```

---

## 5. Feature: Speak (4 modes + model answers)

**Goal:** one short speaking rep a day, with something to imitate.

**Modes** (each shapes the prompt and the model answer):
1. **Impromptu** — a vivid, slightly surprising prompt; ~60s answer.
2. **Pitch an idea** — explain/persuade a specific audience; ~60s.
3. **Inspire** — build a 60s uplifting mini-speech around a theme.
4. **Vocab upgrade** — restate a plain sentence in richer English, out loud.

**Approach:**
- Show a prompt → user speaks (mic, live transcript) or types → optional AI coaching (strengths, fluency, clarity, filler words, "say-it-richer" upgrades, one delivery tip, confidence note, score).
- **Each prompt has a "Show model answer" reveal.** The model answer is written at a strong-but-attainable level and is **annotated with the technique used** (e.g., *rule of three*, *contrast*, *vivid image*, *deliberate pause*). This is the user's guide for *how a confident speaker would handle it.*
- Seed prompts ship with hand-written model answers; dynamic prompts get an AI-generated model answer when AI is configured.
- Always offer **"Read aloud"** (TTS) for both prompt and model answer.

**Data:** see `SpeakingPrompt` in [§9](#9-data-models). Seed set in [§8](#8-seed-content).

---

## 6. Feature: Weekly 2-minute talk & review

**Goal:** the "performance rep" — record a real 2-minute talk weekly and watch yourself improve over time.

**Approach:**
- A weekly card surfaces a rotating topic (or the user picks one / reuses an interview question).
- **A 2:00 countdown** with a large, high-contrast timer. Record real audio via **MediaRecorder**; run **SpeechRecognition** in parallel for a transcript.
- After recording: **playback** the audio + show the transcript. Offer:
  - A **self-review checklist** (Did your point land in the first sentence? Where did you hesitate? Count your filler words. Did you pause on purpose anywhere?).
  - **Optional AI review** of the transcript (same rubric as Speak, tuned for longer form).
- **Persist every weekly recording** (audio blob + transcript + date + optional score) in IndexedDB so the user can replay past weeks and hear progress. Surface the history under Progress.
- Gentle weekly reminder/streak ("Week 3 talk is ready").

---

## 7. Feature: Shadowing player (TED-style)

**Goal:** copy the rhythm, stress, and intonation of fluent speech — the fastest path to sounding natural and reducing the "translating from Spanish" lag.

**Approach:**
- A **library of short "speakable lines"** (one to three sentences each), grouped into sets by theme (e.g., *Openers*, *Storytelling*, *Persuasion*, *Calm authority*). Lines are **original or quote-style content written for the app** to avoid copyright issues. The user can also **paste their own text** to shadow (e.g., a sentence from a talk they admire).
- For each line: **play it via TTS with word-level karaoke highlighting** (highlight each word as it's spoken — reuse the synchronized-highlighting idea the user prototyped in ScrollBound), with an **adjustable playback rate** (0.5× / 0.75× / 1.0×). Slow practice → full speed.
- Flow per line: **Listen → Repeat (the user speaks along/after) → optional Record & compare → Next.**
- Keep it dead simple and big: one line on screen at a time, huge play button, clear speed control.

---

## 8. Feature: Vocabulary system

**Goal:** convert passive vocabulary into **active, spoken** vocabulary, with audio so the user always knows how to *say* a word.

**Categories** (each word tagged with one or more):
- `everyday` — common day-to-day words and expressions.
- `phrasal` — phrasal verbs (e.g., *follow up*, *run into*, *roll out*).
- `compound` — compound words (e.g., *breakthrough*, *trade-off*, *takeaway*).
- `common` — high-frequency connectors/fillers-with-purpose for natural speech.
- `data-science` — career vocabulary for data science / engineering / ML.

**Every entry includes:** the term, part of speech, a plain definition, **2 example sentences**, and (where useful) a short usage note. **TTS** is available on the term *and* each example via a speaker button, so the user can hear pronunciation on demand.

**Browse UX:** filter by category, search, mark favorites, "add to today's practice." Big cards, big speaker buttons.

**Approach to content:** ship a meaningful **seed set** (below) and a clear schema, then expand the JSON over time ("Claude, add 40 more phrasal verbs used in meetings"). Keep career vocab grounded in the user's real world: pipelines, Spark, recommendation systems, data quality, etc.

---

## 9. Feature: Daily vocab practice (spaced repetition + dynamic activities)

**Goal:** a quick, varied daily drill that actually moves words into long-term, *usable* memory.

**Approach:**
- **Spaced repetition (SM-2).** Each word carries an ease factor, interval, and next-review date (`VocabProgress` in [§9 data models]). A daily session mixes **new words + words due for review**. Implement SM-2 in `lib/srs.ts`.
- **Rotate activity types** each card so practice never feels repetitive ("dynamic activities"):
  1. **Flashcard** — term → reveal definition + examples (with TTS).
  2. **Definition match** — show a definition, pick the right word (4 options).
  3. **Reverse match** — show the word, pick the right definition.
  4. **Fill the blank** — an example sentence with the word removed; choose/type it.
  5. **Listen & identify** — hear the word (TTS), choose/type what it was.
  6. **Use it (speaking)** — speak a sentence using the word; optional AI checks correct usage.
- Grade each answer (Again / Hard / Good / Easy) → feed SM-2 → schedule next review.
- Track a **daily streak** and **mastery count**. Keep sessions short (e.g., 10–15 words) and big-text.

---

## 10. Feature: Interview prep

**Goal:** be ready for interviews **and** get speaking reps at the same time.

**Approach:**
- A **question bank** categorized by: `behavioral`, `project-story`, `sql`, `python`, `ml`, `data-engineering`, `system-design`. Tag each question with target roles (Analytics Engineer / Data Engineer / ML Engineer).
- Each question shows: the question, **what the interviewer is really evaluating**, and **tips / a STAR outline** (especially for behavioral). Optional model-answer outline.
- **"Practice out loud" hands the question straight into the recording engine** (same recorder + coaching as Speak / the weekly talk). So interview prep *is* speaking practice. "Explain your recommendation system to a non-technical exec in 90 seconds" trains the exact inspirational-clarity skill the user wants.
- Let the user mark questions as *Need work* / *Got it* and filter to weak spots.

---

## 11. Feature: Progress

- **Streaks** (speaking + vocab), total reps, words mastered.
- **Weekly recordings timeline** — replay any past 2-minute talk; see scores trend.
- Simple, high-contrast charts (keep them legible: large labels, strong colors, never rely on color alone — add text/markers).

---

## 12. Data models

```ts
// src/content/types.ts

export type VocabCategory = 'everyday' | 'phrasal' | 'compound' | 'common' | 'data-science';

export interface VocabWord {
  id: string;
  term: string;
  category: VocabCategory[];
  partOfSpeech: string;          // "verb", "noun", "phrasal verb", ...
  definition: string;            // plain-language
  examples: string[];            // >= 2 sentences
  usageNote?: string;
  difficulty?: 1 | 2 | 3;
  // pronunciation handled at runtime via TTS (term + each example)
}

export interface VocabProgress {        // one per word, in IndexedDB
  wordId: string;
  ease: number;            // SM-2 ease factor (start 2.5)
  intervalDays: number;    // current interval
  repetitions: number;
  dueDate: string;         // ISO date
  lastGrade?: 0 | 1 | 2 | 3; // Again/Hard/Good/Easy
}

export type SpeakMode = 'impromptu' | 'pitch' | 'inspire' | 'vocab';

export interface SpeakingPrompt {
  id: string;
  mode: SpeakMode;
  prompt: string;
  modelAnswer?: string;          // a strong, attainable example
  techniques?: string[];         // e.g. ["rule of three", "contrast", "vivid image"]
}

export interface ShadowLine {
  id: string;
  theme: string;                 // "Openers", "Storytelling", ...
  text: string;
}

export type InterviewCategory =
  | 'behavioral' | 'project-story' | 'sql' | 'python'
  | 'ml' | 'data-engineering' | 'system-design';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  roles: string[];               // ["Analytics Engineer", "ML Engineer", ...]
  question: string;
  evaluates: string;             // what the interviewer is looking for
  tips?: string;                 // STAR outline / pointers
}

export interface Recording {     // weekly 2-min talk, in IndexedDB
  id: string;
  date: string;
  topic: string;
  audioBlob: Blob;
  transcript?: string;
  score?: number;
}

export interface Settings {
  textScale: 1 | 1.25 | 1.5;
  ttsVoiceURI?: string;
  ttsRate: number;               // default 0.95
  aiEnabled: boolean;
}
```

---

## 13. Seed content

Ship at least this much so the app is useful on first run. Expand later by appending JSON.

### Vocabulary (sample — extend each category to 30+)

```json
[
  { "id": "v-followup", "term": "follow up", "category": ["phrasal","common"], "partOfSpeech": "phrasal verb",
    "definition": "to check on or continue something after an earlier action",
    "examples": ["I'll follow up with the data team tomorrow.", "Thanks for the call — let me follow up by email."] },
  { "id": "v-runinto", "term": "run into", "category": ["phrasal","everyday"], "partOfSpeech": "phrasal verb",
    "definition": "to meet by chance, or to encounter a problem",
    "examples": ["We ran into a bug during the merge.", "I ran into an old colleague at the conference."] },
  { "id": "v-rollout", "term": "roll out", "category": ["phrasal","data-science"], "partOfSpeech": "phrasal verb",
    "definition": "to release or deploy something gradually",
    "examples": ["We'll roll out the new model to one region first.", "The dashboard rolled out last week."] },
  { "id": "v-tradeoff", "term": "trade-off", "category": ["compound","data-science"], "partOfSpeech": "noun",
    "definition": "a balance between two things you can't fully have at once",
    "examples": ["There's a trade-off between speed and accuracy.", "We accepted the cost trade-off for lower latency."] },
  { "id": "v-takeaway", "term": "takeaway", "category": ["compound","common"], "partOfSpeech": "noun",
    "definition": "the main point or lesson you keep from something",
    "examples": ["The key takeaway is that consistency beats talent.", "My takeaway from the meeting was simple."] },
  { "id": "v-breakthrough", "term": "breakthrough", "category": ["compound","everyday"], "partOfSpeech": "noun",
    "definition": "a sudden important advance after difficulty",
    "examples": ["We had a breakthrough on the slow query.", "That was the breakthrough the team needed."] },
  { "id": "v-overfitting", "term": "overfitting", "category": ["data-science"], "partOfSpeech": "noun",
    "definition": "when a model memorizes the training data and fails on new data",
    "examples": ["Regularization helps reduce overfitting.", "The gap between train and test error suggested overfitting."] },
  { "id": "v-baseline", "term": "baseline", "category": ["data-science"], "partOfSpeech": "noun",
    "definition": "a simple reference result you compare improvements against",
    "examples": ["Always beat a simple baseline first.", "Our model lifted conversion 9% over the baseline."] },
  { "id": "v-idempotent", "term": "idempotent", "category": ["data-science"], "partOfSpeech": "adjective",
    "definition": "an operation that gives the same result no matter how many times you run it",
    "examples": ["Make the pipeline idempotent so re-runs are safe.", "An idempotent merge avoids duplicate rows."] },
  { "id": "v-backfill", "term": "backfill", "category": ["data-science"], "partOfSpeech": "noun/verb",
    "definition": "to fill in missing historical data after the fact",
    "examples": ["We backfilled six months of fuel data.", "The backfill job ran over the weekend."] }
]
```

### Speaking prompts with model answers (sample)

```json
[
  { "id": "p-imp-1", "mode": "impromptu",
    "prompt": "Defend an unpopular opinion you actually hold, in 60 seconds.",
    "modelAnswer": "Here's one: meetings are usually a sign that the writing failed. Not because talking is bad — but because when an idea is clear, you can write it down, and people can read it on their own time. When it isn't clear, we book a meeting and discover the confusion live, together, expensively. So my unpopular rule is simple: before you schedule, try to write it. If you can't write it, you don't understand it yet — and the meeting won't save you.",
    "techniques": ["clear thesis up front", "contrast", "rule of three", "memorable closing line"] },
  { "id": "p-insp-1", "mode": "inspire",
    "prompt": "Build a 60-second message around: 'Start before you feel ready.'",
    "modelAnswer": "Nobody hands you readiness. I waited years to speak up in English because I wanted to be perfect first. But perfect is a moving target — the more you learn, the more you see what you don't know. Readiness isn't a starting line; it's something you build by starting. The first talk is rough. The tenth is smoother. The fiftieth feels like you. So don't wait to feel ready. Start, be a little bad, and let the reps make you ready.",
    "techniques": ["personal story", "reframe", "rule of three", "direct call to action"] }
]
```

### Interview questions (sample — extend to 40+)

```json
[
  { "id": "i-beh-1", "category": "behavioral", "roles": ["Analytics Engineer","Data Engineer","ML Engineer"],
    "question": "Tell me about a time you found and fixed a critical bug in production.",
    "evaluates": "Ownership, debugging rigor, communication under pressure.",
    "tips": "STAR. Situation: the impact (runtime, wrong numbers). Task: your responsibility. Action: how you isolated root cause. Result: the fix + what you changed to prevent recurrence." },
  { "id": "i-story-1", "category": "project-story", "roles": ["ML Engineer","Data Engineer"],
    "question": "Explain a recommendation/assortment system you built to a non-technical executive in 90 seconds.",
    "evaluates": "Clarity, business framing, ability to inspire confidence without jargon.",
    "tips": "Lead with the business outcome, then one sentence on how, then the result. Use a vivid analogy. This doubles as inspirational-speaking practice." },
  { "id": "i-de-1", "category": "data-engineering", "roles": ["Data Engineer","Analytics Engineer"],
    "question": "A Spark job that used to take 1 hour now takes 16. How do you diagnose it?",
    "evaluates": "Systematic debugging, knowledge of skew/shuffles/spot preemption/caching.",
    "tips": "Talk through: check the Spark UI, look for skew and shuffle, recent data growth, cluster/worker changes, then a hypothesis and a test." },
  { "id": "i-ml-1", "category": "ml", "roles": ["ML Engineer"],
    "question": "How would you evaluate a recommendation system?",
    "evaluates": "Offline vs online metrics, business alignment, awareness of pitfalls.",
    "tips": "Offline (precision@k, recall, NDCG) vs online (CTR, conversion, A/B lift). Mention guardrail metrics and why offline can mislead." }
]
```

### Shadowing lines (sample — original content)

```json
[
  { "id": "s-open-1", "theme": "Openers", "text": "Let me start with a question I couldn't answer for years." },
  { "id": "s-story-1", "theme": "Storytelling", "text": "It was late, the build was failing, and I was completely out of ideas." },
  { "id": "s-pers-1", "theme": "Persuasion", "text": "This isn't about working harder. It's about working on the thing that moves the needle." },
  { "id": "s-calm-1", "theme": "Calm authority", "text": "Here's what we know, here's what we don't, and here's what I recommend." }
]
```

---

## 14. Design system

**Palette (dark, high-contrast — verify every pairing meets the targets in §2):**

| Token | Hex | Use |
|---|---|---|
| `bg` | `#0E0E12` | app background (near-black) |
| `surface` | `#1A1A22` | cards |
| `surface-2` | `#262630` | raised elements |
| `border` | `#3A3A48` | dividers, outlines |
| `text` | `#F5F5F7` | primary text (≈ 17:1 on bg → AAA) |
| `text-muted` | `#C7C7D2` | secondary text (keep ≥ 7:1) |
| `gold` | `#FFC247` | spotlight accent, primary actions, focus ring |
| `teal` | `#5CE0D2` | success / affirmation |
| `coral` | `#FF7A85` | filler words / alerts |

- **Type:** Atkinson Hyperlegible throughout. Scale (at 1.0×): body 20px, large 24px, headings 28–34px, captions 16px (never smaller). A heavier weight (700) carries headings; do not introduce a low-contrast display face.
- **Spacing/targets:** 56px min interactive height; 16–20px base padding; generous line-height (1.5+).
- **Motion:** subtle only; gate everything behind `prefers-reduced-motion`.
- **Signature element:** a warm "spotlight" glow that rises behind the active prompt/card — the one expressive flourish, kept quiet everywhere else.

---

## 15. Optional AI features

Keep the app fully functional **without** AI. When enabled, AI powers dynamic prompts, model answers, and coaching feedback.

- **Never ship an API key in the frontend.** Route AI calls through a serverless function (e.g., `api/coach.ts` on Vercel/Netlify) that holds `ANTHROPIC_API_KEY` server-side.
- Default model: `claude-sonnet-4-6` (make it an env var so it's easy to change).
- Coaching returns strict JSON: `{ score, strengths, fluency, clarity, fillers[], upgrades[{from,to}], delivery_tip, confidence }`. Validate before rendering; fall back to the offline self-review checklist on any error.
- Make AI a clearly optional toggle in Settings.

---

## 16. Build roadmap

Build and ship one vertical slice at a time. Each milestone should run on the phone before moving on.

1. **Foundation** — Vite + React + TS + Tailwind, accessible tokens (§14), bottom nav, Settings with text-size/contrast, `tts.ts`, `db.ts`, PWA manifest + service worker (installable). *Verify accessibility on a phone.*
2. **Vocab browse** — load seed JSON, category filter, search, big cards, TTS on term + examples.
3. **Vocab daily practice** — SM-2 (`srs.ts`) + activity types 1–4; streak + mastery.
4. **Speak** — 4 modes, prompts, model-answer reveal with technique tags, mic + type, TTS read-aloud.
5. **Interview** — question bank + filters; "Practice out loud" reuses the recorder.
6. **Weekly 2-min talk** — MediaRecorder, countdown, playback, transcript, self-review checklist, saved recordings.
7. **Shadow** — line library, TTS with word-level highlighting, speed control, listen→repeat→record.
8. **Progress** — streaks, recordings timeline, mastery, legible charts.
9. **Optional AI** — serverless proxy + coaching for Speak / weekly talk; dynamic prompts; vocab "use it" check.
10. **Polish** — empty states, reminders, content expansion, accessibility re-audit.

---

## 17. Definition of done (quality bar)

A feature is done only when:
- It meets **all** accessibility requirements in §2 (checked at 1.0× and 1.5× text, on a phone).
- It works **offline** (no network, no AI key).
- Every text element has a TTS path where hearing it helps.
- Tap targets ≥ 56px; focus is visible; reduced-motion is respected.
- State persists across reloads (IndexedDB).

---

## 18. Working in this repo with Claude Code

Setup (one time):
- Requires **Node.js 18+**. Install Claude Code: `npm install -g @anthropic-ai/claude-code` (don't use `sudo`; if you hit permission errors, use `nvm` or set a user-writable npm prefix). A native installer is also available.
- Run `claude` in the repo folder and authenticate with your Claude account (Pro/Max) or an API key.

Workflow:
- Keep this file in the repo root. Optionally add a short `CLAUDE.md` that says: *"Read SPEC.md before any work. Build per §16, one milestone at a time. Accessibility (§2) is non-negotiable."*
- Start each session by naming the milestone: e.g. *"Build milestone 1 from SPEC.md."* Review the running app on your phone before moving on.
- To grow content, just ask: *"Append 40 more `data-science` vocab entries to the seed JSON following the schema in §12."*
- Commit after each working slice so you can always roll back.
