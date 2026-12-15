import { posts } from '#lib/content/posts.ts'
import { projectPath, projects } from '#lib/content/projects.ts'
import { origin, url } from '#lib/content/site.ts'

export const prerender = true

// The writing index joins once there is a post to read; until then it is noindex.
const writing = posts.length ? ['/writing/', ...posts.map(({ path }) => path)] : []

export function GET(): Response {
  const pages = [url, ...['/work/', ...projects.map(({ id }) => projectPath(id)), '/resume/', ...writing].map(path => origin + path)]
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url><loc>${page}</loc></url>\n`).join('')}</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
