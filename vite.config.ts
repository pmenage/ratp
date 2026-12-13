import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: works on https://<user>.github.io/<repo>/
// Vite only reads a default export from its config file.
export default defineConfig({
  plugins: [react()],
  base: './',
})
