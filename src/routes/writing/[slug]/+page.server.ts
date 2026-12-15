import { error } from '@sveltejs/kit'
import { posts } from '#lib/content/posts.ts'
import type { EntryGenerator, PageServerLoad } from './$types'

// Written as writing/<slug>/index.html, which any static host serves at /writing/<slug>/.
export const trailingSlash = 'always'

// Only published posts are written (drafts too under npm run dev).
export const entries: EntryGenerator = () => posts.map(({ slug }) => ({ slug }))

// Read on the server at build time, so marked and the Markdown (drafts too) never reach the browser.
export const load: PageServerLoad = ({ params }) => {
  const index = posts.findIndex(({ slug }) => slug === params.slug)
  // Only `npm run dev` can ask for a post that isn't there.
  if (index < 0) error(404)
  // The next older post, back round to the newest; with only one post there is none.
  const next = posts.length > 1 ? posts[(index + 1) % posts.length] : undefined
  return { post: posts[index], next: next && { path: next.path, title: next.title, description: next.description } }
}
