# Sadra Khosravi

Personal portfolio built with SvelteKit, TypeScript and WebGL 2. A single particle canvas follows the page from the portrait to the SK monogram.

## Local development

Use Node.js 22.17 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints. Append `#impact` for Engineering Impact or `#factory` for the interactive software factory. Select a stage, use the left and right arrow keys, or choose **Play all**.

The homepage follows the device color scheme by default. Use the sun or moon in the header or Contact section to switch themes. Your choice is saved in this browser when local storage is available.

Run `npm run check` to type-check the TypeScript and Svelte files.

## Layout

- `src/routes/+layout.svelte` loads the stylesheets from `src/lib/styles/`, renders the icon sprite and follows the theme. `src/routes/+page.svelte` renders the page head, the particle canvas, the sections and the dialogs.
- `src/routes/work/[id]/` is a case study for each project at `/work/<id>/`, built from its entry in `projects.ts` and styled by `src/lib/styles/project.css`. The optional fields `link`, `steps`, `figure` and `results` add a button, How it works, its drawing and Results. The first four projects are the home page's showcase; the rest appear in its More case studies section. A new project also needs a share card (see `tools/` below), and every screenshot and drawing needs copies 800 and 1200 pixels wide (where it is wider than that) next to it, which phones load instead: `npx sharp-cli -i static/projects/<name>.webp -o static/projects/<name>-800.webp resize 800`. Links between it and the home page load the whole page, because the particle engine keeps its listeners for the life of the document.
- `src/lib/components/` holds the Svelte components: `layout/` (head, icon sprite, canvas), `sections/`, `dialogs/` and reusable `ui/` pieces. Each component owns the behaviour of its own markup.
- `src/lib/attachments/` holds Svelte attachments: `offscreen` pauses an element's CSS animations while it is outside the viewport.
- `src/lib/content/` holds the data several files share: `site.ts` has the production origin, title, description, profile details and social links used by the page, structured data, `robots.txt` and `sitemap.xml`. Change `origin` there if the site moves to another domain. `navigation.ts` has the nav links and `projects.ts` the projects, the copy for their pages and the All projects lists. The rest of the copy lives in the section components.
- `src/lib/state/` holds state that several components share: theme and motion preferences, open dialogs, the selected project and the factory stage.
- `src/lib/sculpture/` is the WebGL 2 particle engine and its still fallback, with the point clouds in `shapes/` and the GLSL in `shaders/`. A module worker (`particles.worker.ts`) first checks that WebGL runs on a real GPU, then generates the point clouds, and `mountSculpture()` resolves to a small controller once they arrive. Without WebGL, or with only software WebGL, the worker also draws the still artwork, so the page itself never does the slow part.
- `static/` is served as-is from the site root.
- `tools/share-cards.js` draws the 1200x630 share cards in `static/og/` from the names, summaries and screenshots above, and `portrait.jpg`, the picture without text that search engines get. Run `npm run cards` (macOS with Google Chrome) after one of them changes, and place a new project's picture in its `art` list. `tools/portrait.webp` is the home page's particle portrait.

## Production

```sh
npm run build
npm run preview
```

The build prerenders every route to plain files in `dist/`, with Brotli and gzip copies next to each one. Serve the contents of `dist/` at the root of a static host. The site respects reduced motion and uses still artwork when WebGL 2 is unavailable or runs without a GPU.
