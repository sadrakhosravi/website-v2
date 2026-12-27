// Draws the share cards and the square portrait in static/og/ from the site's own content: `npm run cards` after a name, summary or screenshot changes.
// shortcut: needs macOS with Google Chrome (sips writes the JPEGs), switch to sharp if this ever runs elsewhere.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { projects } from '#lib/content/projects.ts'
import * as site from '#lib/content/site.ts'

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const file = path => new URL(`../${path}`, import.meta.url).href
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const style = `
  @font-face { font-family: Geist; font-weight: 100 900; src: url('${file('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')}') }
  * { margin: 0; box-sizing: border-box }
  body { position: relative; width: 100vw; height: 100vh; overflow: hidden; font-family: Geist; color: #f3f6ff; -webkit-font-smoothing: antialiased;
    background: radial-gradient(640px 580px at 850px 310px, #163078, #0e1d4a 42%, transparent), #070b18 }
  .mark { position: absolute; left: 64px; top: 52px; height: 42px }
  /* X lays the page title over the bottom left corner, so the copy ends above it. */
  .copy { position: absolute; left: 64px; bottom: 142px; width: 460px }
  h1 { font-size: 88px; font-weight: 500; line-height: .98; letter-spacing: -.05em; margin-left: -4px }
  h1 svg { width: .37em; height: .37em; color: #86aaff; vertical-align: .37em; margin-left: .06em }
  p { font-size: 38px; font-weight: 500; line-height: 1.2; letter-spacing: -.02em; margin-top: 26px; text-wrap: balance }
  small { display: block; font-size: 28px; font-weight: 400; letter-spacing: -.01em; color: #b6c2db; margin-top: 14px }
  .person h1 { font-size: 124px; line-height: .93; margin-left: -6px; margin-bottom: 34px }
  /* Apps that cut the card to its middle square keep the face. */
  .person .portrait { position: absolute; left: 352px; top: -6px; width: 860px }
  .alone { background: radial-gradient(circle at 50% 46%, #163078, #0e1d4a 42%, #070b18 78%) }
  .alone .portrait { position: absolute; left: -53px; top: 60px; width: 1306px }
  .screen { position: absolute; border-radius: 18px; box-shadow: 0 0 0 1.5px #ffffff2b, 0 40px 90px #0009; object-fit: cover }
  .cutout { position: absolute; object-fit: contain; filter: drop-shadow(0 30px 50px #0009) }
`
const mark = `<svg class="mark" viewBox="0 0 188 100" fill="#f3f6ff"><path d="M36 0H116V32L148 0H188L139 49H122Q114 49 108 43L94 29Q88 23 80 23H36A7.5 7.5 0 0 0 36 38H75C94 38 106 51 106 69Q111 55 122 55H139L184 100H144L116 72A28 28 0 0 1 88 100H0L23 77H68A7.5 7.5 0 0 0 68 62H30C13 62 0 49 0 32C0 14 15 0 36 0Z"/><path fill="#86aaff" d="M145 52L160 37 175 52 160 67Z"/></svg>`
const spark = '<svg viewBox="0 0 64 64"><path d="M32 1v62M1 32h62M10 10l44 44M54 10 10 54" stroke="currentColor" stroke-width="10"/></svg>'
const portrait = `<img class="portrait" src="${file('tools/portrait.webp')}">`
const head = `<!doctype html><meta charset="utf-8"><style>${style}</style>`
const card = (copy, art, kind = '') => `${head}<body class="${kind}">${art}${mark}<div class="copy">${copy}</div>`

/** How each project's picture sits on its card, so its most telling part stays readable at feed size. */
const art = {
  spectrumx: 'left:570px;top:96px;width:900px;height:506px;object-position:left',
  vitapulse: 'left:552px;top:86px;width:620px;height:450px',
  spiralflow: 'left:528px;top:128px;width:640px;height:360px',
  tempbid: 'left:548px;top:44px;width:654px;height:542px',
  'document-search': 'left:560px;top:78px;width:610px;height:476px;object-position:right',
  minim: 'left:570px;top:92px;width:830px;height:466px;object-position:left',
}
const picture = project => (project.figure ?? project).src

const cards = {
  'sadra-khosravi': card(
    `<h1>${site.givenName}${spark}<br>${site.familyName}</h1><p>${site.jobTitle}</p><small>Vancouver, Canada</small>`,
    portrait, 'person'),
  portrait: `${head}<body class="alone">${portrait}`,
  work: card(
    `<h1>Work</h1><p>Software and websites I’ve built</p><small>${site.name}</small>`,
    projects.filter(({ phones }) => !phones).map((project, i) =>
      `<img class="screen" src="${file('static' + picture(project))}" style="left:${560 + (i % 2) * 356}px;top:${[92, -28][i % 2] + Math.floor(i / 2) * 330}px;width:332px;height:306px;object-position:${['left', 'center', 'right', 'left'][i]}">`).join('')),
  ...Object.fromEntries(projects.map(project => [project.id, card(
    `<h1>${escape(project.name)}</h1><p>${escape(project.summary[0].toUpperCase() + project.summary.slice(1))}</p><small>${site.name}</small>`,
    `<img class="${project.phones ? 'cutout' : 'screen'}" src="${file('static' + picture(project))}" style="${art[project.id]}">`)])),
}

const temp = mkdtempSync(join(tmpdir(), 'cards-'))
for (const [name, html] of Object.entries(cards)) {
  const page = join(temp, `${name}.html`), png = join(temp, `${name}.png`)
  writeFileSync(page, html)
  execFileSync(chrome, ['--headless', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files', `--window-size=1200,${name === 'portrait' ? 1200 : 630}`, `--screenshot=${png}`, `file://${page}`], { stdio: 'ignore' })
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', new URL(`../static/og/${name}.jpg`, import.meta.url).pathname], { stdio: 'ignore' })
}
rmSync(temp, { recursive: true })
