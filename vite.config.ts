import { defineConfig, type Plugin } from 'vite'
import { markdown } from '@decbr/fgmd'
import { readFileSync } from 'node:fs'

// Fills a page's <!-- doc: path.md --> with that markdown, and lists its sections down the side.
function docs(): Plugin {
  return {
    name: 'docs',
    transformIndexHtml(html) {
      const placeholder = html.match(/<!-- doc: (\S+) -->/)
      if (!placeholder) return html
      const doc = markdown(readFileSync(placeholder[1], 'utf8'), { headingIds: true })
      const sectionLinks = [...doc.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)]
        .map(([, id, title]) => `<li><a href="#${id}">${title}</a></li>`)
        .join('\n')
      return html
        .replace(placeholder[0], doc)
        .replace('<!-- on this page -->', sectionLinks)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [docs()],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        privacy: 'privacy/index.html',
        whatsThis: 'whats-this/index.html',
      },
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
