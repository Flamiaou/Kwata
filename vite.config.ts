import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // For GitHub Pages: set BASE_PATH env (e.g. /Kwata/) in CI.
  // Falls back to '/' for local dev and custom domains.
  base: process.env.BASE_PATH || '/',
})
