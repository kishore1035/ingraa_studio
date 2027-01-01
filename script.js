/* ==========================================================================
   INGRAA STUDIO - Interactive Handpaintings Showcase
   ========================================================================== */

(() => {
  'use strict';

  const CORE = window.INGRAA_CORE || {};
  const STUDIO_CONFIG = CORE.STUDIO_CONFIG || {};
  const SKETCH_TO_WALL = CORE.SKETCH_TO_WALL || null;
  const DONATION_DRIVES = CORE.DONATION_DRIVES || [];
  const ARTWORKS = CORE.ARTWORKS || [];

  // State
  const STORAGE_SAVED = 'ingraa_saved_ids';
  const STORAGE_THEME = 'ingraa_theme';

  let savedIds = loadSavedIds();
  let activeFilter = 'all';
  let activeView = 'plates';
  let heroArtworkIndex = 0;
  let activeLightboxIndex = 0;
  let lightboxItems = ARTWORKS;
  let activeScrollArtwork = ARTWORKS[0] || null;
  let cardAmbienceObserver = null;
  let toastTimer = null;
  let releaseFocusTrap = null;
  let lastFocusedTrigger = null;

  // DOM References
  const htmlEl = document.documentElement;
  const siteHeader = document.getElementById('siteHeader');
  const themeToggle = document.getElementById('themeToggle');
  const mobileShareBtn = document.getElementById('mobileShareBtn');
  const scrollProgress = document.getElementById('scrollProgress');

  const heroMediaStage = document.getElementById('heroMediaStage');
  const heroImg = document.getElementById('heroImg');
  const heroUnderImg = document.getElementById('heroUnderImg');
  const heroSlideCounter = document.getElementById('heroSlideCounter');
  const heroPlateTitle = document.getElementById('heroPlateTitle');
  const heroInspectBtn = document.getElementById('heroInspectBtn');
  const heroPrevBtn = document.getElementById('heroPrevBtn');
  const heroNextBtn = document.getElementById('heroNextBtn');

  const galleryStage = document.getElementById('galleryStage');
  const ambienceLayerA = document.getElementById('ambienceLayerA');
  const ambienceLayerB = document.getElementById('ambienceLayerB');
  let activeAmbienceSlot = 'A';
  let lastAmbienceGlow = '';
  const emptySavedState = document.getElementById('emptySavedState');
  const emptyStateText = document.getElementById('emptyStateText');
  const savedCountEl = document.getElementById('savedCount');
  const resetFilterBtn = document.getElementById('resetFilterBtn');

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lbUnderImg = document.getElementById('lbUnderImg');
  const lbCode = document.getElementById('lbCode');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbCategory = document.getElementById('lbCategory');
  const lbNote = document.getElementById('lbNote');
  const lbMedium = document.getElementById('lbMedium');
  const lbDimensions = document.getElementById('lbDimensions');
  const lbFramed = document.getElementById('lbFramed');
  const lbAvailability = document.getElementById('lbAvailability');
  const lbEdition = document.getElementById('lbEdition');
  const lbYear = document.getElementById('lbYear');
  const lbDetailBtn = document.getElementById('lbDetailBtn');
  const lbDetailText = document.getElementById('lbDetailText');
  const lbSaveBtn = document.getElementById('lbSaveBtn');
  const lbSaveText = document.getElementById('lbSaveText');
  const lbPrevBtn = document.getElementById('lbPrevBtn');
  const lbNextBtn = document.getElementById('lbNextBtn');
  const lbInquireBtn = document.getElementById('lbInquireBtn');

  const inquiryDrawer = document.getElementById('inquiryDrawer');
  const inquiryForm = document.getElementById('inquiryForm');
  const inquirySuccess = document.getElementById('inquirySuccess');
  const inqDiscipline = document.getElementById('inqDiscipline');
  const inqReference = document.getElementById('inqReference');
  const formError = document.getElementById('formError');
  const glassToast = document.getElementById('glassToast');

  // Helpers
  function loadSavedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSavedIds() {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // Ignore storage restrictions
    }
  }

  function showToast(message) {
    glassToast.textContent = message;
    glassToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      glassToast.hidden = true;
    }, 2600);
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  // Theme Init & Toggle
  const storedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_THEME);
    } catch {
      return null;
    }
  })();

  if (storedTheme === 'alabaster' || storedTheme === 'obsidian') {
    htmlEl.dataset.theme = storedTheme;
  }

  themeToggle.addEventListener('click', () => {
    const next = htmlEl.dataset.theme === 'obsidian' ? 'alabaster' : 'obsidian';
    htmlEl.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_THEME, next);
    } catch {
      // Ignore
    }
    showToast(next === 'alabaster' ? 'Alabaster Light Theme' : 'Obsidian Dark Theme');
  });

  // Header Scroll State, Section Spy & Native Share
  function setNavActive(targetId) {
    navLinks.forEach((link) => {
      const active = Boolean(targetId) && link.dataset.section === targetId;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    dockLinks.forEach((link) => {
      const active = Boolean(targetId) && link.dataset.section === targetId;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  async function shareStudio() {
    const shareUrl = STUDIO_CONFIG.siteUrl || window.location.href;
    const shareData = {
      title: STUDIO_CONFIG.name || 'INGRAA STUDIO',
      text: STUDIO_CONFIG.disciplineSummary || 'Original handpaintings and custom commissions by INGRAA STUDIO.',
      url: shareUrl
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Studio link copied');
    } catch {
      showToast('Copy link from your browser bar');
    }
  }

  if (mobileShareBtn) {
    mobileShareBtn.addEventListener('click', shareStudio);
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const dockLinks = Array.from(document.querySelectorAll('.dock-link'));
  const observedSections = ['collection', 'studio', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      if ((window.scrollY || 0) < 160) {
        setNavActive(null);
        return;
      }
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setNavActive(entry.target.id);
        }
      });
    }, { rootMargin: '-34% 0px -48% 0px' });

    observedSections.forEach((sec) => spy.observe(sec));
  }

  // Art Collection Rendering
  function updateSavedCounter() {
    savedCountEl.textContent = pad2(savedIds.length);
  }

  function updateGallerySaveButtons() {
    galleryStage.querySelectorAll('[data-save-id]').forEach((btn) => {
      const artId = btn.dataset.saveId;
      const art = ARTWORKS.find((a) => a.id === artId);
      const isSaved = savedIds.includes(artId);
      btn.classList.toggle('is-saved', isSaved);
      btn.setAttribute('aria-pressed', String(isSaved));
      if (art) {
        btn.setAttribute('aria-label', `${isSaved ? 'Remove bookmark for' : 'Bookmark'} ${art.title}`);
      }
    });
  }

  function toggleSave(artId) {
    const exists = savedIds.includes(artId);
    if (exists) {
      savedIds = savedIds.filter((id) => id !== artId);
      showToast('Removed from saved collection');
    } else {
      savedIds = [...savedIds, artId];
      showToast('Saved to your viewing list');
    }
    persistSavedIds();
    updateSavedCounter();
    if (activeFilter === 'saved') {
      renderGallery();
      if (lightboxModal.hidden) {
        const firstSave = galleryStage.querySelector('[data-save-id]');
        if (firstSave) {
          firstSave.focus();
        } else if (resetFilterBtn && !emptySavedState.hidden) {
          resetFilterBtn.focus();
        }
      }
    } else {
      updateGallerySaveButtons();
    }
    if (!lightboxModal.hidden) {
      syncLightboxSaveState();
    }
  }

  function syncStackUnderImage(underImg, index, delta = 1, list = ARTWORKS) {
    if (!underImg || !Array.isArray(list) || list.length < 2) return;
    const nextArt = list[(index + delta + list.length) % list.length];
    underImg.src = nextArt.image;
    underImg.width = nextArt.imageWidth;
    underImg.height = nextArt.imageHeight;
    // Warm the opposite adjacent frame too so both-ways swipes render immediately
    const altArt = list[(index - delta + list.length) % list.length];
    if (altArt && altArt.image !== nextArt.image && typeof Image !== 'undefined') {
      const pre = new Image();
      pre.src = altArt.image;
    }
  }

  function attachTinderSwipe({ stage, activeImg, underImg, canSwipe, getPreviewIndex, getPreviewList, onStep }) {
    if (!stage || !activeImg) return;
    const prefersReduced = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dx = 0;
    let dy = 0;
    let direction = null;
    let previewDelta = 0;
    let isAnimating = false;
    let flyTimer = null;

    function resetImmediate() {
      clearTimeout(flyTimer);
      flyTimer = null;
      isAnimating = false;
      previewDelta = 0;
      stage.classList.add('is-swiping');
      stage.classList.remove('is-flying-out');
      activeImg.style.transform = '';
      activeImg.style.opacity = '';
      if (underImg) {
        underImg.style.transform = '';
        underImg.style.opacity = '';
      }
      void stage.offsetWidth;
      stage.classList.remove('is-swiping');
    }

    function commitFlyOut(stepDelta) {
      if (!isAnimating) return;
      onStep(stepDelta);
      resetImmediate();
    }

    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (canSwipe && !canSwipe()) {
        direction = 'blocked';
        return;
      }
      if (isAnimating) {
        commitFlyOut(dx < 0 ? 1 : -1);
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = performance.now();
      dx = 0;
      dy = 0;
      previewDelta = 0;
      direction = null;
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1 || direction === 'blocked' || direction === 'vertical') return;
      const rawDx = e.touches[0].clientX - startX;
      const rawDy = e.touches[0].clientY - startY;

      if (!direction) {
        if (Math.hypot(rawDx, rawDy) < 6) return;
        if (Math.abs(rawDy) >= 12 && Math.abs(rawDy) > Math.abs(rawDx) * 1.4) {
          direction = 'vertical';
          return;
        }
        if (Math.abs(rawDx) >= 6 && Math.abs(rawDx) >= Math.abs(rawDy) * 0.75) {
          direction = 'horizontal';
          stage.classList.add('is-swiping');
        } else {
          return;
        }
      }

      dx = rawDx;
      dy = rawDy;
      if (dx === 0) return;

      if (e.cancelable) e.preventDefault();

      const stepDelta = dx < 0 ? 1 : -1;
      if (underImg && getPreviewIndex && stepDelta !== previewDelta) {
        previewDelta = stepDelta;
        const previewList = (getPreviewList && getPreviewList()) || ARTWORKS;
        const nextArt = previewList[(getPreviewIndex() + stepDelta + previewList.length) % previewList.length];
        if (nextArt) {
          underImg.src = nextArt.image;
          underImg.width = nextArt.imageWidth;
          underImg.height = nextArt.imageHeight;
        }
      }

      const stageW = stage.clientWidth || 320;
      const absDx = Math.abs(dx);
      const progress = Math.min(1, absDx / Math.max(stageW * 0.38, 105));
      const reduced = prefersReduced();
      const tilt = reduced ? 0 : Math.max(-15, Math.min(15, dx * 0.055));
      const dropY = reduced ? 0 : Math.max(-16, Math.min(20, dy * 0.14));

      activeImg.style.transform = `translate3d(${dx.toFixed(1)}px, ${dropY.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      activeImg.style.opacity = '1';

      if (underImg) {
        const scale = 0.91 + progress * 0.09;
        const liftY = (1 - progress) * 10;
        underImg.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        underImg.style.opacity = (0.45 + progress * 0.55).toFixed(3);
      }
    }, { passive: false });

    function finishTouch(cancelled) {
      if (direction !== 'horizontal') {
        direction = null;
        return;
      }
      direction = null;
      stage.classList.remove('is-swiping');

      const stageW = stage.clientWidth || 320;
      const elapsed = Math.max(16, performance.now() - startTime);
      const absDx = Math.abs(dx);
      const vx = absDx / elapsed;
      const threshold = Math.min(54, stageW * 0.18);
      const shouldCommit = !cancelled && absDx > 0 && (absDx >= threshold || (absDx >= 22 && vx >= 0.25));

      if (!shouldCommit) {
        activeImg.style.transform = '';
        activeImg.style.opacity = '';
        if (underImg) {
          underImg.style.transform = '';
          underImg.style.opacity = '';
        }
        return;
      }

      const stepDelta = dx < 0 ? 1 : -1;
      const sign = dx < 0 ? -1 : 1;
      isAnimating = true;
      stage.classList.add('is-flying-out');
      const exitX = sign * Math.max(stageW * 1.15, 360);
      const exitTilt = prefersReduced() ? 0 : sign * 16;
      activeImg.style.transform = `translate3d(${exitX.toFixed(0)}px, -16px, 0) rotate(${exitTilt}deg)`;
      activeImg.style.opacity = '0';

      if (underImg) {
        underImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
        underImg.style.opacity = '1';
      }

      flyTimer = setTimeout(() => commitFlyOut(stepDelta), 220);
    }

    stage.addEventListener('touchend', () => finishTouch(false), { passive: true });
    stage.addEventListener('touchcancel', () => finishTouch(true), { passive: true });
  }

  function setHeroArtwork(index) {
    if (ARTWORKS.length === 0) return;
    heroArtworkIndex = (index + ARTWORKS.length) % ARTWORKS.length;
    const art = ARTWORKS[heroArtworkIndex];
    if (heroImg) {
      heroImg.src = art.image;
      heroImg.width = art.imageWidth;
      heroImg.height = art.imageHeight;
      heroImg.alt = art.alt;
    }
    syncStackUnderImage(heroUnderImg, heroArtworkIndex, 1);
    if (heroSlideCounter) {
      heroSlideCounter.textContent = `${pad2(heroArtworkIndex + 1)} / ${pad2(ARTWORKS.length)}`;
    }
    if (heroPlateTitle) {
      heroPlateTitle.textContent = art.title;
    }
    if (heroInspectBtn) {
      heroInspectBtn.dataset.openArt = String(heroArtworkIndex);
      heroInspectBtn.setAttribute('aria-label', `Inspect ${art.title}`);
    }
    activeScrollArtwork = art;
    if (lightboxModal.hidden) {
      applyAmbience(art);
    }
  }

  if (heroPrevBtn) {
    heroPrevBtn.addEventListener('click', () => setHeroArtwork(heroArtworkIndex - 1));
  }
  if (heroNextBtn) {
    heroNextBtn.addEventListener('click', () => setHeroArtwork(heroArtworkIndex + 1));
  }
  if (heroMediaStage) {
    let heroWheelLock = false;
    attachTinderSwipe({
      stage: heroMediaStage,
      activeImg: heroImg,
      underImg: heroUnderImg,
      getPreviewIndex: () => heroArtworkIndex,
      onStep: (delta) => setHeroArtwork(heroArtworkIndex + delta)
    });
    heroMediaStage.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) >= 18) {
        e.preventDefault();
        if (heroWheelLock) return;
        heroWheelLock = true;
        setHeroArtwork(heroArtworkIndex + (e.deltaX > 0 ? 1 : -1));
        setTimeout(() => { heroWheelLock = false; }, 260);
      }
    }, { passive: false });
  }

  function applyAmbience(art) {
    const ambience = (art && art.ambience) || {};
    const glow =
      ambience.glow ||
      (ambience.isMonochrome ? 'rgba(208, 208, 214, 0.16)' : 'rgba(216, 162, 54, 0.22)');

    if (lightboxMedia && !lightboxModal.hidden) {
      lightboxMedia.style.background = `radial-gradient(75% 75% at 50% 50%, ${glow} 0%, rgba(7, 7, 8, 0.94) 76%), #070708`;
    }

    if (glow === lastAmbienceGlow) return;
    lastAmbienceGlow = glow;

    if (ambienceLayerA && ambienceLayerB) {
      const incoming = activeAmbienceSlot === 'A' ? ambienceLayerB : ambienceLayerA;
      const outgoing = activeAmbienceSlot === 'A' ? ambienceLayerA : ambienceLayerB;
      incoming.style.background = `radial-gradient(64% 52% at 50% 24%, ${glow} 0%, transparent 72%), radial-gradient(48% 42% at 82% 72%, ${glow} 0%, transparent 76%)`;
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      activeAmbienceSlot = activeAmbienceSlot === 'A' ? 'B' : 'A';
    }
  }

  function observeAmbienceCards() {
    if (cardAmbienceObserver) {
      cardAmbienceObserver.disconnect();
      cardAmbienceObserver = null;
    }
    if (!('IntersectionObserver' in window) || ARTWORKS.length === 0) return;

    const heroSection = document.getElementById('top');
    const cards = Array.from(galleryStage.querySelectorAll('.art-card[data-art-index]'));
    cardAmbienceObserver = new IntersectionObserver(
      (entries) => {
        if (!lightboxModal.hidden) return;
        let bestEntry = null;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        });
        if (!bestEntry) return;
        if (bestEntry.target.id === 'top') {
          activeScrollArtwork = ARTWORKS[heroArtworkIndex] || ARTWORKS[0];
          applyAmbience(activeScrollArtwork);
          return;
        }
        const idx = Number(bestEntry.target.dataset.artIndex);
        if (Number.isInteger(idx) && ARTWORKS[idx]) {
          activeScrollArtwork = ARTWORKS[idx];
          applyAmbience(activeScrollArtwork);
        }
      },
      { rootMargin: '-28% 0px -34% 0px', threshold: [0.15, 0.4, 0.7] }
    );

    if (heroSection) cardAmbienceObserver.observe(heroSection);
    cards.forEach((card) => cardAmbienceObserver.observe(card));
  }

  function getFilteredArtworks() {
    if (activeFilter === 'all') return ARTWORKS;
    if (activeFilter === 'saved') {
      return ARTWORKS.filter((item) => savedIds.includes(item.id));
    }
    if (activeFilter === 'bw') {
      return ARTWORKS.filter((item) => Boolean(item.ambience && item.ambience.isMonochrome));
    }
    return ARTWORKS.filter((item) => item.category === activeFilter);
  }

  function getVisibleFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && !el.closest('[hidden]') && el.offsetParent !== null);
  }

  function trapFocus(container, onEscape) {
    const initial = getVisibleFocusable(container);
    if (initial.length === 0) return () => {};

    function onKeydown(e) {
      if (e.key === 'Escape' && typeof onEscape === 'function') {
        e.preventDefault();
        onEscape();
        return;
      }
      if (e.key !== 'Tab') return;
      const liveFocusable = getVisibleFocusable(container);
      if (liveFocusable.length === 0) return;
      const first = liveFocusable[0];
      const last = liveFocusable[liveFocusable.length - 1];
      if (!container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
        return;
      }
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    container.addEventListener('keydown', onKeydown);
    initial[0].focus();
    return () => container.removeEventListener('keydown', onKeydown);
  }

  function renderGallery() {
    const items = getFilteredArtworks();
    galleryStage.classList.toggle('view-plates', activeView === 'plates');
    galleryStage.classList.toggle('view-grid', activeView === 'grid');

    if (items.length === 0) {
      galleryStage.innerHTML = '';
      if (emptyStateText) {
        emptyStateText.textContent =
          activeFilter === 'saved'
            ? 'Tap the bookmark icon on any painting to build your viewing list.'
            : 'No paintings match this filter right now.';
      }
      emptySavedState.hidden = false;
      return;
    }

    emptySavedState.hidden = true;
    galleryStage.innerHTML = items.map((art) => {
      const idx = ARTWORKS.findIndex((a) => a.id === art.id);
      const isSaved = savedIds.includes(art.id);
      return `
        <article class="art-card" data-span="${art.span}" data-aspect="${art.aspect}" data-art-index="${idx}">
          <button type="button" class="art-card-trigger" data-open-art="${idx}" aria-label="Open ${art.title} (${art.code})">
            <span class="art-img-box">
              <img src="${art.image}" width="${art.imageWidth}" height="${art.imageHeight}" alt="${art.alt}" loading="lazy" />
            </span>
            <span class="art-card-meta">
              <span class="art-card-title">${art.title}</span>
            </span>
          </button>
          <button type="button" class="card-save-btn ${isSaved ? 'is-saved' : ''}" data-save-id="${art.id}" aria-label="${isSaved ? 'Remove bookmark for' : 'Bookmark'} ${art.title}" aria-pressed="${isSaved}">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
            </svg>
          </button>
        </article>
      `;
    }).join('');
    observeAmbienceCards();
  }

  // Event delegation for Gallery & Hero Inspect
  if (galleryStage) {
    galleryStage.addEventListener('pointerover', (e) => {
      if (!lightboxModal.hidden) return;
      const card = e.target.closest('.art-card[data-art-index]');
      if (!card) return;
      const idx = Number(card.dataset.artIndex);
      if (Number.isInteger(idx) && ARTWORKS[idx]) applyAmbience(ARTWORKS[idx]);
    });
    galleryStage.addEventListener('pointerleave', () => {
      if (!lightboxModal.hidden) return;
      applyAmbience(activeScrollArtwork || ARTWORKS[0]);
    });
    galleryStage.addEventListener('focusin', (e) => {
      if (!lightboxModal.hidden) return;
      const card = e.target.closest('.art-card[data-art-index]');
      if (!card) return;
      const idx = Number(card.dataset.artIndex);
      if (Number.isInteger(idx) && ARTWORKS[idx]) applyAmbience(ARTWORKS[idx]);
    });
  }

  document.addEventListener('click', (e) => {
    const saveBtn = e.target.closest('[data-save-id]');
    if (saveBtn) {
      e.stopPropagation();
      toggleSave(saveBtn.dataset.saveId);
      return;
    }

    const artTrigger = e.target.closest('[data-open-art]');
    if (artTrigger) {
      const idx = Number(artTrigger.dataset.openArt);
      openLightbox(idx, artTrigger);
    }
  });

  // View Switcher (Editorial Plates vs. Account Grid)
  document.querySelectorAll('.view-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeView = btn.dataset.view;
      document.querySelectorAll('.view-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
    });
  });

  // Category Filters
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeFilter = pill.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
    });
  });

  resetFilterBtn.addEventListener('click', () => {
    activeFilter = 'all';
    document.querySelectorAll('.filter-pill').forEach((p) => {
      const active = p.dataset.filter === 'all';
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-pressed', String(active));
    });
    renderGallery();
  });

  // Lightbox Logic
  function syncLightboxSaveState() {
    if (lightboxItems !== ARTWORKS) return;
    const art = lightboxItems[activeLightboxIndex];
    if (!art || !art.id) return;
    const isSaved = savedIds.includes(art.id);
    lbSaveBtn.classList.toggle('is-saved', isSaved);
    lbSaveBtn.setAttribute('aria-pressed', String(isSaved));
    lbSaveText.textContent = isSaved ? 'Saved' : 'Save';
  }

  function resetDetailZoom() {
    if (lightboxMedia) lightboxMedia.classList.remove('is-detail-zoom');
    if (lightboxImg) lightboxImg.style.transformOrigin = '';
    if (lbDetailBtn) {
      lbDetailBtn.classList.remove('is-active');
      lbDetailBtn.setAttribute('aria-pressed', 'false');
    }
    if (lbDetailText) lbDetailText.textContent = 'Detail Zoom';
  }

  function toggleDetailZoom() {
    if (!lightboxMedia || !lbDetailBtn) return;
    const zooming = !lightboxMedia.classList.contains('is-detail-zoom');
    if (zooming) {
      const art = lightboxItems[activeLightboxIndex] || {};
      if (lightboxImg) lightboxImg.style.transformOrigin = art.detailOrigin || '50% 50%';
      lightboxMedia.classList.add('is-detail-zoom');
      lbDetailBtn.classList.add('is-active');
      lbDetailBtn.setAttribute('aria-pressed', 'true');
      if (lbDetailText) lbDetailText.textContent = 'Reset Zoom';
    } else {
      resetDetailZoom();
    }
  }

  function renderLightbox() {
    const isArtworkMode = lightboxItems === ARTWORKS;
    const art = lightboxItems[activeLightboxIndex];
    if (!art) return;
    resetDetailZoom();
    applyAmbience(art);
    lightboxImg.src = art.image;
    lightboxImg.width = art.imageWidth;
    lightboxImg.height = art.imageHeight;
    lightboxImg.alt = art.alt;
    syncStackUnderImage(lbUnderImg, activeLightboxIndex, 1, lightboxItems);
    lbCode.textContent = art.placeholderPhoto ? `${art.code} · PREVIEW PHOTO` : (art.code || art.tag || '');
    lbTitle.textContent = art.title;
    lbCategory.textContent = art.categoryLabel || '';
    lbNote.textContent = art.note || '';
    lbMedium.textContent = art.medium || '';
    lbDimensions.textContent = art.dimensions || 'On Inquiry';
    if (lbFramed) lbFramed.textContent = art.framed || 'Unframed';
    if (lbAvailability) lbAvailability.textContent = art.availability || 'On Inquiry';
    lbEdition.textContent = art.edition || 'Studio Series';
    lbYear.textContent = art.year || 'Bengaluru';
    lbSaveBtn.hidden = !isArtworkMode;
    lbInquireBtn.textContent = isArtworkMode ? 'Inquire About This Painting' : 'Inquire About Commissions & Murals';
    syncLightboxSaveState();
  }

  function openLightbox(index, triggerEl = null, customList = null) {
    lastFocusedTrigger = triggerEl || document.activeElement;
    lightboxItems = Array.isArray(customList) && customList.length > 0 ? customList : ARTWORKS;
    activeLightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
    lightboxModal.hidden = false;
    document.body.classList.add('modal-open');
    if (releaseFocusTrap) releaseFocusTrap();
    releaseFocusTrap = trapFocus(lightboxModal, closeLightbox);
    if (lightboxItems === ARTWORKS && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#art=${lightboxItems[activeLightboxIndex].id}`);
    }
  }

  function closeLightbox() {
    const wasArtworkMode = lightboxItems === ARTWORKS;
    resetDetailZoom();
    lightboxModal.hidden = true;
    lightboxItems = ARTWORKS;
    lbSaveBtn.hidden = false;
    lbInquireBtn.textContent = 'Inquire About This Painting';
    document.body.classList.remove('modal-open');
    applyAmbience(activeScrollArtwork || ARTWORKS[0]);
    if (releaseFocusTrap) {
      releaseFocusTrap();
      releaseFocusTrap = null;
    }
    if (wasArtworkMode && window.location.hash.startsWith('#art=') && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#collection');
    }
    if (lastFocusedTrigger && lastFocusedTrigger.isConnected && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    } else {
      const fallbackTrigger =
        galleryStage.querySelector(`[data-open-art="${activeLightboxIndex}"]`) ||
        galleryStage.querySelector('[data-open-art]') ||
        (resetFilterBtn && !emptySavedState.hidden ? resetFilterBtn : null) ||
        document.querySelector(`.filter-pill[data-filter="${activeFilter}"]`);
      if (fallbackTrigger && typeof fallbackTrigger.focus === 'function') {
        fallbackTrigger.focus();
      }
    }
    lastFocusedTrigger = null;
  }

  closeLightboxBtn.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  function stepLightbox(delta) {
    activeLightboxIndex = (activeLightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
    if (lightboxItems === ARTWORKS && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#art=${lightboxItems[activeLightboxIndex].id}`);
    }
  }

  lbPrevBtn.addEventListener('click', () => stepLightbox(-1));
  lbNextBtn.addEventListener('click', () => stepLightbox(1));

  // Bidirectional Tinder card swipe inside Lightbox media
  if (lightboxMedia) {
    attachTinderSwipe({
      stage: lightboxMedia,
      activeImg: lightboxImg,
      underImg: lbUnderImg,
      canSwipe: () => !lightboxMedia.classList.contains('is-detail-zoom'),
      getPreviewIndex: () => activeLightboxIndex,
      getPreviewList: () => lightboxItems,
      onStep: (delta) => stepLightbox(delta)
    });
  }

  if (lbDetailBtn) {
    lbDetailBtn.addEventListener('click', toggleDetailZoom);
  }

  if (lightboxImg) {
    lightboxImg.addEventListener('click', () => {
      if (lightboxMedia && lightboxMedia.classList.contains('is-detail-zoom')) {
        resetDetailZoom();
      }
    });
  }

  lbSaveBtn.addEventListener('click', () => {
    if (lightboxItems === ARTWORKS && ARTWORKS[activeLightboxIndex]) {
      toggleSave(ARTWORKS[activeLightboxIndex].id);
    }
  });

  lbInquireBtn.addEventListener('click', () => {
    const isArtworkMode = lightboxItems === ARTWORKS;
    const item = lightboxItems[activeLightboxIndex];
    closeLightbox();
    if (isArtworkMode) {
      openInquiry('Buy Original', `${item.code} · ${item.title}`);
    } else {
      openInquiry('Custom Commission', `${item.title} (Freedom Park)`);
    }
  });

  // ==================== ABOUT & STUDIO PROFILE ====================
  function renderStudioAbout() {
    const artistBioEl = document.getElementById('studioArtistBio');
    const founderEl = document.getElementById('studioFounderNote');
    const locEl = document.getElementById('studioMetaLocation');
    const trainingEl = document.getElementById('studioMetaTraining');
    const photoSlot = document.getElementById('studioPhotoSlot');
    const exhibitionsList = document.getElementById('studioExhibitionsList');

    if (artistBioEl && Array.isArray(STUDIO_CONFIG.artistBio) && STUDIO_CONFIG.artistBio.length > 0) {
      artistBioEl.innerHTML = '';
      STUDIO_CONFIG.artistBio.forEach((paragraph) => {
        const p = document.createElement('p');
        p.textContent = paragraph;
        artistBioEl.appendChild(p);
      });
    }
    if (founderEl) {
      founderEl.textContent =
        STUDIO_CONFIG.founderBio ||
        '[FOUNDER & PRACTICE NOTE PLACEHOLDER: Set STUDIO_CONFIG.founderBio in studio-core.js when ready.]';
    }
    if (locEl) {
      locEl.textContent = STUDIO_CONFIG.address || STUDIO_CONFIG.locationLabel || 'Bengaluru, India';
    }
    if (trainingEl) {
      trainingEl.textContent = STUDIO_CONFIG.artistTraining || 'Karnataka Chitrakala Parishath';
    }
    if (photoSlot) {
      if (STUDIO_CONFIG.studioPhoto) {
        const w = STUDIO_CONFIG.studioPhotoWidth || 864;
        const h = STUDIO_CONFIG.studioPhotoHeight || 1080;
        photoSlot.innerHTML = `<img src="${STUDIO_CONFIG.studioPhoto}" width="${w}" height="${h}" alt="${STUDIO_CONFIG.studioPhotoAlt || 'INGRAA STUDIO space'}" loading="lazy" />`;
      } else {
        photoSlot.innerHTML = `
          <div class="studio-photo-placeholder" role="img" aria-label="Upcoming studio photograph placeholder">
            <svg aria-hidden="true" viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.3">
              <rect x="6" y="8" width="36" height="32" rx="4" />
              <line x1="6" y1="30" x2="42" y2="30" />
              <circle cx="17" cy="18" r="3" />
              <polyline points="14 30 24 20 35 30" />
            </svg>
            <strong>[STUDIO PHOTO SLOT: UPCOMING]</strong>
            <span>Set STUDIO_CONFIG.studioPhoto in studio-core.js to drop in your studio portrait or space photograph.</span>
          </div>
        `;
      }
    }
    if (exhibitionsList) {
      const shows = Array.isArray(STUDIO_CONFIG.exhibitions) ? STUDIO_CONFIG.exhibitions : [];
      if (shows.length > 0) {
        exhibitionsList.innerHTML = shows.map((item) => `
          <div class="ledger-row">
            <span class="mono-micro">${item.year || ''}</span>
            <strong>${item.title || ''}</strong>
            <span class="ledger-loc">${item.venue || ''}</span>
            <span class="ledger-status">${item.status || 'Listed'}</span>
          </div>
        `).join('');
      } else {
        exhibitionsList.innerHTML = `
          <div class="ledger-empty">
            <strong>[EXHIBITIONS &amp; SHOWS: UPCOMING]</strong>
            <span>Exhibition history and upcoming gallery dates can be added via STUDIO_CONFIG.exhibitions in studio-core.js.</span>
          </div>
        `;
      }
    }
  }

  function renderStudioEvolution() {
    const showcase = document.getElementById('sketchToWallShowcase');
    if (!showcase || !SKETCH_TO_WALL) return;

    const sketches = Array.isArray(SKETCH_TO_WALL.sketches) ? SKETCH_TO_WALL.sketches : [];
    const murals = Array.isArray(SKETCH_TO_WALL.murals) ? SKETCH_TO_WALL.murals : [];
    const allEvolutionItems = [...sketches, ...murals];
    const satyagraha = murals[0];
    const purnaSwaraj = murals[1];
    const ahimsa = murals[2];
    const industry = murals[3];

    const renderCard = (item, variantClass = '') => {
      if (!item) return '';
      const evoIdx = allEvolutionItems.indexOf(item);
      return `
        <figure class="evolution-card ${variantClass}">
          <button type="button" class="evolution-card-trigger" data-open-evolution="${evoIdx}" aria-label="View ${item.title} full size">
            <span class="evolution-card-frame">
              <img src="${item.image}" width="${item.imageWidth}" height="${item.imageHeight}" loading="lazy" decoding="async" alt="${item.alt || item.title}" />
            </span>
            <span class="evolution-card-cap">
              <span class="mono-micro">${item.tag || ''}</span>
              <strong>${item.title || ''}</strong>
            </span>
          </button>
        </figure>
      `;
    };

    showcase.innerHTML = `
      <div class="evolution-head">
        <div>
          <span class="section-kicker">${SKETCH_TO_WALL.kicker || 'ARTIST EVOLUTION'}</span>
          <h3 class="evolution-title">${SKETCH_TO_WALL.title}</h3>
        </div>
        <p class="evolution-desc">${SKETCH_TO_WALL.description}</p>
      </div>

      <article class="evolution-stage-card glass-panel">
        <div class="evolution-card-bar">
          <span class="mono-tag">01 · PAPER &amp; INK STUDIES</span>
          <strong>Original Portrait Sketches</strong>
        </div>
        <div class="evolution-sketch-grid">
          ${sketches.map((item) => renderCard(item)).join('')}
        </div>
      </article>

      <article class="evolution-stage-card glass-panel">
        <div class="evolution-card-bar">
          <span class="mono-tag">02 · FREEDOM PARK, BENGALURU</span>
          <strong>From Pencil Strokes to Public Wall Display</strong>
        </div>
        <div class="evolution-murals-top">
          ${renderCard(ahimsa, 'evolution-card-portrait')}
          <div class="evolution-murals-right">
            <div class="evolution-callout">
              <span class="mono-micro">CIVIC SCALE TRANSITION</span>
              <p>Each monochrome portrait study moved directly from paper onto outdoor civic walls in warm ochre and saffron tones celebrating India's freedom struggle.</p>
            </div>
            ${renderCard(satyagraha, 'evolution-card-wide')}
          </div>
        </div>
        <div class="evolution-murals-bottom">
          ${renderCard(purnaSwaraj, 'evolution-card-wide')}
          ${renderCard(industry, 'evolution-card-wide')}
        </div>
      </article>
    `;

    showcase.querySelectorAll('[data-open-evolution]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const idx = Number(btn.dataset.openEvolution);
        if (Number.isInteger(idx)) {
          openLightbox(idx, e.currentTarget, allEvolutionItems);
        }
      });
    });
  }

  function getDonateIcon(id) {
    if (id === 'floppy') {
      return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 3h11l3 3v15H5V3Z" /><rect x="8" y="3" width="7" height="5" /><rect x="8" y="13" width="8" height="6" rx="1" /></svg>';
    }
    if (id === 'gramophone') {
      return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.4" /><path d="M7.5 8.5a6.5 6.5 0 0 1 9 0" /></svg>';
    }
    if (id === 'cds') {
      return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.8" /><line x1="12" y1="3" x2="12" y2="9.2" /></svg>';
    }
    return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="8.5" cy="12" r="1.8" /><circle cx="15.5" cy="12" r="1.8" /><line x1="10.3" y1="12" x2="13.7" y2="12" /></svg>';
  }

  function renderDonateSection() {
    const grid = document.getElementById('donateGrid');
    if (!grid || !Array.isArray(DONATION_DRIVES) || DONATION_DRIVES.length === 0) return;

    grid.innerHTML = DONATION_DRIVES.map((item) => `
      <article class="donate-card glass-panel">
        <div class="donate-card-top">
          <span class="mono-micro">${item.kicker}</span>
          <span class="donate-icon">${getDonateIcon(item.id)}</span>
        </div>
        <h3>${item.title}</h3>
        <p class="donate-accepts">${item.accepts}</p>
        <p class="donate-becomes">
          <span class="mono-micro">SECOND LIFE AS ART</span>
          ${item.becomes}
        </p>
        <div class="donate-actions">
          <button type="button" class="btn-glass donate-cta-btn" data-donate-ref="${item.prefill}">${item.ctaLabel}</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-donate-ref]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        openInquiry('Donate Media', btn.dataset.donateRef || 'Media Donation', e.currentTarget);
      });
    });
  }

  // ==================== CONTACT DESK, VCARD & UNIFIED INQUIRY ====================
  async function copyTextWithToast(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    } catch {
      showToast('Copy unavailable in this browser');
      return false;
    }
  }

  function downloadVCard() {
    if (!CORE.buildVCard) return;
    const vcf = CORE.buildVCard(STUDIO_CONFIG, STUDIO_CONFIG.siteUrl || window.location.href);
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ingraa-studio.vcf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Saved contact card (.vcf)');
  }

  function renderContactDesk() {
    const actionsGrid = document.getElementById('contactActionsGrid');
    if (!actionsGrid) return;

    const emailVal = STUDIO_CONFIG.email;
    const waVal = STUDIO_CONFIG.whatsapp;
    const phoneVal = STUDIO_CONFIG.phone;
    const igHandle = STUDIO_CONFIG.handle || '@ingraa_studio';
    const igUrl = STUDIO_CONFIG.instagramUrl || 'https://instagram.com/ingraa_studio';

    const channels = [
      {
        id: 'contactEmailAction',
        label: 'Email Studio',
        value: emailVal || '[EMAIL PLACEHOLDER: studio-core.js]',
        href: emailVal ? `mailto:${emailVal}` : '#contact',
        configured: Boolean(emailVal),
        badge: emailVal ? 'Mail' : 'Placeholder',
        copyable: true
      },
      {
        id: 'contactWhatsappAction',
        label: 'WhatsApp',
        value: waVal || '[WHATSAPP PLACEHOLDER: studio-core.js]',
        href: waVal ? `https://wa.me/${waVal.replace(/\D/g, '')}` : '#contact',
        configured: Boolean(waVal),
        badge: waVal ? 'Message' : 'Placeholder',
        external: Boolean(waVal)
      },
      {
        id: 'contactCallAction',
        label: 'Direct Call',
        value: phoneVal || '[PHONE PLACEHOLDER: studio-core.js]',
        href: phoneVal ? `tel:${phoneVal.replace(/[^\d+]/g, '')}` : '#contact',
        configured: Boolean(phoneVal),
        badge: phoneVal ? 'Call' : 'Placeholder'
      },
      {
        id: 'contactInstagramAction',
        label: 'Instagram',
        value: igHandle,
        href: igUrl,
        configured: true,
        badge: 'Profile',
        external: true
      }
    ];

    actionsGrid.innerHTML = channels.map((ch) => {
      const attrs = ch.configured
        ? (ch.external ? 'target="_blank" rel="noopener noreferrer"' : '')
        : 'aria-disabled="true" data-placeholder-channel="true"';
      const copyBtn = ch.copyable
        ? `<button type="button" class="contact-copy-btn" id="copyEmailBtn" ${ch.configured ? '' : 'aria-disabled="true"'}>Copy</button>`
        : '';

      return `
        <div class="contact-action-row">
          <a class="contact-action-card" id="${ch.id}" href="${ch.href}" ${attrs}>
            <div class="contact-action-main">
              <span class="mono-micro">${ch.label}</span>
              <strong>${ch.value}</strong>
            </div>
            <span class="contact-action-badge">${ch.badge}</span>
          </a>
          ${copyBtn}
        </div>
      `;
    }).join('');

    actionsGrid.querySelectorAll('[data-placeholder-channel="true"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Placeholder channel: configure in studio-core.js');
      });
    });

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', () => {
        if (!emailVal) {
          showToast('Email placeholder: configure STUDIO_CONFIG.email');
          return;
        }
        copyTextWithToast(emailVal, 'Studio email copied');
      });
    }
  }

  function bindInquiryForm(opts) {
    const form = document.getElementById(opts.formId);
    const summaryEl = document.getElementById(opts.summaryId);
    const errorEl = document.getElementById(opts.errorId);
    const briefEl = document.getElementById(opts.briefId);
    const noteEl = document.getElementById(opts.noteId);
    const copyBtn = document.getElementById(opts.copyBtnId);
    const whatsappBtn = opts.whatsappBtnId ? document.getElementById(opts.whatsappBtnId) : null;
    const mailtoBtn = document.getElementById(opts.mailtoBtnId);
    const resetBtn = document.getElementById(opts.resetBtnId);
    const nameInput = document.getElementById(opts.nameId);
    const emailInput = document.getElementById(opts.emailId);
    const messageInput = document.getElementById(opts.messageId);
    const referenceInput = document.getElementById(opts.referenceId);
    const disciplineInput = document.getElementById(opts.disciplineId);

    if (!form) return;
    let lastBrief = '';

    [nameInput, emailInput, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        input.removeAttribute('aria-invalid');
        if (errorEl) errorEl.hidden = true;
      });
      if (opts.scrollOnFocus) {
        input.addEventListener('focus', () => {
          setTimeout(() => {
            input.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }, 180);
        });
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = {
        discipline: disciplineInput ? disciplineInput.value : 'Studio Inquiry',
        reference: referenceInput ? referenceInput.value : '',
        name: nameInput ? nameInput.value : '',
        email: emailInput ? emailInput.value : '',
        message: messageInput ? messageInput.value : ''
      };

      const check = CORE.validateInquiryInput
        ? CORE.validateInquiryInput(payload)
        : { valid: true, fields: {}, error: '' };

      if (!check.valid) {
        if (nameInput) nameInput.setAttribute('aria-invalid', String(Boolean(check.fields.name)));
        if (emailInput) emailInput.setAttribute('aria-invalid', String(Boolean(check.fields.email)));
        if (messageInput) messageInput.setAttribute('aria-invalid', String(Boolean(check.fields.message)));
        if (errorEl) {
          errorEl.textContent = check.error;
          errorEl.hidden = false;
        }
        const firstBad = [nameInput, emailInput, messageInput].find((el) => el && el.getAttribute('aria-invalid') === 'true');
        if (firstBad) firstBad.focus();
        return;
      }

      lastBrief = CORE.buildInquiryBrief ? CORE.buildInquiryBrief(payload) : payload.message;
      const mailtoUri = CORE.buildInquiryMailto ? CORE.buildInquiryMailto(STUDIO_CONFIG.email, payload) : null;
      const waUri = CORE.buildInquiryWhatsApp ? CORE.buildInquiryWhatsApp(STUDIO_CONFIG.whatsapp, payload) : null;

      if (briefEl) briefEl.textContent = lastBrief;
      if (noteEl) {
        noteEl.textContent = waUri || mailtoUri
          ? 'Send this prepared brief directly via WhatsApp, open it in your email app, or copy it.'
          : 'Brief prepared locally. Copy the brief below or configure studio contact channels.';
      }
      if (whatsappBtn) {
        if (waUri) {
          whatsappBtn.href = waUri;
          whatsappBtn.target = '_blank';
          whatsappBtn.rel = 'noopener noreferrer';
          whatsappBtn.setAttribute('aria-disabled', 'false');
          whatsappBtn.textContent = 'Send via WhatsApp';
        } else {
          whatsappBtn.href = '#contact';
          whatsappBtn.removeAttribute('target');
          whatsappBtn.removeAttribute('rel');
          whatsappBtn.setAttribute('aria-disabled', 'true');
          whatsappBtn.textContent = 'WhatsApp Pending Config';
        }
      }
      if (mailtoBtn) {
        if (mailtoUri) {
          mailtoBtn.href = mailtoUri;
          mailtoBtn.setAttribute('aria-disabled', 'false');
          mailtoBtn.textContent = 'Open in Email App';
        } else {
          mailtoBtn.href = '#contact';
          mailtoBtn.setAttribute('aria-disabled', 'true');
          mailtoBtn.textContent = 'Email App Pending Config';
        }
      }

      if (errorEl) errorEl.hidden = true;
      form.hidden = true;
      if (summaryEl) summaryEl.hidden = false;
      if (whatsappBtn && waUri) {
        whatsappBtn.focus();
      } else if (copyBtn) {
        copyBtn.focus();
      }
      showToast('Inquiry brief ready');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (lastBrief) copyTextWithToast(lastBrief, 'Inquiry brief copied');
      });
    }

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', (e) => {
        if (whatsappBtn.getAttribute('aria-disabled') === 'true') {
          e.preventDefault();
          showToast('Configure STUDIO_CONFIG.whatsapp to enable WhatsApp launch');
        }
      });
    }

    if (mailtoBtn) {
      mailtoBtn.addEventListener('click', (e) => {
        if (mailtoBtn.getAttribute('aria-disabled') === 'true') {
          e.preventDefault();
          showToast('Configure STUDIO_CONFIG.email to enable email launch');
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (opts.closeOnReset) {
          closeInquiry();
        } else {
          if (summaryEl) summaryEl.hidden = true;
          form.hidden = false;
          if (nameInput) nameInput.focus();
        }
      });
    }
  }

  // Contact Desk intent chips & utility triggers
  const intentChips = Array.from(document.querySelectorAll('.intent-chip'));
  const contactIntentInput = document.getElementById('contactIntent');
  const contactMessageInput = document.getElementById('contactMessage');
  const intentPlaceholders = {
    'Buy Original': 'Share which painting you are interested in, preferred framing, or shipping city...',
    'Custom Commission': 'Share wall dimensions, room lighting photos, palette mood, and target timeline...',
    'Studio Viewing': 'Share your preferred date window to visit and inspect works in natural light...',
    'Gallery / Press': 'Share exhibition schedule, publication context, or loan inquiry...',
    'Donate Media': 'Share what you have (e.g. approx count of floppy discs, CDs, or vinyl records) and your city / drop-off area...'
  };

  intentChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const intent = chip.dataset.intent;
      intentChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      if (contactIntentInput) contactIntentInput.value = intent;
      if (contactMessageInput && intentPlaceholders[intent]) {
        contactMessageInput.placeholder = intentPlaceholders[intent];
      }
    });
  });

  const saveVcfBtn = document.getElementById('saveVcfBtn');
  if (saveVcfBtn) saveVcfBtn.addEventListener('click', downloadVCard);
  const contactShareBtn = document.getElementById('contactShareBtn');
  if (contactShareBtn) contactShareBtn.addEventListener('click', shareStudio);

  // ==================== INQUIRY DRAWER ====================
  function openInquiry(discipline = 'Buy Original', reference = '', triggerEl = null) {
    lastFocusedTrigger = triggerEl || document.activeElement;
    inquiryForm.hidden = false;
    inquirySuccess.hidden = true;
    formError.hidden = true;
    inqDiscipline.value = discipline;
    inqReference.value = reference;
    const inqMsgInput = document.getElementById('inqMessage');
    if (inqMsgInput && intentPlaceholders[discipline]) {
      inqMsgInput.placeholder = intentPlaceholders[discipline];
    }
    inquiryDrawer.hidden = false;
    document.body.classList.add('modal-open');
    if (releaseFocusTrap) releaseFocusTrap();
    releaseFocusTrap = trapFocus(inquiryDrawer, closeInquiry);
  }

  function closeInquiry() {
    inquiryDrawer.hidden = true;
    document.body.classList.remove('modal-open');
    if (releaseFocusTrap) {
      releaseFocusTrap();
      releaseFocusTrap = null;
    }
    if (lastFocusedTrigger && lastFocusedTrigger.isConnected && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    } else {
      const fallbackTrigger =
        galleryStage.querySelector(`[data-open-art="${activeLightboxIndex}"]`) ||
        galleryStage.querySelector('[data-open-art]') ||
        (resetFilterBtn && !emptySavedState.hidden ? resetFilterBtn : null) ||
        document.querySelector(`.filter-pill[data-filter="${activeFilter}"]`);
      if (fallbackTrigger && typeof fallbackTrigger.focus === 'function') {
        fallbackTrigger.focus();
      }
    }
    lastFocusedTrigger = null;
  }

  ['openInquiryBtn', 'footerInquireBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', (e) => openInquiry('Buy Original', '', e.currentTarget));
  });

  document.getElementById('closeInquiryBtn').addEventListener('click', closeInquiry);
  inquiryDrawer.addEventListener('click', (e) => {
    if (e.target === inquiryDrawer) closeInquiry();
  });

  bindInquiryForm({
    formId: 'contactForm',
    summaryId: 'contactSummary',
    errorId: 'contactError',
    briefId: 'contactBriefPreview',
    noteId: 'contactSummaryNote',
    whatsappBtnId: 'contactWhatsappBtn',
    copyBtnId: 'contactCopyBriefBtn',
    mailtoBtnId: 'contactMailtoBtn',
    resetBtnId: 'contactResetBtn',
    disciplineId: 'contactIntent',
    referenceId: 'contactReference',
    nameId: 'contactName',
    emailId: 'contactEmail',
    messageId: 'contactMessage',
    scrollOnFocus: false,
    closeOnReset: false
  });

  bindInquiryForm({
    formId: 'inquiryForm',
    summaryId: 'inquirySuccess',
    errorId: 'formError',
    briefId: 'inqBriefPreview',
    noteId: 'inqSummaryNote',
    whatsappBtnId: 'inqWhatsappBtn',
    copyBtnId: 'inqCopyBriefBtn',
    mailtoBtnId: 'inqMailtoBtn',
    resetBtnId: 'newInquiryBtn',
    disciplineId: 'inqDiscipline',
    referenceId: 'inqReference',
    nameId: 'inqName',
    emailId: 'inqEmail',
    messageId: 'inqMessage',
    scrollOnFocus: true,
    closeOnReset: true
  });

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lightboxModal.hidden) closeLightbox();
      if (!inquiryDrawer.hidden) closeInquiry();
    } else if (!lightboxModal.hidden) {
      if (e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    }
  });

  // Scroll Choreography (rAF Progress, Reveal & Desktop Subtle Depth)
  function initSmoothScrollChoreography() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const heroFrame = document.querySelector('.hero-glass-frame');
    let ticking = false;

    function updateScrollFrame() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      siteHeader.classList.toggle('is-scrolled', scrollY > 40);

      if (scrollY < 160) {
        setNavActive(null);
      }

      if (scrollProgress) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
        scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (heroFrame && !prefersReducedMotion && window.matchMedia('(pointer: fine) and (min-width: 1041px)').matches) {
        const heroLimit = window.innerHeight || 900;
        const ratio = Math.min(1, Math.max(0, scrollY / heroLimit));
        heroFrame.style.transform = `translate3d(0, ${(-ratio * 14).toFixed(2)}px, 0)`;
      } else if (heroFrame && heroFrame.style.transform) {
        heroFrame.style.transform = '';
      }

      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollFrame);
      }
    }, { passive: true });

    updateScrollFrame();

    const revealEls = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    revealEls.forEach((el) => revObserver.observe(el));
  }

  initSmoothScrollChoreography();

  function applyDeepLink(hash) {
    if (!CORE.parseDeepLinkHash) return;
    const target = CORE.parseDeepLinkHash(hash);
    if (target.type === 'art') {
      const idx = ARTWORKS.findIndex((a) => a.id.toLowerCase() === target.id);
      if (idx !== -1) openLightbox(idx);
    }
  }

  window.addEventListener('hashchange', () => applyDeepLink(window.location.hash));

  // Sync dynamic counts & Initial Render
  const mediaCount = new Set(ARTWORKS.map((item) => item.category)).size || 3;
  const worksCountEl = document.getElementById('worksCount');
  const seriesCountEl = document.getElementById('seriesCount');
  const heroWorksEl = document.getElementById('heroWorksCount');
  const heroMediaEl = document.getElementById('heroMediaCount');
  if (worksCountEl) worksCountEl.textContent = pad2(ARTWORKS.length);
  if (seriesCountEl) seriesCountEl.textContent = pad2(mediaCount);
  if (heroWorksEl) heroWorksEl.textContent = pad2(ARTWORKS.length);
  if (heroMediaEl) heroMediaEl.textContent = pad2(mediaCount);

  setHeroArtwork(0);
  updateSavedCounter();
  renderGallery();
  renderStudioAbout();
  renderStudioEvolution();
  renderDonateSection();
  renderContactDesk();
  applyDeepLink(window.location.hash);
})();
