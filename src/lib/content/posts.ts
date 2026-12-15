// Posts: one Markdown file each in src/posts/. The file name is the address, so src/posts/my-first-post.md is
// /writing/my-first-post/: lowercase letters, digits and dashes only. Each file starts with this front matter:
//
//   ---
//   title: My first post
//   description: One or two plain sentences for the post list, search results and share cards.
//   date: 2026-12-14
//   draft: true
//   ---
//
// then the post in Markdown (src/posts/example.md shows the format). `draft: true` shows the post in `npm run dev`
// only; delete the line to publish. Start sections at ##: the title is the page's heading. For an image, put the
// file in static/ and write an <img> tag with width, height and alt, so the page doesn't shift as it loads.
//
// Import this module only from server files (+page.server.ts, +server.ts): from a component or +page.ts it would ship
// marked and every post's Markdown, drafts included, to the browser.
import { Marked, Renderer } from 'marked'
import { origin } from './site.ts'

export interface Post {
  slug: string
  /** The page's root-relative path, /writing/<slug>/. */
  path: string
  title: string
  description: string
  /** YYYY-MM-DD, for <time datetime>, the feed and structured data. */
  date: string
  /** The date as shown, e.g. December 14, 2026. */
  dateLabel: string
  html: string
}

export const intro = 'Notes on what I’m building and learning.'

export const postPath = (slug: string) => `/writing/${slug}/`

const files = import.meta.glob<string>('/src/posts/*.md', { eager: true, query: '?raw', import: 'default' })
// Posts are dated by day, so dates are read and shown in UTC: no time zone moves them to the day before.
const shown = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

function render(markdown: string): string {
  const ids = new Map<string, number>()
  return new Marked({
    renderer: {
      // An id on every heading for anchor links; # renders as h2 too, since the title is the page's only h1.
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens, this.parser.textRenderer)
        const slug = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'
        const count = ids.get(slug) ?? 0
        ids.set(slug, count + 1)
        const level = Math.max(depth, 2)
        return `<h${level} id="${count ? `${slug}-${count}` : slug}">${this.parser.parseInline(tokens)}</h${level}>\n`
      },
      // Other sites open in a new tab with the arrow icon, like every external link on the site.
      link(token) {
        const html = Renderer.prototype.link.call(this, token)
        if (!/^https?:/.test(token.href) || token.href.startsWith(origin)) return html
        return html.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ')
          .replace(/<\/a>$/, '<svg aria-hidden="true"><use href="#external" /></svg></a>')
      },
      // Code and tables scroll sideways; Safari only lets the keyboard scroll a box it can focus.
      code(token) {
        return Renderer.prototype.code.call(this, token).replace(/^<pre>/, '<pre tabindex="0">')
      },
      table(token) {
        return Renderer.prototype.table.call(this, token).replace(/^<table>/, '<table tabindex="0">')
      },
    },
  }).parse(markdown, { async: false })
}

function read(file: string, source: string): Post | undefined {
  const name = file.slice(1)
  const slug = file.slice('/src/posts/'.length, -'.md'.length)
  const [, head, body] = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(source) ?? []
  if (head === undefined) throw new Error(`${name}: start the file with front matter between two --- lines`)
  const data: Record<string, string> = Object.fromEntries(
    Array.from(head.matchAll(/^(\w+):[ \t]*(.*?)[ \t]*$/gm), ([, key, value]) => [key, value.replace(/^(["'])(.*)\1$/, '$2')]),
  )
  const { title, description, date, draft } = data
  // Anything but true or false could publish a post meant as a draft.
  if (draft !== undefined && draft !== 'true' && draft !== 'false') throw new Error(`${name}: draft must be true or false`)
  if (draft === 'true' && !import.meta.env.DEV) return
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${name}: name the file with lowercase letters, digits and dashes`)
  const missing = ['title', 'description', 'date'].filter(key => !data[key])
  if (missing.length) throw new Error(`${name}: add ${missing.join(', ')} to the front matter`)
  // Date.parse rolls 2026-02-30 over to March, so the date must read back unchanged.
  const time = Date.parse(`${date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date) {
    throw new Error(`${name}: date must be a real day written YYYY-MM-DD, not “${date}”`)
  }
  return { slug, path: postPath(slug), title, description, date, dateLabel: shown.format(time), html: render(body) }
}

/** Published posts, newest first; drafts too under `npm run dev`. */
export const posts: Post[] = Object.entries(files)
  .map(([file, source]) => read(file, source))
  .filter(post => post !== undefined)
  .sort((a, b) => b.date.localeCompare(a.date))
