import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

import packageJson from './package.json' with { type: 'json' };

const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' blob: data:",
  "worker-src 'self'",
  "connect-src 'none'",
  "font-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "manifest-src 'self'"
].join('; ');

const contentSecurityPolicy = (): Plugin => ({
  name: 'soroe-content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
      injectTo: 'head-prepend'
    }
  ]
});

export default defineConfig({
  base: '/soroe/',
  plugins: [contentSecurityPolicy()],
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version)
  },
  build: {
    target: 'es2024',
    sourcemap: true,
    modulePreload: { polyfill: false }
  },
  worker: {
    format: 'es'
  },
  server: {
    port: 5173,
    strictPort: true
  }
});
