# INGRAA STUDIO: Mobile-First Handpaintings IRL Hub

**Date:** 2026-12-29
**Status:** Approved Pivot (Option A: Lean 3-Tab Handpaintings Showcase)
**Scope:** Mobile-first redesign of `ingraa_studio` (`index.html`, `styles.css`, `studio-core.js`, `script.js`) tailored strictly to showcasing original handpaintings and custom painting commissions for IRL QR/NFC mobile scanners.

---

## 1. Design Read & Dials

> Reading this as: IRL QR-scan mobile-first handpaintings showcase and commission studio for art buyers, collectors, and interior designers, in a monochrome Obsidian and Alabaster gallery frame that preserves true painting color, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

- **ENERGY 2 (Balanced):** Quiet Obsidian (`#050506`) and Alabaster (`#F3F3F5`) gallery framing so the handpaintings' true pigments and textures carry the visual weight.
- **RHYTHM 3 (Varied):** Compact IRL hero -> touch-first painting collection with category filters -> structured studio introduction, disciplines & process -> split direct-contact desk & compact footer.
- **MOTION 2 (Balanced):** `rAF` scroll-progress hairline, `IntersectionObserver` reveals (`transform` and `opacity` only), CSS scroll-snap horizontal filter rail, touch-swipe & detail zoom in the Lightbox, and full `prefers-reduced-motion: reduce` support.

### Visual Identity & Purpose Rules (antislop Mode 1)

- **True-Color Painting Display:** Remove all `filter: grayscale(100%)` overrides from hero, gallery, and lightbox artwork images so real handpainting colors and brushwork render accurately against neutral dark/light frames.
- **Palette (R-25, R-29):** Obsidian (`#050506` ground, `#111114` elevated surface, `#F5F5F7` primary ink, `#B0B0B6` muted ink, `#95959D` soft ink) and Alabaster (`#F3F3F5` ground, `#FFFFFF` elevated surface, `#09090B` primary ink, `#525259` muted ink, `#5C5C64` soft ink), with high-contrast solid inversion as the single accent. All text pairs verified >= 4.5:1.
- **Glassmorphism Cap (R-10):** `backdrop-filter` limited strictly to floating navigation chrome (`.glass-nav, .mobile-bottom-dock`) and modal/drawer overlays (`.modal-backdrop, .drawer-backdrop`). Zero infinite orb or pulse loops.
- **Honest Placeholders & Copy (R-02, R-23, R-36, R-38):** Zero em dashes anywhere. Unprovided studio email, WhatsApp, phone, founder note, hours, exhibitions, and upcoming painting photos live in `STUDIO_CONFIG` / `ARTWORKS` in `studio-core.js` with guarded `[PLACEHOLDER]` indicators rather than fabricated facts or dead `mailto:`/`tel:` links.

---

## 2. Option A Architecture & Feature Specification

### 2.1 Lean 3-Tab Mobile Navigation & IRL Hero (Points 3, 7)
- **Top Utility Bar:** Single-row slim bar (`56px` mobile height) with `44px+` `INGRAA STUDIO` wordmark, theme toggle, native `Share` icon (`<= 860px`), and desktop `Inquire` CTA (`> 860px`).
- **3-Tab Mobile Bottom Thumb Dock (`<= 860px`):** Three spacious thumb-zone destinations (`Works` -> `#collection`, `About` -> `#studio`, `Contact` -> `#contact`), `padding-bottom: env(safe-area-inset-bottom)`, active section spy, and `scroll-padding-bottom` on `html` at `<= 860px`.
- **Compact IRL Hero:** Leads with `ORIGINAL HANDPAINTINGS & COMMISSIONS`, `INGRAA STUDIO` `h1`, concise studio welcome, `Explore Paintings` + `Contact Studio` CTAs, dynamic plate & available count (`ARTWORKS`), and `assets/art-hero.jpg` (`width="864" height="1152" fetchpriority="high"` eager, full color without grayscale filter). Remove `#architecture` and all architectural/concrete references.

### 2.2 Painting-Native Collection & Detail-Zoom Lightbox (Points 3, 5, 7)
- **Painting Categories & Filters:** Horizontal snap-scrolling `.filter-bar` on mobile with painting-focused filters: `All`, `Canvas`, `On Paper`, `Mixed Media`, `Available`, `Saved`.
- **Accessible Touch-First Cards:** Non-nested `.art-card-trigger` wrapping image + metadata (clicking either opens the Lightbox) with sibling `44x44px` `.card-save-btn` preserving focus on bookmark toggle. Display painting availability badge (`Available`, `Commission Study`, etc.) and medium/year cleanly; `Account Grid` (`view-grid`) shows wrapped readable titles on touch devices.
- **Swipeable Lightbox with Brushwork Detail Toggle:** Touch swipe left/right, `ArrowLeft`/`ArrowRight` + `Escape` + dynamic `trapFocus`, deep-linking via `#art=<id>`, and a **Full View / Detail Zoom** button (`#lbDetailBtn`, `aria-pressed`) letting mobile visitors inspect brushwork texture at `1.85x` inside the frame.

### 2.3 Expanded About, Painting Disciplines, Process & Exhibitions (Point 4)
- **Studio Intro & `4:5` Studio Photo Slot:** Hydrated from `STUDIO_CONFIG` (`founderBio`, `locationLabel`/`address`, `hours`, `studioPhoto` with `[STUDIO PHOTO SLOT: UPCOMING]` architectural placeholder until configured).
- **Two Painting Disciplines (`2-col`):**
  1. **Original Handpaintings:** One-of-a-kind canvases and works on archival paper, ready for private collections.
  2. **Custom Commissions:** Made-to-order dimensions, color palette, and surface texture tailored to your wall or interior.
- **4-Stage Painting & Commission Process:** `01 Share Your Space`, `02 Concept & Palette Study`, `03 Studio Painting & Updates`, `04 Varnish, Framing & Delivery`.
- **Exhibitions & Releases (`STUDIO_CONFIG.exhibitions`):** Empty by default (`[]`), rendering an honest `[EXHIBITIONS & SHOWS: UPCOMING / CONFIGURE IN STUDIO_CORE]` placeholder until real exhibitions are added.

### 2.4 Easy Dual-Surface Contact (Point 2)
- **Inline `#contact` Studio Desk:** Guarded `STUDIO_CONFIG` channels (`Email` + Copy, `WhatsApp`, `Call`, live `Instagram @ingraa.studio`), client-side **Save Contact (`.vcf`)**, **Share Studio**, quick painting intent chips (`Buy Original`, `Custom Commission`, `Studio Viewing`, `Gallery / Press`), `16px` inputs, inline error summary, and prepared brief card (`Copy Inquiry Brief` + guarded `Open in Email App`).
- **Mobile Bottom-Sheet / Desktop Slide-Over Inquiry Drawer (`#inquiryDrawer`):** Shared contextual inquiry flow launched from Lightbox paintings with auto-filled painting code/title, dynamic `trapFocus` moving focus into `#inqCopyBriefBtn` on submit, and `scrollIntoView` on mobile keyboard focus.

### 2.5 Verification Plan
- `node --test tests/*.test.mjs` covering `studio-core.js` helpers, zero `#architecture` / zero grayscale overrides, 3-tab mobile dock, `Detail Zoom`, guarded `exhibitions` placeholder, and accessibility contracts.
- `contrast-check.py` + zero em-dash scan + live headless Chrome inspection across `320x568`, `375x812`, `768x1024`, and `1440x900` in both Obsidian and Alabaster themes.
