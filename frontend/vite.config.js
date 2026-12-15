import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The browser only ever talks to the Vite server, which passes API calls on to
// the backend. That avoids CORS problems and hard-coded localhost addresses.
const backend = process.env.BACKEND_URL || 'http://127.0.0.1:5000'

// Added to the built site: the browser then refuses scripts, frames and
// connections from anywhere else. (The development server needs inline scripts.)
const contentSecurityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    injectTo: 'head-prepend',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
    }
  }]
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), contentSecurityPolicy],
  server: {
    port: 3000,
    open: true,
    proxy: { '/api': backend, '/uploads': backend }
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
