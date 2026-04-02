import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // When building for the portfolio, assets resolve relative to the subdirectory.
  // Dev server stays at '/' so localhost links keep working normally.
  base: command === 'build' ? '/tools/accessibility-auditor/' : '/',
}))
