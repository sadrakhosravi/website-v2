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

- `src/routes/+page.svelte` is the page. It renders the sections from `src/lib/components/` and starts the scripts in `src/lib/main.ts` once the page is mounted.
- `src/lib/` holds the canvas, shaders and section scripts. `src/lib/styles/` holds the stylesheets.
- `src/lib/site.ts` holds the production origin, title, description and profile details used by the page head, structured data, `robots.txt` and `sitemap.xml`. Change `origin` there if the site moves to another domain.
- `static/` is served as-is from the site root.

## Production

```sh
npm run build
npm run preview
```

The build prerenders every route to plain files in `dist/`, with Brotli and gzip copies next to each one. Serve the contents of `dist/` at the root of a static host. The site respects reduced motion and uses still artwork when WebGL 2 is unavailable.
