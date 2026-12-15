import { intro, posts } from '#lib/content/posts.ts'
import type { PageServerLoad } from './$types'

// Written as writing/index.html, which any static host serves at /writing/.
export const trailingSlash = 'always'

// Read on the server at build time, so marked and the Markdown (drafts too) never reach the browser.
export const load: PageServerLoad = () => ({ intro, posts: posts.map(({ html, ...post }) => post) })
