// Frontend client for the optional AI proxy (SPEC §15). NEVER contains an API
// key — it only calls the serverless function at /api/coach. Every call
// validates the response shape and throws on any problem so callers can fall
// back to the offline experience.

export interface Coaching {
  score: number;
  strengths: string;
  fluency: string;
  clarity: string;
  fillers: string[];
  upgrades: { from: string; to: string }[];
  delivery_tip: string;
  confidence: string;
}

export interface DynamicPrompt {
  prompt: string;
  modelAnswer: string;
  techniques: string[];
}

export interface VocabCheck {
  correct: boolean;
  feedback: string;
  better: string;
}

const ENDPOINT = '/api/coach';

async function postTask(payload: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`AI request failed (${res.status})`);
  }
  return res.json();
}

function isStr(v: unknown): v is string {
  return typeof v === 'string';
}

export async function getCoaching(
  prompt: string,
  transcript: string,
): Promise<Coaching> {
  const d = (await postTask({ task: 'coach', prompt, transcript })) as Record<
    string,
    unknown
  >;
  if (
    typeof d.score !== 'number' ||
    !isStr(d.strengths) ||
    !isStr(d.fluency) ||
    !isStr(d.clarity) ||
    !Array.isArray(d.fillers) ||
    !Array.isArray(d.upgrades) ||
    !isStr(d.delivery_tip) ||
    !isStr(d.confidence)
  ) {
    throw new Error('Malformed coaching response');
  }
  return {
    score: Math.round(d.score),
    strengths: d.strengths,
    fluency: d.fluency,
    clarity: d.clarity,
    fillers: (d.fillers as unknown[]).filter(isStr),
    upgrades: (d.upgrades as unknown[])
      .filter(
        (u): u is { from: string; to: string } =>
          !!u &&
          typeof u === 'object' &&
          isStr((u as { from: unknown }).from) &&
          isStr((u as { to: unknown }).to),
      )
      .map((u) => ({ from: u.from, to: u.to })),
    delivery_tip: d.delivery_tip,
    confidence: d.confidence,
  };
}

export async function getDynamicPrompt(mode: string): Promise<DynamicPrompt> {
  const d = (await postTask({ task: 'prompt', mode })) as Record<string, unknown>;
  if (!isStr(d.prompt) || !isStr(d.modelAnswer) || !Array.isArray(d.techniques)) {
    throw new Error('Malformed prompt response');
  }
  return {
    prompt: d.prompt,
    modelAnswer: d.modelAnswer,
    techniques: (d.techniques as unknown[]).filter(isStr),
  };
}

export async function getVocabCheck(
  term: string,
  sentence: string,
): Promise<VocabCheck> {
  const d = (await postTask({ task: 'vocab-check', term, sentence })) as Record<
    string,
    unknown
  >;
  if (typeof d.correct !== 'boolean' || !isStr(d.feedback)) {
    throw new Error('Malformed vocab-check response');
  }
  return {
    correct: d.correct,
    feedback: d.feedback,
    better: isStr(d.better) ? d.better : '',
  };
}
