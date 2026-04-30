# BIO 40A — Chapter 4 (Tissues) — Web Edition

Static study companion for **Chapter 4: The Tissue Level of Organization**, covering germ layers, the four tissue types (epithelial, connective, muscle, nervous), and tissue membranes. Built to mirror the iOS BIO 40A Study Companion's Chapter 4 hub, but as a public-friendly web app for non-iOS users.

**Live demo (after deploying):** `https://<your-github-username>.github.io/bio40a-ch4-web/`

## What's inside

- **Read by Section** — All 6 sections of Chapter 4 with **52 inline retention-check cards** dropped between paragraphs. Concept questions test recall right after a topic is introduced; slide-ID questions challenge you to identify tissues at the moment they're discussed.
- **Tissue ID Quiz** — 10-question round, random slide → 4-choice "what is this?", scored with a revisit list at the end.
- **Speed Match** — Pair 4 slides with their tissue names against the clock.
- **Slide Gallery** — Browse-mode reference of every covered tissue with key features.

No build step, no dependencies — vanilla HTML / CSS / ES modules.

## Image coverage

✅ **All 28 slide-ID checkpoints have images.** The bundle is a mix of:
- **OpenStax A&P 2e (CC BY 4.0)** — cropped panels for the three muscle types, three cartilage types, white adipose, reticular CT, blood smear, dorsal root ganglion, peripheral nerve. Plus all the textbook content in `data/ch04.json`.
- **Wikimedia Commons** — CC0 / CC BY / CC BY-SA / public domain micrographs for the rest (epithelial types, mast cells, areolar, dense CT, bone, brown adipose, mucous CT, neuron Golgi, transitional epithelium, etc.).

Per-image attribution + license + source URL is recorded in `data/histology_slides.json`. Tap any tile in the **Slide Gallery** to see it.

## Project layout

```
bio40a-ch4-web/
├── index.html              Hub landing
├── reader.html             Section reader with inline checkpoints
├── tissue-id.html          10-question tissue-ID round
├── match.html              Speed-match pairing game
├── gallery.html            Reference gallery
├── styles.css              All styling (light + dark mode)
├── js/
│   ├── app.js              Shared utilities (loadJSON, shuffle, DOM helpers)
│   ├── reader.js
│   ├── tissue-id.js
│   ├── match.js
│   └── gallery.js
├── data/
│   ├── ch04.json                 Textbook content (OpenStax A&P 2e, CC BY 4.0)
│   ├── ch04_checkpoints.json     52 retention-check questions
│   └── histology_slides.json     Slide manifest with attribution per image
├── images/                       Tissue micrographs (CC BY 4.0)
└── README.md
```

## Run locally

```bash
cd bio40a-ch4-web
python3 -m http.server 8765
open http://localhost:8765
```

Any static file server works — Python's `http.server`, `npx serve`, etc. ES modules require a real HTTP origin (won't work via `file://`).

## Deploy to GitHub Pages

1. Create a new repo on GitHub (e.g. `bio40a-ch4-web`).
2. Push the contents of this folder to `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial Chapter 4 web edition"
   git branch -M main
   git remote add origin git@github.com:<your-username>/bio40a-ch4-web.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save.**
4. Wait ~1 minute. Site goes live at `https://<your-username>.github.io/bio40a-ch4-web/`.

That's it — pure static, no build pipeline, no env vars.

## Editing content

- **Add or revise checkpoints**: edit `data/ch04_checkpoints.json`. Each checkpoint has `afterParagraph` (where it's inserted in the reader), `type` (`mcq` or `slide`), `question`, `choices`, `correctAnswer` (0-indexed), `explanation`, and optional `slideId`.
- **Add new tissue images**: drop a PNG into `images/` matching the `image` field of an entry in `histology_slides.json`, then flip that entry's `hasImage` to `true` and update `attribution` + `sourceURL`. The quiz/match pool will pick it up on next load.
- **Add a new section's checkpoints**: add a new `{sectionID, checkpoints: [...]}` group to `ch04_checkpoints.json`.

## License & attribution

- **Text content** in `data/ch04.json` is adapted from OpenStax *Anatomy & Physiology 2e* (CC BY 4.0).
- **Histology images** in `images/` are cropped/derived from OpenStax A&P 2e figures (CC BY 4.0). Per-image attribution lives in `data/histology_slides.json`.
- **Code** (HTML/CSS/JS) is MIT.
- This is a personal study tool. Not affiliated with OpenStax, Foothill College, or the BIO 40A course.
