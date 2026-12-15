import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const isTauri = !!process.env.TAURI_ENV_PLATFORM

export default defineConfig({
  plugins: [react()],
  // Doses are shown only in the desktop app, never on the public GitHub Pages build.
  define: { __SHOW_DOSES__: JSON.stringify(isTauri) },
  base: isTauri ? './' : '/ShiftMate-ER/',
})
