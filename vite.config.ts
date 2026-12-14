import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Sous-dossier de publication (ex. /mandarinette/ sur GitHub Pages)
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'logo.svg', 'wordmark.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Mandarinette — le chinois, un quartier à la fois',
        short_name: 'Mandarinette',
        description: 'Flashcards, écriture et dictionnaire HSK 1 à 9 pour apprendre le mandarin depuis le français.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#fbf5ec',
        theme_color: '#f28b24',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json}'],
        // Rappel quotidien (notifications)
        importScripts: ['rappel-sw.js'],
        // Les fichiers ouverts directement (fiches PDF, licences, confidentialité, mentions légales) ne doivent pas recevoir la page de l'appli
        navigateFallbackDenylist: [/\/fiches\//, /\.pdf$/, /\.txt$/i, /confidentialite/, /mentions-legales/],
        // ~3 000 fichiers de tracés : mis en cache à la demande plutôt que préchargés
        globIgnores: ['fiches/**', 'hanzi-data/**', 'audio/**', 'phrases/**', 'examples/**', 'og.png'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            // ~12 000 fichiers audio : mis en cache au fil de l'écoute
            urlPattern: ({ url }) => url.pathname.includes('/audio/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'audio-v3', // v2 : mots d'une syllabe réenregistrés
              expiration: { maxEntries: 13000 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Phrases enregistrées (voyage, grammaire) : à l'écoute
            urlPattern: ({ url }) => url.pathname.includes('/phrases/'),
            handler: 'CacheFirst',
            options: { cacheName: 'phrases-v1', expiration: { maxEntries: 1000 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Fiches PDF et leur liste : toujours la dernière version en ligne, la copie gardée sert hors connexion
            urlPattern: ({ url }) => url.pathname.includes('/fiches/'),
            handler: 'NetworkFirst',
            options: { cacheName: 'fiches-v2', expiration: { maxEntries: 40 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Phrases d'exemple (64 fichiers) : à la demande, mises à jour en arrière-plan
            urlPattern: ({ url }) => url.pathname.includes('/examples/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'examples', cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/hanzi-data/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'hanzi-data-local',
              expiration: { maxEntries: 4000 },
            },
          },
          {
            // Données de traits des caractères hors lexique
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/hanzi-writer-data/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hanzi-writer-data',
              expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
})
