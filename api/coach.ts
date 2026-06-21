// Serverless AI proxy (SPEC §15). Runs on Vercel; holds ANTHROPIC_API_KEY
// SERVER-SIDE so the key never reaches the browser. The app is fully usable
// without this endpoint — the frontend falls back to offline self-review on any
// error (non-200, bad JSON, missing key).
//
// Tasks (POST body { task, ... }):
//   coach        — feedback on a spoken/typed answer (Speak, weekly talk)
//   prompt       — generate a dynamic speaking prompt + model answer
//   vocab-check  — check whether a sentence uses a vocab word correctly
//
// Default model is claude-sonnet-4-6 (SPEC §15), overridable via CLAUDE_MODEL.

import Anthropic from '@anthropic-ai/sdk';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-4-6';

const COACH_SHAPE = `{
  "score": <integer 0-100>,
  "strengths": "<1-2 sentences on what worked>",
  "fluency": "<1-2 sentences on flow/automaticity>",
  "clarity": "<1-2 sentences on how clear the message was>",
  "fillers": ["<filler words/phrases you noticed, may be empty>"],
  "upgrades": [{ "from": "<plain phrase they said>", "to": "<richer rephrasing>" }],
  "delivery_tip": "<one concrete delivery tip>",
  "confidence": "<one encouraging note on confidence>"
}`;

const PROMPT_SHAPE = `{
  "prompt": "<a vivid speaking prompt for the requested mode, ~60s answer>",
  "modelAnswer": "<a strong but attainable spoken answer>",
  "techniques": ["<speaking technique used>", "..."]
}`;

const VOCAB_SHAPE = `{
  "correct": <true|false>,
  "feedback": "<1-2 sentences: did they use the word correctly and naturally?>",
  "better": "<an improved sentence, or empty string if already great>"
}`;

function systemFor(task: string): string {
  const base =
    'You are a warm, sharp speaking coach for an advanced (B2-C1) non-native ' +
    'English speaker who wants to sound fluent, clear, and confident. ' +
    'Respond with ONLY a single JSON object — no markdown, no code fences, no ' +
    'prose before or after. ';
  switch (task) {
    case 'coach':
      return `${base}Match this exact shape:\n${COACH_SHAPE}`;
    case 'prompt':
      return `${base}Match this exact shape:\n${PROMPT_SHAPE}`;
    case 'vocab-check':
      return `${base}Match this exact shape:\n${VOCAB_SHAPE}`;
    default:
      return base;
  }
}

function userFor(task: string, body: Record<string, unknown>): string {
  if (task === 'coach') {
    const transcript = String(body.transcript ?? '').slice(0, 4000);
    const prompt = String(body.prompt ?? '');
    return `The speaking prompt was: "${prompt}"\n\nHere is what they said:\n"""${transcript}"""\n\nCoach them. Be specific and kind. Keep filler/upgrade lists short and high-value.`;
  }
  if (task === 'prompt') {
    const mode = String(body.mode ?? 'impromptu');
    return `Generate one fresh "${mode}" speaking prompt with a model answer and the techniques it uses.`;
  }
  if (task === 'vocab-check') {
    const term = String(body.term ?? '');
    const sentence = String(body.sentence ?? '').slice(0, 600);
    return `Word: "${term}"\nTheir sentence: "${sentence}"\nDid they use the word correctly and naturally?`;
  }
  return '';
}

/** Pull the first JSON object out of the model's text, tolerating stray fences. */
function parseJson(text: string): unknown {
  let t = text.trim();
  if (t.startsWith('```')) {
    t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  }
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object in response');
  return JSON.parse(t.slice(start, end + 1));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'AI is not configured on the server.' });
    return;
  }

  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const task = String(body.task ?? 'coach');
    if (!['coach', 'prompt', 'vocab-check'].includes(task)) {
      res.status(400).json({ error: 'Unknown task' });
      return;
    }

    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1500,
      system: systemFor(task),
      messages: [{ role: 'user', content: userFor(task, body) }],
    });

    const text = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');

    const data = parseJson(text);
    res.status(200).json(data);
  } catch (err) {
    console.error('[api/coach] error:', err);
    res.status(502).json({ error: 'AI request failed.' });
  }
}
