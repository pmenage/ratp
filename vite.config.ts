/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Content Security Policy for the published site: scripts and styles only
// from the site itself, network calls only to the two IDFM APIs. This limits
// what an injected script could do with the API key stored in localStorage.
// Build only: the dev server needs inline scripts for hot reload.
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "manifest-src 'self'",
  'connect-src https://prim.iledefrance-mobilites.fr https://data.iledefrance-mobilites.fr',
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

// Relative base: works on https://<user>.github.io/<repo>/
// Vite only reads a default export from its config file.
export default defineConfig({
  plugins: [react(), contentSecurityPolicy()],
  base: './',
  test: {
    environment: 'jsdom',
    include: ['src/**/__tests__/*.test.{ts,tsx}'],
    setupFiles: ['src/test-utils/setup.ts'],
    // Fixed time zone so formatted times are the same on every machine and in CI
    env: { TZ: 'Europe/Paris' },
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/__tests__/**', 'src/test-utils/**', 'src/types.ts'],
    },
    restoreMocks: true,
    unstubGlobals: true,
  },
})
