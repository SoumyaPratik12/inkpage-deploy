# InkPage

**Your thoughts. Your handwriting. Your pages.**

InkPage SLC is a small browser-based writing app. Create a page, draw with a mouse, finger or stylus, add editable text, choose a paper style, and save or export your page.

## MVP scope

- Create, edit and delete pages.
- Draw with pen or erase strokes.
- Add editable keyboard text.
- Recognise handwritten lines on-device with TrOCR (first use downloads the model; subsequent use can reuse the browser cache).
- Undo and redo recent changes.
- Choose plain, lined, dotted or grid paper.
- Automatically save pages in this browser.
- Export the current page as PNG.

No account, backend, cloud database or paid infrastructure is required for this first version.

## Run

Open `index.html` in a modern browser, or serve the repository root using any static web server. The app uses only browser APIs and has no package installation or build step.

## Storage

Pages are saved in the browser's `localStorage`. They remain in the browser profile and device where they were created. Clearing browser data can remove them. Use **Export PNG** to keep a copy of a page.

## Files

- `index.html` — application structure
- `styles.css` — responsive styling
- `app.js` — drawing, page management, browser saving and PNG export

## Current status

SLC MVP implementation is on branch `feature/slc-web-mvp`. The public deployment repository contains the static site files under `site/`. GitHub Actions deploys this directory to GitHub Pages when changes are pushed to `main`.

## Handwriting recognition

Select the **Aa** toolbar control after drawing handwriting. InkPage loads the `Xenova/trocr-small-handwritten` model through Transformers.js, then recognises detected stroke lines in the browser. The first use requires an internet connection to download the model and runtime. Recognition is best-effort: handwriting style, image quality, spacing and overlapping strokes affect accuracy. Review and correct the inserted text; the original strokes remain on the page.

## Notebook templates

InkPage includes nine selectable notebook designs: Minimal Journal, Meeting Notes, Daily Planner, Pastel Journal, Vintage Paper, Bullet Journal, Dark Notebook, Luxury Ivory and Classic Leather Journal. The selected template is stored as page metadata alongside the existing strokes and text objects. Existing pages without template metadata open with the Minimal Journal design. The template selector changes the visual paper design while retaining the existing pen, eraser, text, selection, recognition and local browser storage features.
