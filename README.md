# apixonn.com

The marketing site for **ApixONN ERP**: one system for finance, HR and payroll, projects, inventory, property and sales, in Arabic and English.

A plain **static site**: HTML, CSS and JavaScript served as they are. Only the two 3D films (home, comparison) have a build step, and their output is committed.

```
index.html            Home. English is in the HTML; Arabic is in assets/site.js, keyed by data-i18n
start.html            14-day ERP trial. Emailed confirmation links open start.html#verify=…, so never rename it
compare.html          Comparison with five other ERPs: a second 3D page, "Judge it like a pearl"
privacy.html          Privacy policy (English + Arabic)
assets/site.js        Shared by index and start: API addresses, language, live prices, demo form
assets/landing.css/js Home page only: styles, and the link between scrolling and the loom
assets/loom.js        Built from src/ (see below)
assets/compare.css/js  Comparison page only, on top of landing.css: styles, its Arabic text, the scale's sums
assets/pearl.js       Built from src/pearl.js and src/pearl-track.js (camera marks)
assets/logo/          Official logos. "light" files are for dark backgrounds, "dark" files for light ones
assets/posters/       Stills of each scene, for devices without 3D
assets/start-cloth.css  The trial page's colours, on top of site.css and start.css
src/                  Loom source: loom.js (engine), track.js (camera marks per section), sets.js (stock,
                      property, knot, people, banner, and the woven wipe), patterns.js (woven words,
                      chart, events), *.glsl.js (shaders)
```

## The idea

The page is one loom and has no product screenshots: the scenes explain the system. Departments are the lengthwise threads and a transaction is the blue thread that crosses them all. Indigo is used for that thread and nothing else on the page.

Scenes stay pinned while you scroll. A section with class `over` starts exactly where the last one ends, and the next 3D set is woven over the old one, so there is never an empty frame. Labels carry `data-fx` (how they appear) and optionally `data-seq="from,to"` (when, as fractions of the scene).

## The comparison page

Gulf pearl merchants tested pearls on red cloth with a sieve, a scale and a light. Each test is one question: what is built in (sieve), what it costs (scale), what the price leaves out (light). Blue is the cord and ApixONN.

The pearls that stay in the sieves are the grades in `G` in `assets/compare.js` (2 built in, 1 in part, 0 separate) and must match the table in `compare.html`. Rival prices are in `RIVAL` in the same file, with the date they were checked in the page's notes. Check both against the vendors' own sites before changing a claim. The scale says so when the other system is cheaper; keep it that way.

## Editing

Change English in the HTML and the same key in the `AR` object in `assets/site.js` (comparison page: the block at the top of `assets/compare.js`). Raise the `?v=` number wherever a changed CSS or JS file is linked (`assets/loom.js` is linked from `assets/landing.js`). Prices load live from the console; the numbers in the HTML are the fallback.

Rebuild after editing `src/` (for the comparison page, use `pearl` in place of `loom`):

```bash
npm i --no-save three@0.188 esbuild
npx esbuild src/loom.js --bundle --minify --format=esm --target=es2020 --legal-comments=none "--banner:js=/* Includes three.js, MIT License, (c) three.js authors */" --outfile=assets/loom.js
```

Add `?flat` to the address to see the version without 3D.

## Deploy

**GitHub Pages (recommended).** Repo → Settings → Pages → Source: `main` / root. The `CNAME` file points it at `apixonn.com`; add the DNS records GitHub shows (apex A records + `www` CNAME), then enable *Enforce HTTPS*. Free automatic TLS.

**Or any static host / Caddy `file_server`** — serve this folder as-is; no server code.

## Preview locally

```bash
python3 -m http.server 3000
# open http://localhost:3000   (the API accepts this address)
```
