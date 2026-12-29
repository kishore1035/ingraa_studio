# INGRAA STUDIO Mobile-First IRL Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform `ingraa_studio` into a fast, mobile-first IRL scan hub with effortless dual-surface contact, an expanded studio introduction with guarded placeholders and upcoming photo slots, modern smooth GPU-friendly scrolling, and verified WCAG AA accessibility across Obsidian and Alabaster themes.

**Architecture:** Preserve the zero-build static stack (`index.html`, `styles.css`, `script.js`, `assets/`), extracting pure data/configuration and stateless formatters/validators into a shared zero-dependency UMD module (`studio-core.js`) so `node --test` can execute real TDD unit tests while `<script defer>` loads cleanly in browsers over `file://` or static HTTP. Each user point (Points 2 through 7) maps to focused tasks with atomic commits.

**Tech Stack:** Semantic HTML5, Vanilla CSS3 (custom properties, CSS Grid/Flexbox, scroll-snap, `clamp()`, `dvh`), Vanilla ES2022 JS (`IntersectionObserver`, `requestAnimationFrame`, Web Share API, vCard 3.0 Blob download), Node 24 (`node --test`), Python (`contrast-check.py`, `http.server`), Headless Browser / Playwright verification.

**Spec:** [2026-12-29-ingraa-mobile-irl-design.md](file:///C:/Users/pkish/ingraa_studio/docs/superpowers/specs/2026-12-29-ingraa-mobile-irl-design.md)

## Global Constraints

- Zero build tools, bundlers, or external runtime JS frameworks; static files load cleanly via HTTP or `file://`.
- Zero em dashes (`—`) anywhere in HTML copy, CSS comments, or JS strings (`antislop` R-02).
- `backdrop-filter` capped strictly at max 2 chrome layers (floating nav/dock and modal/drawer overlay); no infinite ambient orb or pulse loops (`R-01`, `R-07`, `R-10`, `R-19`).
- Every foreground/background text pairing >= 4.5:1 normal text / >= 3:1 large text & UI controls in both `obsidian` and `alabaster` themes (`R-25`, `R-34`).
- All interactive tap targets >= 44x44px with >= 8px gap; mobile inputs >= 16px font size (`R-03`, `R-39`).
- Every `<img>` has explicit `width` and `height` attributes; hero image (`assets/art-hero.jpg`) is `864x1152`, eager, and `fetchpriority="high"` (`R-40`).
- Unprovided `STUDIO_CONFIG` contact/bio/photo fields stay `null` and render guarded `[PLACEHOLDER]` states (`aria-disabled="true"`) rather than firing broken `mailto:`/`tel:` links (`R-23`, `R-26`, `R-38`).
- Each task produces an independently verified deliverable and its own atomic git commit.

## Review Focus

- **Unconfigured placeholder triggers:** Tapping disabled `Email`/`WhatsApp`/`Call` or submitting an inquiry when `STUDIO_CONFIG.email === null` must never navigate to `mailto:null` or `tel:null`, while keeping `Copy Inquiry Brief` and `.vcf` download working cleanly (pinned in Tasks 1 & 5).
- **Mobile 375px overflow & fixed dock overlap:** Long coordinates, filter pills, or footer items at `320px-375px` must keep `document.documentElement.scrollWidth <= window.innerWidth`, and `.mobile-bottom-dock` must never cover footer links or active form inputs (pinned in Tasks 2, 5 & 7).
- **Touch-only gallery & Lightbox swipe traps:** Touch users must see captions in `Account Grid` (`view-grid`) without hover, swipe horizontally in `#lightboxModal`, and open `#art=ig-003` directly from a scanned/shared URL hash (pinned in Task 3).
- **Keyboard focus escape & nested card click conflict:** Clicking a gallery card's bookmark button must not open `#lightboxModal`, and opening `#lightboxModal` or `#inquiryDrawer` must trap `Tab`, close on `Escape`, and restore focus to the opener (pinned in Tasks 3 & 5).
- **Theme contrast parity & reduced-motion visibility:** Switching between `obsidian` and `alabaster` must keep all soft/muted text, borders, inputs, and alerts legible, and `prefers-reduced-motion: reduce` must show all `.reveal` elements immediately at opacity 1 (pinned in Tasks 1, 6 & 7).

---

### Task 1: Core Data Registry, Guarded Helpers & Contrast Tokens (Foundation for Points 2, 3, 4, 6, 7)

**Files:**
- Create: `studio-core.js`
- Create: `tests/studio-core.test.mjs`
- Modify: `styles.css:1-265,2330-2368`
- Test: `tests/studio-core.test.mjs`

**Interfaces:**
- Produces in `studio-core.js` (`window.INGRAA_CORE` / `module.exports`):
  - `STUDIO_CONFIG`: `{ name, tagline, handle, instagramUrl, locationLabel, email, whatsapp, phone, address, hours, founderBio, studioPhoto, disciplineSummary }` (nullable placeholders default to `null`)
  - `ARTWORKS`: array of 6 artwork objects with `id, code, title, category, categoryLabel, year, medium, dimensions, edition, image, imageWidth, imageHeight, alt, span, aspect, note` (zero em dashes)
  - `ARCH_PROJECTS`: array of 4 architecture objects with `id, index, code, title, shortTitle, typology, status, area, year, location, structure, coords, image, imageWidth, imageHeight, crop, alt, brief, materials, cadSvg` (zero em dashes)
  - `validateInquiryInput({ name, email, message }) -> { valid: boolean, error: string, fields: { name: boolean, email: boolean, message: boolean } }`
  - `buildInquiryBrief({ discipline, reference, name, email, message, intent }) -> string`
  - `buildInquiryMailto(studioEmail: string | null, payload: object) -> string | null`
  - `buildVCard(config: object, pageUrl: string) -> string`
  - `parseDeepLinkHash(hash: string) -> { type: 'art' | 'arch' | null, id: string | null }`
  - `formatSolarMetrics(hourDecimal: number) -> { timeLabel: string, altDeg: number, azDeg: number, beamX: number, beamOpacity: string, angle: number, darkAlpha: string }`

- [ ] **Step 1: Write failing unit tests in `tests/studio-core.test.mjs`**

Test all pure helpers:
1. `validateInquiryInput` rejects empty name, malformed email, empty message (flags exact fields), and accepts valid payload.
2. `buildInquiryMailto` returns `null` when `studioEmail` is `null` or empty, and returns a properly encoded `mailto:` URI with subject + brief when configured.
3. `buildVCard` produces valid `BEGIN:VCARD` / `VERSION:3.0` / `FN:INGRAA STUDIO` / `URL:` lines, omits empty `EMAIL`/`TEL`/`ADR` when null, and includes them when populated.
4. `parseDeepLinkHash` resolves `#art=ig-002` -> `{ type: 'art', id: 'ig-002' }`, `#arch=ar-03` -> `{ type: 'arch', id: 'ar-03' }`, and unknown hashes to `{ type: null, id: null }`.
5. `STUDIO_CONFIG`, `ARTWORKS`, and `ARCH_PROJECTS` contain zero em dashes (`\u2014`) and every media item has positive numeric `imageWidth` and `imageHeight`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/studio-core.test.mjs`
Expected: FAIL with `Cannot find module '../studio-core.js'`.

- [ ] **Step 3: Implement `studio-core.js`**

Write the UMD-exported module (`STUDIO_CONFIG`, cleaned `ARTWORKS` & `ARCH_PROJECTS` with exact `imageWidth`/`imageHeight` dimensions from `assets/*.jpg`, and pure helper functions). Remove all `\u2014` em dashes from `alt`, `note`, `brief`, and SVG axis labels.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/studio-core.test.mjs`
Expected: PASS (all unit assertions green).

- [ ] **Step 5: Update `styles.css` base tokens, contrast, cursor layer & ambient stage**

Modify `styles.css`:
- Update `--fg-muted` and `--fg-soft` in `:root` (`#B0B0B6`, `#95959D`) and `html[data-theme="alabaster"]` (`#525259`, `#5C5C64`), and replace translucent `--glass-bg` card backgrounds with solid elevated surface variables (`--surface-card: #111114` / `#FFFFFF`, `--surface-sub: #18181c` / `#EBEBEF`) so only `.glass-nav`, `.mobile-bottom-dock`, and `.modal-backdrop`/`.drawer-backdrop` use `backdrop-filter`.
- Add pointer-cursor base CSS layer (`a[href], button, summary, select, label[for], [role="button"], input[type="range"] { cursor: pointer; }`, `:disabled, [aria-disabled="true"] { cursor: not-allowed; }`) and high-contrast `:focus-visible` outline (`2px solid var(--fg); outline-offset: 3px;`).
- Remove `.orb`, `.orb-1..3`, `@keyframes driftA/driftB`, `.grid-veil`, `.pulse-dot`, `@keyframes pulseSoft`, `.scroll-line::after`, `@keyframes scanLine`.

- [ ] **Step 6: Verify contrast ratios with `contrast-check.py`**

Run:
`python C:\Users\pkish\.agents\skills\antislop-human\contrast-check.py "#95959D" "#050506"; python C:\Users\pkish\.agents\skills\antislop-human\contrast-check.py "#95959D" "#111114"; python C:\Users\pkish\.agents\skills\antislop-human\contrast-check.py "#5C5C64" "#F3F3F5"; python C:\Users\pkish\.agents\skills\antislop-human\contrast-check.py "#5C5C64" "#FFFFFF"`
Expected: All 4 return `normal text (4.5:1): PASS`.

- [ ] **Step 7: Commit Task 1**

```bash
git add studio-core.js tests/studio-core.test.mjs styles.css
git commit -m "refactor(core): add STUDIO_CONFIG helpers, contrast tokens, and remove blur/orb bloat"
```

---

### Task 2: Mobile-First Top Bar, Thumb Dock & IRL Hero (Points 3 & 7)

**Files:**
- Modify: `index.html:1-155`
- Modify: `styles.css:260-810` (nav, hero, mobile dock, 3-breakpoint responsive rules)
- Modify: `script.js` (wire mobile Share button, remove `mobileDrawer`/`liveClock`, keep theme toggle and section spy synced across top nav + bottom dock)
- Create: `tests/dom-contract.test.mjs`

**Interfaces:**
- HTML landmarks & hooks:
  - `<a href="#mainContent" class="skip-link">Skip to main content</a>`
  - `<div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>`
  - `#siteHeader` single-row nav with `#themeToggle` (`44x44px`), `#mobileShareBtn` (`44x44px`, visible `<= 860px`), `#openInquiryBtn` (visible `> 860px`), `.nav-links` without `role="tablist"` (links for `#collection`, `#studio`, `#architecture`, `#contact`)
  - `<nav class="mobile-bottom-dock" id="mobileBottomDock" aria-label="Mobile section navigation">` with 4 `<a href>` items (`#collection`, `#studio`, `#architecture`, `#contact`), each `>= 44px` height, SVG icons (`aria-hidden="true"`), visible label
  - Hero image `<img src="assets/art-hero.jpg" width="864" height="1152" fetchpriority="high" loading="eager" ... />`

- [ ] **Step 1: Add failing DOM contract tests in `tests/dom-contract.test.mjs`**

Parse `index.html` with Node regex/DOM assertions verifying:
1. `<a href="#mainContent" class="skip-link">` exists and `<main id="mainContent">` exists.
2. `.nav-links` does not use `role="tablist"` around `<a>` links, and `#mobileMenuBtn` / `#mobileDrawer` are removed.
3. `#mobileBottomDock` contains links to `#collection`, `#studio`, `#architecture`, `#contact`, and every target ID exists in `index.html`.
4. Hero image `assets/art-hero.jpg` has `width="864"`, `height="1152"`, `fetchpriority="high"`, and does NOT have `loading="lazy"`.
5. Zero em dashes (`\u2014`) exist in `index.html`.

- [ ] **Step 2: Run DOM contract test to verify it fails**

Run: `node --test tests/dom-contract.test.mjs`
Expected: FAIL on missing skip link, `#mobileBottomDock`, `fetchpriority="high"`, and existing em dashes.

- [ ] **Step 3: Update `index.html` header, bottom dock, and compact IRL hero**

Edit `index.html`:
- Remove em dashes from `<title>` and `<meta name="description">`; add `defer` to `<script defer src="studio-core.js"></script>` and `<script defer src="script.js"></script>`.
- Add skip link and `#scrollProgress` progress track.
- Clean `.glass-nav`: keep brand link, 4 desktop section links (`Art`, `About`, `Architecture`, `Contact`, no `role="tablist"`), `44x44px` `#themeToggle`, `44x44px` `#mobileShareBtn` (hidden on desktop, visible on mobile `<= 860px`), and desktop `#openInquiryBtn`. Remove `#mobileMenuBtn` and `#mobileDrawer`.
- Compact Hero (`#top`): remove `.hero-meta-bar` (`EDITION 2026 / clock`), `.chip-top-right` pulsing pill, `.scroll-cue` animated line, and `01 Silent Palette` filler stat (keep dynamic counts for `Plates` and `Spaces` cleanly integrated or streamlined). Place `Fine Art & Spatial Architecture`, `<h1>INGRAA STUDIO</h1>`, IRL intro paragraph, and `44px+` buttons (`Explore Works`, `Contact Studio`) above or beside the hero frame with explicit `width="864" height="1152" fetchpriority="high"`.
- Add `#mobileBottomDock` fixed bottom nav (`Works`, `About`, `Arch`, `Contact`).

- [ ] **Step 4: Style slim top bar, safe-area bottom thumb dock, compact mobile hero & 3-breakpoint reflow in `styles.css`**

Update `styles.css`:
- Remove `min-height: 100svh` lock on `.hero` (`min-height: auto` below `1040px`, balanced desktop spacing above `1040px`) and scale padding/typography fluidly with `clamp()` across phone (`< 640px`), tablet (`640px - 1040px`), and desktop (`> 1040px`).
- Style `.mobile-bottom-dock` (`display: none` above `860px`; `display: grid; grid-template-columns: repeat(4, minmax(0, 1fr))` at `<= 860px` with `padding-bottom: max(8px, env(safe-area-inset-bottom))`, `backdrop-filter: blur(22px)`, `>= 44px` items, `3:1` active indicator). Add matching `padding-bottom` on `body` at `<= 860px` so footer/inputs never hide behind the dock.
- Set `scroll-margin-top: 84px` on `section[id]` and `overflow-x: clip` on `html, body`.

- [ ] **Step 5: Update `script.js` navigation sync and native Share handler**

In `script.js`, consume `window.INGRAA_CORE`, remove dead references to `mobileMenuBtn`, `mobileDrawer`, and `liveClock`, bind `#mobileShareBtn` to shared `shareStudio()`, and update `IntersectionObserver` to highlight both `.nav-link` and `.dock-link` active states.

- [ ] **Step 6: Verify tests pass**

Run: `node --test tests/studio-core.test.mjs tests/dom-contract.test.mjs`
Expected: PASS (Task 1 + Task 2 assertions green).

- [ ] **Step 7: Commit Task 2**

```bash
git add index.html styles.css script.js tests/dom-contract.test.mjs
git commit -m "feat(mobile): add thumb-zone bottom dock, slim header, and compact IRL hero"
```

---

### Task 3: Touch-First Art Collection, Swipeable Lightbox & Deep Links (Points 3 & 7)

**Files:**
- Modify: `index.html:145-225,440-505` (Collection & Lightbox markup)
- Modify: `styles.css` (Gallery card button separation, touch `view-grid` captions, mobile filter snap rail, 44px targets, 2-col tablet reflow)
- Modify: `script.js` (Render valid card triggers, swipe gesture in Lightbox, focus trap on Lightbox, hash deep-linking `#art=...` & `#arch=...`)
- Modify: `tests/dom-contract.test.mjs`

**Interfaces:**
- Gallery card DOM:
  - `<article class="art-card" data-span="..." data-aspect="...">`
  - Inside `.art-img-box`: `<button type="button" class="art-card-trigger" data-open-art="${idx}" aria-label="Open ${art.title} (${art.code})">` wrapping `<img width="${art.imageWidth}" height="${art.imageHeight}" loading="lazy" ... />`
  - Sibling inside `.art-img-box`: `<button type="button" class="card-save-btn" data-save-id="${art.id}" ...>` (`44x44px` touch area)
- Lightbox swipe & focus trap:
  - `trapFocus(modalEl, onClose)` returning cleanup function called on close and restoring focus to `lastFocusedTrigger`.

- [ ] **Step 1: Add gallery accessibility & Lightbox contract assertions to `tests/dom-contract.test.mjs`**

Assert:
1. `.filter-bar` does not place unroled buttons inside `role="tablist"` (uses `role="group"` with `aria-pressed` on each `.filter-pill`).
2. Lightbox controls (`#closeLightboxBtn`, `#lbPrevBtn`, `#lbNextBtn`, `#lbSaveBtn`) exist and have accessible labels; `#lightboxImg` carries `width` and `height` fallback dimensions or `aspect-ratio` styling.
3. No `.art-card` markup template in `script.js` uses `role="button"` wrapping a nested `<button>`.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `node --test tests/dom-contract.test.mjs`
Expected: FAIL on `.filter-bar` role and nested button pattern in `script.js`.

- [ ] **Step 3: Update `index.html`, `styles.css`, and `script.js` for touch-first Gallery & Swipeable Lightbox**

- In `index.html`: change `.filter-bar` `role="tablist"` to `role="group"` with `aria-pressed`; add subtle swipe hint text for mobile inside `#lightboxModal`; update `#worksCount` dynamically from `ARTWORKS.length`.
- In `script.js`:
  - Rewrite `renderGallery()` so `<article class="art-card">` is a clean container, `<button type="button" class="art-card-trigger" data-open-art="...">` wraps the image and metadata (no nested interactive elements!), and `.card-save-btn` is a sibling `<button>` with `stopPropagation()`.
  - Update filter buttons `aria-pressed` state cleanly on filter changes and resets.
  - Add pointer/touch swipe detection on `#lightboxMedia` (`pointerdown`/`pointerup` or `touchstart`/`touchend` horizontal swipe >= 48px triggers Prev/Next without blocking vertical scroll).
  - Add `trapFocus()` + focus restore when opening/closing `#lightboxModal`.
  - Add `applyInitialDeepLink()` on load and `hashchange` listener supporting `#art=<id>` and `#arch=<id>`.
- In `styles.css`:
  - Make `.art-card-trigger` full-card transparent reset button (`display: block; width: 100%; text-align: left; background: none; border: 0; padding: 0;`).
  - Enforce `min-width: 44px; min-height: 44px` on `.card-save-btn`, `.filter-pill`, `.view-btn`, `.lb-nav`, `#closeLightboxBtn`, `.save-chip`, with `>= 8px` gaps.
  - In `.view-grid`: on touch devices (`@media (hover: none), (max-width: 860px)`), keep `.art-card-meta` permanently visible below/at bottom with high-contrast scrim instead of `opacity: 0` hover-only reveal.
  - On `<= 640px`, style `.filter-bar` as a smooth horizontal `scroll-snap-type: x proximity` rail (`flex-wrap: nowrap; overflow-x: auto;`) with clean padding; at `640px - 1040px`, flow 2-col `.view-plates` and 3-col `.view-grid`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/studio-core.test.mjs tests/dom-contract.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit Task 3**

```bash
git add index.html styles.css script.js tests/dom-contract.test.mjs
git commit -m "feat(gallery): make art cards accessible, touch-first, and add swipeable deep-link lightbox"
```

---

### Task 4: Expanded About, Practice Intro, Disciplines, Process & Photo Slots (Point 4)

**Files:**
- Modify: `index.html:225-315` (`#studio` section)
- Modify: `styles.css` (About intro layout, 4:5 studio photo slot & placeholder frame, 2-col Two Disciplines, 4-stage workflow rows, responsive Ledger)
- Modify: `script.js` (Hydrate studio intro bio, metadata, and `studioPhoto` slot vs `[STUDIO PHOTO SLOT: UPCOMING]` placeholder from `STUDIO_CONFIG`)
- Modify: `tests/dom-contract.test.mjs`

**Interfaces:**
- DOM hooks in `#studio`:
  - `#studioIntroLead`, `#studioFounderNote`, `#studioMetaLocation`, `#studioMetaHours`, `#studioPhotoSlot` (renders `<img src="..." width="864" height="1080">` if `STUDIO_CONFIG.studioPhoto` is set, or accessible geometric architectural placeholder block `[STUDIO PHOTO SLOT: UPCOMING]` when `null`).

- [ ] **Step 1: Add `#studio` structure & zero-pillar-template assertions in `tests/dom-contract.test.mjs`**

Assert:
1. `#studio` contains `#studioPhotoSlot`, `.disciplines-grid` (2 items: Fine Art & Spatial Architecture), `.process-list` (4 workflow rows), and `.ledger`.
2. Legacy `.studio-pillars` 3-card grid is completely removed.
3. Zero em dashes (`\u2014`) exist in the updated `#studio` markup.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `node --test tests/dom-contract.test.mjs`
Expected: FAIL on missing `#studioPhotoSlot`, `.disciplines-grid`, `.process-list`, and presence of `.studio-pillars`.

- [ ] **Step 3: Build expanded About & Practice section in `index.html`, `styles.css`, and `script.js`**

- In `index.html`: replace `#studio` with:
  1. Intro grid: Practice introduction + `STUDIO_CONFIG`-hydrated founder/practice placeholder + City/Hours metadata row + aspect-locked `4:5` `#studioPhotoSlot` ready for upcoming photos.
  2. Two Disciplines (`Division I: Fine Art & Editions` and `Division II: Spatial Architecture`) in a 2-column grid (1-col on `< 640px`, 2-col on `>= 640px`).
  3. 4-stage Acquisition & Commission Flow (`.process-list` editorial rows `01` to `04`).
  4. Existing Exhibitions & Monographs Ledger (zero em dashes).
- In `script.js`: write `renderStudioAbout()` hydrating `#studioFounderNote`, `#studioMetaLocation`, `#studioMetaHours`, and `#studioPhotoSlot` cleanly from `STUDIO_CONFIG` (clearly showing `[PLACEHOLDER]` indicators when values are `null`).
- In `styles.css`: style `.studio-intro-grid`, `.studio-photo-frame` (`aspect-ratio: 4 / 5`, clean architectural hairline frame for the upcoming photo slot), `.disciplines-grid`, and `.process-row` with verified `>= 4.5:1` contrast in both themes.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/studio-core.test.mjs tests/dom-contract.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit Task 4**

```bash
git add index.html styles.css script.js tests/dom-contract.test.mjs
git commit -m "feat(about): expand studio intro, two-discipline breakdown, process flow, and photo slot"
```

---

### Task 5: Easy Dual-Surface Contact Desk, vCard, Bottom-Sheet Drawer & Arch Touch Polish (Points 2, 3, 7)

**Files:**
- Modify: `index.html` (`#architecture` attributes + new `#contact` section + updated `#inquiryDrawer`)
- Modify: `styles.css` (`#contact` desk layout, action cards, intent chips, `16px` form controls, `#inquiryDrawer` mobile bottom-sheet styles, `#architecture` 44px touch controls & horizontal tab rail)
- Modify: `script.js` (`renderContactDesk()`, guarded placeholder handlers, `.vcf` blob download, clipboard copy, shared `submitInquiry()` flow for both inline `#contactForm` and `#inquiryDrawer`, focus trap + mobile `scrollIntoView` on `#inquiryDrawer`)
- Modify: `tests/dom-contract.test.mjs`

**Interfaces:**
- `#contact` hooks:
  - Action controls rendered via `renderContactDesk()`: `#contactEmailAction`, `#copyEmailBtn`, `#contactWhatsappAction`, `#contactCallAction`, `#contactInstagramAction`, `#saveVcfBtn`, `#contactShareBtn`
  - Inline form `#contactForm` with intent chips `.intent-chip[data-intent]`, `#contactName`, `#contactEmail`, `#contactReference`, `#contactMessage`, `#contactError`, `#contactSummary`, `#contactCopyBriefBtn`, `#contactMailtoBtn`, `#contactResetBtn`
- `#inquiryDrawer` shares the exact validation, `buildInquiryBrief`, and `buildInquiryMailto` handoff via a unified controller `bindInquiryForm(...)`.

- [ ] **Step 1: Add `#contact`, `#inquiryDrawer`, and `#architecture` touch contract checks to `tests/dom-contract.test.mjs`**

Assert:
1. `<section id="contact">` exists with `<form id="contactForm">`, `#saveVcfBtn`, `#contactShareBtn`, and visible `<label for="...">` elements for every form field in `#contactForm` and `#inquiryForm`.
2. `#archImage` has explicit `width="1344" height="756"` attributes and `#archTabs` / `.console-mode-switch` use valid `role="group"` or complete `role="tab"` attributes.
3. No unguarded `href="mailto:null"` or `href="tel:null"` appears in `index.html` or `script.js`.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `node --test tests/dom-contract.test.mjs`
Expected: FAIL on missing `#contact`, `#saveVcfBtn`, and missing `#archImage` dimensions.

- [ ] **Step 3: Implement `#contact`, updated `#inquiryDrawer`, and `#architecture` touch fixes in `index.html`, `styles.css`, and `script.js`**

- In `index.html`:
  - Add `width="1344" height="756"` to `#archImage`; fix `#archTabs` ARIA attributes (`role="tablist"` matched by `role="tab"` buttons with `aria-selected`).
  - Add `<section id="contact" class="contact-section section-shell">` right before `<footer>` with Left Column (`#contactActionsGrid` + `Save Contact (.vcf)` + `Share Studio`) and Right Column (one-tap Intent Chips + `#contactForm` + `#contactSummary` confirmation view).
  - Add grab handle bar `.sheet-handle` inside `#inquiryDrawer`, update `#inquirySuccess` to match the honest summary card (`Copy Inquiry Brief` + `Open in Email App`).
  - Clean footer links to include `#contact` alongside `#collection`, `#studio`, `#architecture`.
- In `styles.css`:
  - Style `#contact` responsive split (`1fr` on `< 860px`, asymmetric `0.95fr 1.05fr` on desktop), `.contact-action-card` (`min-height: 52px`, clear `[PLACEHOLDER]` pill when unconfigured), `.intent-chips` (`44px+` buttons), and `.field-group input/select/textarea` (`font-size: 1rem` / `16px`, `min-height: 46px`).
  - Convert `.drawer-backdrop` / `.inquiry-panel` at `<= 760px` into a bottom sheet (`align-items: flex-end; padding: 0;`, panel `width: 100%; height: auto; max-height: 88dvh; border-radius: 26px 26px 0 0; padding-bottom: max(24px, env(safe-area-inset-bottom));`, `@keyframes slideUpSheet`).
  - Update `.arch-tab`, `.mode-btn`, and `.solar-slider-wrap input[type="range"]` thumb/hit area to `>= 44px` on touch screens and make `#archTabs` horizontal `scroll-snap-type: x proximity` below `640px`.
- In `script.js`:
  - Implement `renderContactDesk()` applying guarded placeholder semantics (`aria-disabled="true"` + toast notice when `null`, live links when configured).
  - Implement `downloadVCard()` calling `buildVCard(STUDIO_CONFIG, window.location.href)` and triggering clean `text/vcard` download.
  - Implement unified `bindInquiryForm(...)` used by both `#contactForm` and `#inquiryForm`, including field-level invalid states, summary display, `Copy Inquiry Brief`, and `Open in Email App`.
  - Add focus trap + `scrollIntoView({ block: 'center', behavior: 'smooth' })` on mobile drawer input focus.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/studio-core.test.mjs tests/dom-contract.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit Task 5**

```bash
git add index.html styles.css script.js tests/dom-contract.test.mjs
git commit -m "feat(contact): add inline studio desk, vCard download, guarded placeholders, and bottom-sheet drawer"
```

---

### Task 6: Modern Smooth Scrolling, GPU Performance & Motion Polish (Points 5 & 6)

**Files:**
- Modify: `styles.css` (Scroll progress hairline, GPU-only reveal timings, mobile snap rails, backdrop-filter & keyframe hygiene audit, reduced-motion coverage)
- Modify: `script.js` (`rAF`-throttled scroll progress bar + desktop-only subtle hero parallax + tuned `IntersectionObserver` reveal threshold)
- Modify: `tests/dom-contract.test.mjs`

**Interfaces:**
- `#scrollProgress` updates `style.transform = scaleX(...)` inside `requestAnimationFrame`.
- Desktop-only hero visual subtle depth (`(pointer: fine)` and `min-width: 1041px`, skipped completely if `prefers-reduced-motion: reduce`).

- [ ] **Step 1: Add CSS hygiene assertions to `tests/dom-contract.test.mjs`**

Assert against `styles.css`:
1. Count of `backdrop-filter:` declarations (excluding `-webkit-backdrop-filter:`) is `<= 2` rules (`.glass-nav`/`.mobile-bottom-dock` chrome and `.modal-backdrop`/`.drawer-backdrop`).
2. Zero `@keyframes driftA`, `@keyframes driftB`, `@keyframes pulseSoft`, `@keyframes scanLine` or `.orb` rules remain.
3. `@media (prefers-reduced-motion: reduce)` rule is present and disables animations/transitions.
4. Zero `user-scalable=no` or `maximum-scale=1` in `index.html` viewport meta.

- [ ] **Step 2: Run tests to verify hygiene checks**

Run: `node --test tests/dom-contract.test.mjs`
Expected: PASS (or identify any remaining extra `backdrop-filter` rule to eliminate cleanly!).

- [ ] **Step 3: Implement `rAF` scroll progress, subtle desktop depth & reveal polish**

- In `script.js`:
  - Add `initSmoothScrollChoreography()` driving `#scrollProgress` width via `scaleX(progress)` inside a single `requestAnimationFrame` tick on scroll (`{ passive: true }`).
  - Add optional subtle desktop-only (`window.matchMedia('(pointer: fine) and (min-width: 1041px)').matches && !prefersReducedMotion`) `translate3d` Y offset (`0` to `-14px`) on `.hero-glass-frame` while hero is in viewport.
  - Ensure all `.reveal` blocks use fast, smooth `0.55s` cubic-bezier `(0.16, 1, 0.3, 1)` transitions on `opacity, transform` with `threshold: 0.08` and fallback immediately to visible if `IntersectionObserver` is absent or `prefers-reduced-motion: reduce`.
- In `styles.css`:
  - Verify `backdrop-filter` appears on at most 2 rule blocks (chrome dock + modal/drawer overlay), style `.scroll-progress` (`position: fixed; top: 0; left: 0; width: 100%; height: 2px; transform-origin: left center; transform: scaleX(0); z-index: 90; background: var(--fg); opacity: 0.65; pointer-events: none;`), and verify clean horizontal snap rail scrollbars (`scrollbar-width: none; -ms-overflow-style: none;`).

- [ ] **Step 4: Run all automated tests & syntax checks**

Run:
`node --check studio-core.js; node --check script.js; node --test tests/studio-core.test.mjs tests/dom-contract.test.mjs`
Expected: Exit code 0, all tests PASS.

- [ ] **Step 5: Commit Task 6**

```bash
git add styles.css script.js tests/dom-contract.test.mjs
git commit -m "perf(scroll): add rAF scroll progress, subtle desktop depth, and GPU layer cleanup"
```

---

### Task 7: Live Browser Verification, Theme Audit & Delivery Gate Sign-Off

**Files:**
- Modify (only if live browser audit finds issues): `index.html`, `styles.css`, `script.js`, `studio-core.js`

- [ ] **Step 1: Serve repo locally and inspect via Playwright / Headless Browser across breakpoints & themes**

Start Python local HTTP server (`python -m http.server 4173`) and verify live in browser (Playwright MCP) across:
- `375x812` (Mobile IRL primary, Obsidian & Alabaster)
- `768x1024` (Tablet, Obsidian & Alabaster)
- `1440x900` (Desktop, Obsidian & Alabaster)

Check programmatically and interactively:
1. Console errors = 0, uncaught page errors = 0, failed local asset requests = 0.
2. `document.documentElement.scrollWidth <= window.innerWidth` at `375px`, `768px`, and `1440px`.
3. Click/tap every control and record exact result:
   - Theme toggle (`Obsidian` <-> `Alabaster`)
   - Bottom dock links (`Works`, `About`, `Arch`, `Contact`)
   - Mobile `Share` button -> toast/fallback feedback
   - Gallery view switcher (`Plates` <-> `Account Grid`) + verify touch caption visibility on `375px`
   - Category filter pills + `Saved` empty state + `Show All Works` reset
   - Bookmark toggle updating `savedCount` + `localStorage`
   - Lightbox open, Next/Prev buttons, Save inside lightbox, `Inquire About This Piece` prefill, `Escape` close + focus restore
   - Deep-link `#art=ig-003` load verification
   - `#studio` About intro, `[STUDIO PHOTO SLOT: UPCOMING]` render, Two Disciplines, 4-stage Process
   - Architecture project tabs, `Visual` / `Elevation CAD` / `Blueprint Grid` modes, Solar slider (`06:00`–`20:00`), `Request Project Dossier`
   - `#contact` guarded placeholder toast behavior, `Save Contact (.vcf)` download trigger, Intent chips, validation error state on empty submit, valid submit summary card + `Copy Inquiry Brief`
   - `#inquiryDrawer` mobile bottom-sheet open, keyboard `Tab` trap, validation error, valid submit, `Escape` close

- [ ] **Step 2: Fix any issues discovered during browser verification and re-run tests**

If anything breaks in mobile layout, contrast, focus trap, or click-through, fix in source, re-run `node --test`, re-verify in browser, and commit `fix(qa): ...`.

- [ ] **Step 3: Stop temporary HTTP server and verify final clean git status & zero em dashes**

Run:
`Select-String -Path index.html,styles.css,script.js,studio-core.js -Pattern "—"`
`git status`
`git log -n 8 --oneline`
Expected: Zero em-dash matches, clean working tree, every task tracked in git history.
