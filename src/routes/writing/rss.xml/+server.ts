import { intro, posts } from '#lib/content/posts.ts'
import { name, origin } from '#lib/content/site.ts'

export const prerender = true

const escape = (text: string) => text.replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`)

// RSS 2.0; with no posts yet it is a valid empty channel that readers can already subscribe to.
export function GET(): Response {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Writing — ${escape(name)}</title>
    <link>${origin}/writing/</link>
    <description>${escape(intro)}</description>
    <language>en</language>
    <atom:link href="${origin}/writing/rss.xml" rel="self" type="application/rss+xml" />
${posts.map(({ path, title, description, date }) => `    <item>
      <title>${escape(title)}</title>
      <link>${origin}${path}</link>
      <guid>${origin}${path}</guid>
      <description>${escape(description)}</description>
      <pubDate>${new Date(`${date}T00:00:00Z`).toUTCString()}</pubDate>
    </item>
`).join('')}  </channel>
</rss>
`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  )
}
