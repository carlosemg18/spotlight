import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
// Set NO_HTTPS=1 to serve plain HTTP (used by headless tooling that doesn't
// accept self-signed certs). Phone testing leaves it unset to keep HTTPS.
const useHttps = !process.env.NO_HTTPS;

export default defineConfig({
  plugins: [
    react(),
    // Serves the dev/preview server over HTTPS with a self-signed cert.
    // A secure context (https or localhost) is REQUIRED for the mic,
    // MediaRecorder, the service worker, and the PWA install prompt — so the
    // app can be installed from a phone over the LAN during development.
    ...(useHttps ? [basicSsl()] : []),
    VitePWA({
      registerType: 'autoUpdate',
      // Make the service worker active during `npm run dev` so installability
      // can be verified without a production build.
      devOptions: {
        enabled: true,
        type: 'module',
        navigateFallback: 'index.html',
      },
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Spotlight — Speaking & Confidence Trainer',
        short_name: 'Spotlight',
        description:
          'Daily speaking reps, spaced-repetition vocabulary, shadowing, and interview prep — offline-first.',
        lang: 'en',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0E0E12',
        theme_color: '#0E0E12',
        categories: ['education', 'productivity'],
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
