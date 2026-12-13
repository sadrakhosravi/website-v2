import { projectPath, projects } from '#lib/content/projects.ts'
import { origin, url } from '#lib/content/site.ts'

export const prerender = true

export function GET(): Response {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[url, ...projects.map(({ id }) => origin + projectPath(id))].map(page => `  <url><loc>${page}</loc></url>\n`).join('')}</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
