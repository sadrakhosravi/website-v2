# Sadra Khosravi

Personal portfolio built with Vite, vanilla JavaScript and WebGL 2. A single particle canvas follows the page from the portrait to the SK monogram.

## Local development

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints. Append `#impact` for Engineering Impact or `#factory` for the interactive software factory. Select a stage, use the left and right arrow keys, or choose **Play all**.

The homepage follows the device color scheme by default. Use the sun or moon in the header or Contact section to switch themes. Your choice is saved in this browser when local storage is available.

## Production

```sh
npm run build
npm run preview
```

Serve the contents of `dist/` at the root of a static host. The site respects reduced motion and uses still artwork when WebGL 2 is unavailable.
