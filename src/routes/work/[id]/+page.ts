import { projects } from '#lib/content/projects.ts'
import type { EntryGenerator } from './$types'

// Written as work/<id>/index.html, which any static host serves at /work/<id>/.
export const trailingSlash = 'always'

// Only these ids are written, so the page always finds its project. No load function: one would add SvelteKit's load runtime to every page.
export const entries: EntryGenerator = () => projects.map(({ id }) => ({ id }))
