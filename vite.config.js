import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative paths, so the build works at /portfolio/ on GitHub Pages and anywhere else.
  base: './',
})
