import adapter from '@sveltejs/adapter-static'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    sveltekit({
      // Runes mode for this project's components, not for libraries.
      compilerOptions: { runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true) },
      // Every route is prerendered to plain files; `dist/` is what the static host serves.
      adapter: adapter({ pages: 'dist', assets: 'dist', precompress: true }),
      // Inline the stylesheet so nothing blocks first paint (SvelteKit only inlines with the default 'split' bundles).
      inlineStyleThreshold: 100_000,
      // Root-absolute /_app/ URLs, so a host that answers unknown nested paths with index.html still loads the scripts.
      paths: { relative: false },
    }),
  ],
})
