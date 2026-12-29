import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Fills the page title and description in index.html from src/content/site.json.
const pageMeta = {
  name: 'page-meta',
  transformIndexHtml(html) {
    const site = JSON.parse(readFileSync(new URL('./src/content/site.json', import.meta.url), 'utf8'))
    return html
      .replaceAll('%PAGE_TITLE%', escape(site.pageTitle))
      .replaceAll('%PAGE_DESCRIPTION%', escape(site.pageDescription))
  },
}

export default defineConfig({
  // Relative paths, so the site works at username.github.io and at username.github.io/repo/.
  base: './',
  // Answer on 127.0.0.1 as well as localhost, on this computer only.
  server: { host: '127.0.0.1', port: 5173 },
  plugins: [react(), pageMeta],
})
