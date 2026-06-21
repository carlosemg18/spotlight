# CLAUDE.md — Spotlight

Working instructions for Claude Code. **Read `SPEC.md` in full before any work.**

## What this is
A mobile-first, installable PWA that helps an advanced non-native English speaker become a
confident, inspirational speaker — speaking reps, spaced-repetition vocabulary, shadowing,
and interview prep. Single user. Offline-first.

## Hard rules (never violate)
- **Accessibility is non-negotiable (SPEC §2).** Dark mode default; WCAG AAA contrast (≥ 7:1 body text);
  base font 20px scalable to 1.5×; **Atkinson Hyperlegible** font; 56px minimum tap targets;
  visible keyboard focus; respect `prefers-reduced-motion`; semantic HTML + ARIA; TTS wherever hearing helps.
  Verify at both 1.0× and 1.5× text on a phone.
- **Offline-first.** The app must fully work with no network and no AI key. AI is optional only,
  via a serverless proxy — **never put the API key in the frontend** (SPEC §15).
- **Content lives as JSON in `src/content/`** so it's easy to expand later.

## Stack (SPEC §4)
React 18 + Vite + TypeScript + Tailwind · Dexie (IndexedDB) · Web Speech API (TTS + recognition) ·
MediaRecorder · `vite-plugin-pwa`.

## How to build
- Build the **whole roadmap in order (SPEC §16), one milestone at a time.**
  After each milestone, make sure it runs before continuing. Don't skip ahead.
- **Stop after Milestone 1** (accessible PWA foundation) and tell the user how to test it on a phone
  before proceeding to Milestone 2.
- A feature is done only when it meets the Definition of Done (SPEC §17).
- Commit after each working milestone.

## Deployment
Vercel (free, HTTPS, serverless functions for the optional AI proxy). HTTPS is required for the
mic, MediaRecorder, and PWA install.

## Start here
Begin with Milestone 1, get it installable and accessibility-verified, then proceed through
Milestones 2–10 in order.
