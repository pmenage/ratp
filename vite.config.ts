import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: works on https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: './',
})
