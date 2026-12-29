import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const readRepoFile = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('Option A Nav & Shell: lean 3-tab mobile dock, 3 desktop links, hero specs, and zero architecture clutter', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  assert.match(html, /<a\s+href="#mainContent"\s+class="skip-link"/);
  assert.match(html, /<main\s+id="mainContent"/);
  assert.match(html, /id="scrollProgress"/);
  assert.equal(fs.existsSync(path.join(root, 'assets/ingraa-logo.webp')), true, 'Missing assets/ingraa-logo.webp');
  assert.match(html, /<link\s+rel="icon"\s+type="image\/webp"\s+href="assets\/ingraa-logo\.webp"/);
  assert.match(html, /class="brand-mark"[\s\S]*?<img[^>]+src="assets\/ingraa-logo\.webp"[^>]*width="256"[^>]*height="264"/);
  assert.match(html, /class="account-avatar"[\s\S]*?<img[^>]+src="assets\/ingraa-logo\.webp"[^>]*width="256"[^>]*height="264"/);
  assert.doesNotMatch(html, /<div class="account-avatar"[^>]*>\s*<span>IS<\/span>/);
  assert.match(css, /\.brand-mark img\s*\{[^}]*object-fit:\s*cover/);
  assert.match(css, /\.account-avatar img\s*\{[^}]*object-fit:\s*cover/);

  // Desktop nav & mobile dock contain only the 3 painting showcase destinations
  const desktopNav = html.match(/<div\s+class="nav-links"[\s\S]*?<\/div>/)?.[0] || '';
  const dockBlock = html.match(/<nav[^>]+id="mobileBottomDock"[\s\S]*?<\/nav>/)?.[0] || '';
  for (const href of ['#collection', '#studio', '#contact']) {
    assert.ok(desktopNav.includes(`href="${href}"`), `Desktop nav missing ${href}`);
    assert.ok(dockBlock.includes(`href="${href}"`), `Bottom dock missing ${href}`);
    assert.ok(html.includes(`id="${href.slice(1)}"`), `Missing target section ${href}`);
  }
  const dockLinks = dockBlock.match(/<a\s+href="#/g) || [];
  assert.equal(dockLinks.length, 3, 'Mobile bottom dock should have exactly 3 links');
  assert.match(css, /\.mobile-bottom-dock\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);

  // Architecture / CAD / Concrete remnants are completely removed
  assert.doesNotMatch(html, /id="architecture"/);
  assert.doesNotMatch(html, /href="#architecture"/);
  assert.doesNotMatch(html, /archTabs|archViewport|archImage|solarSlider/);
  assert.doesNotMatch(html, /Art\s*&\s*Architecture|CAD Wireframe/i);
  assert.doesNotMatch(css, /\.arch-section\b|\.arch-console\b|\.cad-overlay\b|\.solar-slider-wrap\b/);
  assert.doesNotMatch(js, /renderArchNav|renderArchProject|updateSolarStudy|updateArchNavSelection|ARCH_PROJECTS/);

  // Hero artwork WebP dimensions, fetchpriority, and real media breakdown stat
  const heroImgTag = html.match(/<img[^>]+src="assets\/art-traditional-warrior\.webp"[^>]*>/)?.[0] || '';
  assert.ok(heroImgTag.length > 0, 'Missing optimized hero WebP image tag');
  assert.match(heroImgTag, /width="\d+"/);
  assert.match(heroImgTag, /height="\d+"/);
  assert.match(heroImgTag, /fetchpriority="high"/);
  assert.doesNotMatch(heroImgTag, /loading="lazy"/);
  assert.match(html, /id="heroMediaCount"/);
});

