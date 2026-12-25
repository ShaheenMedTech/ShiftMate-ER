import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import stripDoses from './scripts/strip-doses-plugin.mjs'

const isTauri = !!process.env.TAURI_ENV_PLATFORM

export default defineConfig({
  plugins: [
    react(),
    // Web build only: keeps dose values out of the published files.
    !isTauri && stripDoses(),
    // Installable, offline-capable web app (GitHub Pages only; not used inside the desktop app).
    VitePWA({
      disable: isTauri,
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'ShiftMate ER',
        short_name: 'ShiftMate',
        description: 'Emergency Department shift management and clinical handover.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0b1326',
        theme_color: '#0b1326',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell, code, styles, icons and the woff2 fonts; the older .woff copies are skipped.
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // Doses are shown only in the desktop app, never on the public GitHub Pages build.
  define: { __SHOW_DOSES__: JSON.stringify(isTauri) },
  base: isTauri ? './' : '/ShiftMate-ER/',
})
