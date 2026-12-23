# apixonn.com

The marketing site for **ApixONN ERP**: one system for finance, HR and payroll, projects, inventory, property and sales, in Arabic and English.

A plain **static site**: HTML, CSS and JavaScript served as they are. Only the 3D films (home, comparison, pricing, finance, property, projects, stock, people, sales) have a build step, and their output is committed.

```
index.html            Home. English is in the HTML; Arabic is in assets/site.js, keyed by data-i18n
start.html            14-day ERP trial. Emailed confirmation links open start.html#verify=…, so never rename it
compare.html          Comparison with five other ERPs: a second 3D page, "Judge it like a pearl"
pricing.html          Prices: a third 3D page, "Pay by the palm"
finance.html          Finance module: a fourth 3D page, "Books on an even keel"
property.html         Property management: a 3D page, "Let it grow"
stock.html            Stock and purchasing: a fifth 3D page, "Every pot accounted for"
projects.html         Projects: a 3D page, "Build it like a wind tower"
sales.html            Clients and sales: a 3D page, "Eyes on the deal", a falcon's flight
people.html           People and payroll: a 3D page, "No one left behind"
privacy.html          Privacy policy (English + Arabic); Arabic in assets/privacy.js, styles in assets/privacy.css
sitemap.xml, robots.txt  For search engines. Add every new page to the sitemap
assets/site.js        Shared by index and start: API addresses, language, live prices, demo form
assets/landing.css/js Home page only: styles, and the link between scrolling and the loom
assets/loom.js        Built from src/ (see below)
assets/compare.css/js  Comparison page only, on top of landing.css: styles, its Arabic text, the scale's sums
assets/pearl.js       Built from src/pearl.js and src/pearl-track.js (camera marks)
assets/pricing.css/js  Pricing page only, on top of landing.css: styles, its Arabic text, the price sums
assets/falaj.js       Built from src/falaj.js and src/falaj-track.js (camera marks)
assets/finance.css/js  Finance page only, on top of landing.css: styles, its Arabic text, scene timing
assets/dhow.js        Built from src/dhow.js and src/dhow-track.js (camera marks)
assets/stock.css/js   Stock page only, on top of landing.css: styles, its Arabic text, scene timing
assets/souq.js        Built from src/souq.js and src/souq-track.js (camera marks)
assets/projects.css/js  Projects page only, on top of landing.css: styles, its Arabic text, labels tied to the scene
assets/sales.css/js   Clients and sales page only, on top of landing.css: styles, its Arabic text, labels tied to the scene
assets/falcon.js      Built from src/falcon.js, falcon-bird.js, falcon-land.js and falcon-track.js (camera marks)
assets/barjeel.js     Built from src/barjeel.js and src/barjeel-track.js (camera marks)
assets/people.css/js  People page only, on top of landing.css: styles, its Arabic text, the small controls
assets/caravan.js     Built from src/caravan.js, caravan-figures.js and caravan-track.js (camera marks)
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

## The pricing page

A falaj is an Omani channel that carries one spring to many gardens. One palm is one paid user, and each garden holds exactly the number of people its plan includes (`PLOTS` in `src/falaj-track.js`; change it if the included seats change). The camera follows the water through one day, from dawn to night. Prices, included people and companies load live into every `data-p` element; the page says so when a bigger plan costs the same or less. Employees who only use the portal are not paid seats in the ERP, which is what "The shade is free" says.

## The finance page

One voyage of a Gulf trading dhow is one year in the books: load the cargo (quotation to invoice), trim the ship (both sides of an entry), boats alongside (entries from other teams), the reflection (bank reconciliation), the depth under the keel (budget), a fleet (several companies and currencies), the harbour chain (approvals), the stars (reports) and the voyage home (year-end close). In Arabic the whole sea is mirrored.

Every claim was checked against the ERP code on 2026-12-23. Don't add bank feeds, live exchange rates, e-invoicing, tax filing or automatic closing: the ERP does not do them, and "Before you sail" says so where it matters.

## The property page

`property.html`: a desert rose crystal, where each blade is a home or a shop. Files: `assets/property.css/js`, and `assets/rose.js` built from `src/rose.js` and `src/rose-track.js` (camera marks). The crystal grows, one home is let, its cheques are laid out and one bounces, the deposit is sealed in water, a crack is repaired, then rain turns the salt flat into a mirror: rent above, cost below. Blue is used only for the deposit. The page says rent invoices are drafted with one click, not sent on their own, and names no plan, because no plan includes Property by default. Change those lines if the ERP changes.

## The stock page

A Gulf souq wakes up, lane by lane, and the visitor follows one set of coffee pots through it: 10 already in the store, 32 ordered, 2 refused, 30 taken in. The numbers must keep adding up from scene to scene: 10 at QAR 60 and 30 at QAR 80 average 75; QAR 200 of freight makes it 80; 40 pots are worth QAR 3,200; 12 move to the second store; the count finds one missing; an invoice takes 6. Pot positions are in `LAY` and camera marks in `src/souq-track.js` (portrait screens use the `tall` values). The page has its own Arabic stills (`k-*-ar-*.webp`), because the signs carry text and can't be mirrored. Only claim what the ERP does: one average cost per company, shelf labels without quantities, no batch or serial numbers.

## The clients and sales page

A visitor flies with a falcon: the hood comes off, it spots a camp far away (a lead), reads the ground (the client), circles closer (deal stages), dives and waits in mid-air for a yes (quotation and discount approval), comes back to the glove (the sale), then flies again next morning (follow-ups). It comes back to a lure, never to prey: customers must not look like prey. The tower and the boat that appear at the end are the projects and finance pages. `SIGHT.near` in `src/falcon-track.js` must match the first mark of `ground`, so the lens opens into the next scene without a jump. Not claimed, because the ERP doesn't do it: a forecast screen, emailing quotations, e-signature, importing clients.

## The projects page

A barjeel is a Gulf wind tower. It comes apart into its stones, the stones lie down as a timeline, are set back as approved hours, are measured against a cord (the budget), pay level by level, and at the top the wind arrives (the profit). The sky stays hot until then and cool after. The loads on the baskets are `LOADS` in `src/barjeel-track.js` and `LOAD` in `assets/projects.js`: keep them the same. Names and figures are examples and the page says so. Not claimed, because the ERP doesn't do it: leave changing who is free, spending blocked over budget, late-task reminders, project templates, files or client access.

## The people and payroll page

A caravan walks one month across the desert, from the new moon to pay day; the moon on screen and in the chapter list shows the day. Each scene is one part of People and Payroll: joining, attendance, leave, approvals, the portal, KPIs, the payslip, pay day, end of service. `people.html` is the page, `assets/people.css` and `assets/people.js` are its styles, controls and Arabic text, and `src/caravan*.js` builds to `assets/caravan.js` (use `caravan` in place of `loom` below). Camera and story timing are in `src/caravan-track.js`; the camels, riders and stars are all made in code. Stills for the version without 3D are in `assets/posters/people/`.

The leave rule counts (4, 5, 6, 7 days) and the payslip lines per country must match the ERP. Payroll starts at the Business plan; check the plan lists against the pricing page before changing them.

## Editing

Change English in the HTML and the same key in the `AR` object in `assets/site.js` (comparison page: the block at the top of `assets/compare.js`; stock page: `assets/stock.js`). Raise the `?v=` number wherever a changed CSS or JS file is linked (`assets/loom.js` is linked from `assets/landing.js`). Prices load live from the console; the numbers in the HTML are the fallback.

Rebuild after editing `src/` (for the comparison page, use `pearl` in place of `loom`; for the pricing page, `falaj`; for the finance page, `dhow`; for the stock page, `souq`):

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