test('True Color, Painting Categories & GPU-Composited Ambience Engine', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  // Paintings render in true color with zero grayscale CSS filter
  assert.doesNotMatch(css, /grayscale\(/i);

  // GPU opacity crossfade layers for artwork ambience (no expensive root var mutation or SVG grain blend)
  assert.match(html, /id="ambienceWash"/);
  assert.match(html, /id="ambienceLayerA"/);
  assert.match(html, /id="ambienceLayerB"/);
  assert.doesNotMatch(html, /class="grain-layer"/);
  assert.doesNotMatch(css, /feTurbulence/);
  assert.match(css, /\.ambience-wash\s*\{/);
  assert.match(css, /\.ambience-layer\s*\{[^}]*transition:\s*opacity/);
  assert.doesNotMatch(js, /htmlEl\.style\.setProperty\('--ambience-glow'/);
  assert.match(js, /function applyAmbience\(/);

  // Filter bar uses role="group" + aria-pressed matching real collection media & B&W works
  assert.doesNotMatch(html, /class="filter-bar"[^>]*role="tablist"/);
  assert.match(html, /class="filter-bar"[^>]*role="group"/);
  assert.match(html, /class="filter-pill is-active"[^>]*data-filter="all"[^>]*aria-pressed="true"/);
  for (const cat of ['all', 'canvas', 'upcycled', 'ink', 'bw', 'saved']) {
    assert.match(html, new RegExp(`data-filter="${cat}"`), `Missing filter button ${cat}`);
  }
  for (const oldCat of ['relief', 'monolith', 'photo', 'paper', 'mixed']) {
    assert.doesNotMatch(html, new RegExp(`data-filter="${oldCat}"`), `Stale filter button ${oldCat}`);
  }

  // Lightbox controls include painting availability, framing note, and Detail Zoom toggle
  assert.match(html, /id="lightboxMedia"/);
  assert.match(html, /id="closeLightboxBtn"[^>]*aria-label=/);
  assert.match(html, /id="lbPrevBtn"[^>]*aria-label=/);
  assert.match(html, /id="lbNextBtn"[^>]*aria-label=/);
  assert.match(html, /id="lbSaveBtn"[^>]*aria-pressed=/);
  assert.match(html, /id="lbDetailBtn"[^>]*aria-pressed="false"/);
  assert.match(html, /id="lbAvailability"/);
  assert.match(html, /id="lbFramed"/);

  assert.match(css, /\.lightbox-media\.is-detail-zoom\s+img\b/);
  assert.match(js, /function resetDetailZoom\b/);

  // Full-card trigger wraps card-meta, sibling save button, explicit dimensions, focus trap, deep link
  assert.doesNotMatch(js, /<article[^>]*role="button"/);
  assert.match(js, /<button[^>]+class="art-card-trigger"[\s\S]*class="art-card-meta"[\s\S]*<\/button>/);
  assert.match(js, /width="\$\{art\.imageWidth\}"\s+height="\$\{art\.imageHeight\}"/);
  assert.match(js, /trapFocus/);
  assert.match(js, /parseDeepLinkHash/);
});

test('About & Guarded Exhibitions: painting atelier framing, 2 painting practices, 4 commission steps, and guarded placeholder shows', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  assert.doesNotMatch(html, /class="studio-pillars/);
  assert.doesNotMatch(css, /\.studio-pillars\b/);
  assert.match(html, /id="studioPhotoSlot"/);
  assert.match(html, /id="studioFounderNote"/);
  assert.match(html, /id="studioMetaLocation"/);
  assert.match(html, /id="studioMetaHours"/);
  assert.match(html, /id="studioExhibitionsList"/);

  // Hardcoded fake exhibition rows must be removed and guarded via STUDIO_CONFIG.exhibitions
  assert.doesNotMatch(html, /Quiet Concrete \/ Group Salon|Kala Ghoda Design Preview/);
  assert.match(js, /EXHIBITIONS &amp; SHOWS: UPCOMING|EXHIBITIONS & SHOWS: UPCOMING/);

  assert.match(html, /class="disciplines-grid\b/);
  assert.equal((html.match(/class="discipline-card/g) || []).length, 2);
  assert.match(html, /Original Handpaintings/);
  assert.match(html, /Custom Commissions/);
  assert.doesNotMatch(html, /Spatial Architecture/);

  assert.match(html, /class="process-list\b/);
  assert.equal((html.match(/class="process-row"/g) || []).length, 4);
  assert.match(js, /function renderStudioAbout/);
  assert.match(js, /STUDIO PHOTO SLOT: UPCOMING/);
});

test('Contact Desk & Sheet: painting inquiry intents, labels, vCard, and guarded channels', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  for (const id of [
    'contactActionsGrid',
    'saveVcfBtn',
    'contactShareBtn',
    'contactForm',
    'contactName',
    'contactEmail',
    'contactReference',
    'contactMessage',
    'contactError',
    'contactSummary',
    'contactCopyBriefBtn',
    'contactMailtoBtn'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
  }

  for (const fieldId of [
    'contactName',
    'contactEmail',
    'contactReference',
    'contactMessage',
    'inqDiscipline',
    'inqReference',
    'inqName',
    'inqEmail',
    'inqMessage'
  ]) {
    assert.match(html, new RegExp(`<label\\s+for="${fieldId}"`));
  }

  assert.doesNotMatch(html, /Architecture Commission/);
  assert.match(html, /value="Buy Original"/);
  assert.match(html, /value="Custom Commission"/);
  assert.match(html, /value="Studio Viewing"/);
  assert.match(html, /value="Gallery \/ Press"/);

  assert.match(html, /class="sheet-handle"/);
  assert.match(html, /id="inqCopyBriefBtn"/);
  assert.match(html, /id="inqMailtoBtn"/);
  assert.match(css, /font-size:\s*1rem/);
  assert.match(css, /@keyframes slideUpSheet/);
  assert.match(js, /function renderContactDesk/);
  assert.match(js, /function downloadVCard/);
  assert.match(js, /function bindInquiryForm/);
  assert.doesNotMatch(html + js, /(mailto|tel):null|wa\.me\/null/);
});

test('Antislop, Performance & A11y Guards: em-dash zero, backdrop cap, dynamic focus trap, and responsive targets', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  assert.equal(html.includes('\u2014'), false, 'Found em dash in index.html');
  assert.equal(css.includes('\u2014'), false, 'Found em dash in styles.css');
  assert.equal(js.includes('\u2014'), false, 'Found em dash in script.js');

  // Only overlay modals use backdrop-filter; persistent scroll chrome has 0 blur for 60fps mobile scroll
  const backdropMatches = css.match(/^\s*backdrop-filter:/gm) || [];
  assert.ok(backdropMatches.length <= 1, `Expected <= 1 backdrop-filter rule, found ${backdropMatches.length}`);
  const headWithoutNoscript = html.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
  assert.doesNotMatch(headWithoutNoscript, /fonts\.googleapis\.com[^>]*rel="stylesheet"(?![^>]*media="print")/);
  assert.doesNotMatch(css, /@keyframes\s+(driftA|driftB|pulseSoft|scanLine)/);
  assert.doesNotMatch(css, /^\s*\.orb\b/m);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);

  const viewportMeta = html.match(/<meta[^>]+name="viewport"[^>]*>/i)?.[0] || '';
  assert.doesNotMatch(viewportMeta, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?/i);

  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.match(css, /\.brand-pill\s*\{[^}]*min-height:\s*44px/);
  assert.doesNotMatch(html, /class="floating-glass-chip chip-bottom-left"/);
  assert.match(css, /\.view-grid \.art-card-meta\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.view-grid \.art-card-sub\s*\{[^}]*white-space:\s*normal/);
  assert.match(css, /scroll-padding-bottom:/);
  assert.match(css, /@media\s*\(max-width:\s*380px\)/);
  assert.doesNotMatch(css, /\.btn-solid,\s*\.btn-glass\s*\{[^}]*[^-]height:\s*46px/);
  assert.doesNotMatch(css, /\.hero-glass-frame\s*\{[^}]*cursor:\s*pointer/);

  assert.match(js, /function getVisibleFocusable\(/);
  assert.match(js, /copyBtn\.focus\(\)/);
  assert.match(js, /function updateGallerySaveButtons\(/);
  assert.match(js, /function initSmoothScrollChoreography/);
  assert.match(js, /requestAnimationFrame/);
  assert.match(js, /prefers-reduced-motion:\s*reduce/);
});

test('Review fixes: Saved-modal focus lock, Alabaster AA contrast, visible previews, mobile wrap, and cleanup', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  // 1. toggleSave never steals focus while Lightbox is open & closeLightbox handles detached trigger
  assert.match(js, /if\s*\(activeFilter\s*===\s*'saved'\)[\s\S]*if\s*\(lightboxModal\.hidden\)/);
  assert.match(js, /lastFocusedTrigger\s*&&\s*lastFocusedTrigger\.isConnected/);

  // 2. Alabaster Index Grid availability contrast & no low-opacity dimming on disabled contact/summary controls
  assert.match(css, /\.view-grid \.art-card-meta \.card-availability\s*\{[^}]*color:\s*rgba\(245,\s*245,\s*247,/);
  assert.doesNotMatch(css, /\.contact-action-card\[aria-disabled="true"\]\s*\{[^}]*opacity:\s*0\.85/);
  assert.doesNotMatch(css, /\.summary-actions\s+a\[aria-disabled="true"\]\s*\{[^}]*opacity:\s*0\.7/);
  assert.match(css, /\.contact-copy-btn\[aria-disabled="true"\]\s*\{[^}]*border-style:\s*dashed/);

  // 3. No stale dummy hero/form preview markers; conditional placeholderPhoto guard kept in JS
  assert.doesNotMatch(html, /PREVIEW SLOT 01/);
  assert.doesNotMatch(html, /art-hero\.jpg/);
  assert.doesNotMatch(html, /Quiet Study|Quiet Fracture/i);
  assert.match(js, /art\.placeholderPhoto\s*\?\s*'[^']*PREVIEW[^']*'\s*:/);

  // 4. Mobile 320px wrap & sticky mobile Lightbox close + compact centered media + info padding
  assert.match(css, /\.contact-action-main strong\s*\{[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css, /\.lightbox-glass\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /\.lightbox-glass[\s\S]*\.lightbox-media\s*\{[^}]*width:\s*100%;[^}]*min-width:\s*0/);
  assert.match(css, /\.lightbox-glass[\s\S]*\.modal-close\s*\{[^}]*position:\s*sticky/);
  assert.match(css, /\.lightbox-info\s*\{\s*padding:\s*20px\s+18px/);
  assert.match(css, /\.footer-links a,\s*\.footer-btn-link\s*\{[^}]*min-height:\s*44px/);

  // 5-8. Cleanup of dead fallback copy, unused CSS/assets, semantic button phrasing, zoom-out click, aria-current
  assert.doesNotMatch(js, /spatial architecture/i);
  assert.doesNotMatch(css, /\.btn-arrow\b|\.hero-meta-bar\b|\.meta-dot\b|\.frame-shine\b|\.hud-dot\b/);
  assert.doesNotMatch(js, /<button[^>]+class="art-card-trigger"[\s\S]*?<h3/);
  assert.match(js, /lightboxImg\.addEventListener\('click'/);
  assert.match(js, /aria-current/);
  assert.doesNotMatch(html, /<h4>Inquiry Brief Ready<\/h4>/);
  assert.equal(fs.existsSync(path.join(root, 'assets/arch-house-silence.jpg')), false);
  assert.equal(fs.existsSync(path.join(root, 'assets/arch-monolith-pavilion.jpg')), false);
});

test('Hero Picture Scroller & Aligned Gallery Grid: prev/next hero scrolling and uncropped uniform gallery alignment', () => {
  const html = readRepoFile('index.html');
  const css = readRepoFile('styles.css');
  const js = readRepoFile('script.js');

  // Interactive Hero picture scroller controls & live counter
  for (const id of [
    'heroMediaStage',
    'heroImg',
    'heroPlateMeta',
    'heroPlateTitle',
    'heroInspectBtn',
    'heroPrevBtn',
    'heroNextBtn',
    'heroSlideCounter'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
  }

  assert.match(css, /\.hero-img-wrap img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(js, /function setHeroArtwork\(/);
  assert.match(js, /heroPrevBtn/);
  assert.match(js, /heroNextBtn/);

  // Equal-row gallery alignment: no staggered margin-top offsets or asymmetrical span height mismatches,
  // and main gallery frames render uncropped with object-fit: contain inside a uniform 4 / 5 matte
  assert.match(css, /\.gallery-stage\.view-plates\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.doesNotMatch(css, /margin-top:\s*48px/);
  assert.doesNotMatch(css, /\.view-plates\s+\.art-card\[data-span=/);
  assert.match(css, /\.view-plates\s+\.art-img-box\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*5/);
  assert.match(css, /\.view-plates\s+\.art-img-box img\s*\{[^}]*object-fit:\s*contain/);

  // Mobile layout alignment & performance: minmax(0, 1fr) hero column, nowrap availability, 2-col compact mobile gallery
  assert.match(css, /@media\s*\(max-width:\s*1080px\)\s*\{[\s\S]*?\.hero-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /\.card-availability\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /@media\s*\(max-width:\s*640px\)\s*\{[\s\S]*?\.gallery-stage\.view-plates\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media\s*\(max-width:\s*359px\)\s*\{[\s\S]*?\.gallery-stage\.view-plates\s*\{[^}]*grid-template-columns:\s*1fr/);
});
