// Generates the PWA PNG icons from an inline SVG using sharp.
// Run with: npm run icons
// Outputs into public/icons/.

import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'public', 'icons');
await mkdir(outDir, { recursive: true });

// The spotlight artwork on a 512×512 canvas (matches public/favicon.svg).
const ART = `
  <path d="M256 120 L392 392 L120 392 Z" fill="url(#beam)" />
  <circle cx="256" cy="120" r="86" fill="url(#glow)" />
  <circle cx="256" cy="120" r="34" fill="#FFC247" />
  <path fill="#0E0E12" d="M256 250 l24 49 54 8 -39 38 9 54 -48 -25 -48 25 9 -54 -39 -38 54 -8 z" />
`;

const DEFS = `
  <defs>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFC247" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#FFC247" stop-opacity="0.12" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFC247" stop-opacity="1" />
      <stop offset="100%" stop-color="#FFC247" stop-opacity="0" />
    </radialGradient>
  </defs>
`;

/**
 * @param {{ rounded?: boolean, scale?: number }} opts
 *   rounded — round the corners (for the "any" purpose icon).
 *   scale   — shrink the art toward the center (maskable safe zone).
 */
function buildSvg({ rounded = false, scale = 1 } = {}) {
  const bg = rounded
    ? '<rect width="512" height="512" rx="112" fill="#0E0E12" />'
    : '<rect width="512" height="512" fill="#0E0E12" />';
  const art =
    scale === 1
      ? ART
      : `<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${ART}</g>`;
  return `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">${DEFS}${bg}${art}</svg>`;
}

const jobs = [
  { name: 'icon-192.png', size: 192, svg: buildSvg({ rounded: true }) },
  { name: 'icon-512.png', size: 512, svg: buildSvg({ rounded: true }) },
  // Maskable: full-bleed background, art kept inside the ~80% safe zone.
  { name: 'icon-maskable-512.png', size: 512, svg: buildSvg({ scale: 0.72 }) },
  // Apple touch icon: iOS rounds it itself, so full-bleed + safe-zone art.
  { name: 'apple-touch-icon.png', size: 180, svg: buildSvg({ scale: 0.78 }) },
];

for (const job of jobs) {
  await sharp(Buffer.from(job.svg))
    .resize(job.size, job.size)
    .png()
    .toFile(join(outDir, job.name));
  console.log(`✓ ${job.name} (${job.size}×${job.size})`);
}

console.log('All icons generated in public/icons/');
