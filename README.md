# S7VEN Website

Static website source for S7VEN.

<img src="assets/s7venW-logo.png" width="100%" alt="S7VEN - Your Private AI Companion">

## Structure

- `index.html` — page structure and content
- `css/style.css` — visual system, layout, and responsive styles
- `js/app.js` — hash navigation, mobile menu, theme switcher, and copy buttons
- `assets/` — website images and icons

## Preview

Open `index.html` in a browser. For local development, you can also run a static HTTP server from this directory:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000`.

## Deployment

Upload the contents of this folder to the root of the website repository (or copy the files into the existing website root). Configure the existing hosting provider to publish the repository's root directory.
