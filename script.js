/* ==========================================================================
   INGRAA STUDIO - Interactive Handpaintings Showcase
   ========================================================================== */

(() => {
  'use strict';

  const CORE = window.INGRAA_CORE || {};
  const STUDIO_CONFIG = CORE.STUDIO_CONFIG || {};
  const ARTWORKS = CORE.ARTWORKS || [];

  // State
  const STORAGE_SAVED = 'ingraa_saved_ids';
  const STORAGE_THEME = 'ingraa_theme';

  let savedIds = loadSavedIds();
  let activeFilter = 'all';
  let activeView = 'plates';
  let activeLightboxIndex = 0;
  let toastTimer = null;
  let releaseFocusTrap = null;
  let lastFocusedTrigger = null;

  // DOM References
  const htmlEl = document.documentElement;
  const siteHeader = document.getElementById('siteHeader');
  const themeToggle = document.getElementById('themeToggle');
  const mobileShareBtn = document.getElementById('mobileShareBtn');
  const scrollProgress = document.getElementById('scrollProgress');

  const galleryStage = document.getElementById('galleryStage');
  const emptySavedState = document.getElementById('emptySavedState');
  const emptyStateText = document.getElementById('emptyStateText');
  const savedCountEl = document.getElementById('savedCount');
  const resetFilterBtn = document.getElementById('resetFilterBtn');

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');
  const lightboxImg = document.getElementById('lightboxImg');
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
    const shareData = {
      title: STUDIO_CONFIG.name || 'INGRAA STUDIO',
      text: STUDIO_CONFIG.disciplineSummary || 'Original handpaintings and custom commissions by INGRAA STUDIO.',
      url: window.location.href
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
      await navigator.clipboard.writeText(window.location.href);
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

  function getFilteredArtworks() {
    if (activeFilter === 'all') return ARTWORKS;
    if (activeFilter === 'saved') {
      return ARTWORKS.filter((item) => savedIds.includes(item.id));
    }
    if (activeFilter === 'available') {
      return ARTWORKS.filter((item) => String(item.availability || '').toLowerCase() === 'available');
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
      const codeMeta = `${art.code} · ${art.year}${art.placeholderPhoto ? ' · PREVIEW' : ''}`;
      return `
        <article class="art-card" data-span="${art.span}" data-aspect="${art.aspect}">
          <button type="button" class="art-card-trigger" data-open-art="${idx}" aria-label="Open ${art.title} (${art.code})">
            <span class="art-img-box">
              <img src="${art.image}" width="${art.imageWidth}" height="${art.imageHeight}" alt="${art.alt}" loading="lazy" />
            </span>
            <span class="art-card-meta">
              <span class="art-card-left">
                <span class="mono-micro">${codeMeta}</span>
                <span class="art-card-title">${art.title}</span>
              </span>
              <span class="art-card-right">
                <span class="art-card-sub">${art.categoryLabel}</span>
                <span class="card-availability">${art.availability || 'Available'}</span>
              </span>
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
  }

  // Event delegation for Gallery & Hero Inspect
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
    const art = ARTWORKS[activeLightboxIndex];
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
      const art = ARTWORKS[activeLightboxIndex] || {};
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
    const art = ARTWORKS[activeLightboxIndex];
    resetDetailZoom();
    lightboxImg.src = art.image;
    lightboxImg.width = art.imageWidth;
    lightboxImg.height = art.imageHeight;
    lightboxImg.alt = art.alt;
    lbCode.textContent = art.placeholderPhoto ? `${art.code} · PREVIEW PHOTO` : art.code;
    lbTitle.textContent = art.title;
    lbCategory.textContent = art.categoryLabel;
    lbNote.textContent = art.note;
    lbMedium.textContent = art.medium;
    lbDimensions.textContent = art.dimensions;
    if (lbFramed) lbFramed.textContent = art.framed || 'Unframed';
    if (lbAvailability) lbAvailability.textContent = art.availability || 'Available';
    lbEdition.textContent = art.edition;
    lbYear.textContent = art.year;
    syncLightboxSaveState();
  }

  function openLightbox(index, triggerEl = null) {
    lastFocusedTrigger = triggerEl || document.activeElement;
    activeLightboxIndex = (index + ARTWORKS.length) % ARTWORKS.length;
    renderLightbox();
    lightboxModal.hidden = false;
    document.body.classList.add('modal-open');
    if (releaseFocusTrap) releaseFocusTrap();
    releaseFocusTrap = trapFocus(lightboxModal, closeLightbox);
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#art=${ARTWORKS[activeLightboxIndex].id}`);
    }
  }

  function closeLightbox() {
    resetDetailZoom();
    lightboxModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (releaseFocusTrap) {
      releaseFocusTrap();
      releaseFocusTrap = null;
    }
    if (window.location.hash.startsWith('#art=') && window.history && window.history.replaceState) {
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
    activeLightboxIndex = (activeLightboxIndex + delta + ARTWORKS.length) % ARTWORKS.length;
    renderLightbox();
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#art=${ARTWORKS[activeLightboxIndex].id}`);
    }
  }

  lbPrevBtn.addEventListener('click', () => stepLightbox(-1));
  lbNextBtn.addEventListener('click', () => stepLightbox(1));

  // Touch swipe inside Lightbox media
  if (lightboxMedia) {
    let touchStartX = 0;
    let touchStartY = 0;
    lightboxMedia.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });
    lightboxMedia.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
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
    toggleSave(ARTWORKS[activeLightboxIndex].id);
  });

  lbInquireBtn.addEventListener('click', () => {
    const art = ARTWORKS[activeLightboxIndex];
    closeLightbox();
    openInquiry('Buy Original', `${art.code} · ${art.title}`);
  });

  // ==================== ABOUT & STUDIO PROFILE ====================
  function renderStudioAbout() {
    const founderEl = document.getElementById('studioFounderNote');
    const locEl = document.getElementById('studioMetaLocation');
    const hoursEl = document.getElementById('studioMetaHours');
    const photoSlot = document.getElementById('studioPhotoSlot');
    const exhibitionsList = document.getElementById('studioExhibitionsList');

    if (founderEl) {
      founderEl.textContent =
        STUDIO_CONFIG.founderBio ||
        '[FOUNDER & PRACTICE NOTE PLACEHOLDER: Set STUDIO_CONFIG.founderBio in studio-core.js when ready.]';
    }
    if (locEl) {
      locEl.textContent = STUDIO_CONFIG.address || STUDIO_CONFIG.locationLabel || 'Mumbai & Bengaluru, India';
    }
    if (hoursEl) {
      hoursEl.textContent = STUDIO_CONFIG.hours || '[HOURS PLACEHOLDER: By appointment]';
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
    const vcf = CORE.buildVCard(STUDIO_CONFIG, window.location.href);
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
    const igHandle = STUDIO_CONFIG.handle || '@ingraa.studio';
    const igUrl = STUDIO_CONFIG.instagramUrl || 'https://instagram.com/ingraa.studio';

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
        href: phoneVal ? `tel:${phoneVal}` : '#contact',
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

      if (briefEl) briefEl.textContent = lastBrief;
      if (noteEl) {
        noteEl.textContent = mailtoUri
          ? 'Open this prepared brief in your mail app or copy it to paste into WhatsApp or DM.'
          : 'Brief prepared locally. Studio email is currently a placeholder, so copy the brief below or add STUDIO_CONFIG.email.';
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
      if (copyBtn) copyBtn.focus();
      showToast('Inquiry brief ready');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (lastBrief) copyTextWithToast(lastBrief, 'Inquiry brief copied');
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
    'Gallery / Press': 'Share exhibition schedule, publication context, or loan inquiry...'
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
  const availableCount = ARTWORKS.filter(
    (item) => String(item.availability || '').toLowerCase() === 'available'
  ).length;
  const worksCountEl = document.getElementById('worksCount');
  const availableCountEl = document.getElementById('availableCount');
  const heroWorksEl = document.getElementById('heroWorksCount');
  const heroAvailableEl = document.getElementById('heroAvailableCount');
  if (worksCountEl) worksCountEl.textContent = pad2(ARTWORKS.length);
  if (availableCountEl) availableCountEl.textContent = pad2(availableCount);
  if (heroWorksEl) heroWorksEl.textContent = pad2(ARTWORKS.length);
  if (heroAvailableEl) heroAvailableEl.textContent = pad2(availableCount);

  updateSavedCounter();
  renderGallery();
  renderStudioAbout();
  renderContactDesk();
  applyDeepLink(window.location.hash);
})();
