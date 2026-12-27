import { posts } from '#lib/content/posts.ts'
import { projectPath, projects } from '#lib/content/projects.ts'
import { origin, portrait } from '#lib/content/site.ts'

export const prerender = true

// The writing index joins once there is a post to read; until then it is noindex.
const writing = posts.length ? ['/writing/', ...posts.map(({ path }) => path)] : []

export function GET(): Response {
  // Each page's path, then the pictures on it worth finding in image search.
  const pages = [
    ['/', portrait],
    ['/work/'],
    ...projects.map(({ id, src, figure }) => [projectPath(id), origin + src, ...(figure ? [origin + figure.src] : [])]),
    ['/resume/'],
    ...writing.map(path => [path]),
  ]
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(([path, ...images]) => `  <url><loc>${origin}${path}</loc>${images.map(src => `<image:image><image:loc>${src}</image:loc></image:image>`).join('')}</url>\n`).join('')}</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
