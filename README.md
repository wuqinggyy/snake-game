# Neon Snake

Neon Snake is a polished browser-based Snake game built with plain HTML, CSS, and JavaScript. It runs as a static site, stores the high score in `localStorage`, and is ready for GitHub Pages deployment.

## Features

- Responsive layout for desktop and mobile browsers
- Keyboard controls with arrow keys or WASD
- Touch support with swipe gestures and on-screen controls
- Start, pause/resume, and restart controls
- Score tracking plus persistent high score
- Static site entry point via `index.html`

## Local use

Because this is a fully static site, you can open `index.html` directly in a browser. A local HTTP server is still recommended for a closer GitHub Pages-style check.

Example with Python 3:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## GitHub Pages deployment

1. Push this repository to GitHub.
2. In the repository settings, open `Pages`.
3. Set the source to deploy from the `main` branch.
4. Use the root folder (`/`) as the publish directory.
5. Save the settings and wait for GitHub Pages to publish the site.

Since all assets are relative and the app is fully static, no build step is required.

## Files

- `index.html`: page structure and UI
- `styles.css`: responsive visual design
- `script.js`: gameplay, controls, persistence, and rendering
- `favicon.svg`: simple branded icon
