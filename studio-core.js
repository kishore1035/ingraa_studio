/* ==========================================================================
   INGRAA STUDIO - Core Registry & Stateless Studio Utilities
   Shared by browser UI (window.INGRAA_CORE) and Node unit tests.
   ========================================================================== */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.INGRAA_CORE = factory();
  }
}(typeof self !== 'undefined' ? self : this, () => {
  'use strict';

  /**
   * Editable Studio Configuration.
   * Nullable fields render guarded [PLACEHOLDER] states until configured.
   */
  const STUDIO_CONFIG = {
    name: 'INGRAA STUDIO',
    tagline: 'Original Handpaintings',
    handle: '@ingraa.studio',
    instagramUrl: 'https://instagram.com/ingraa.studio',
    locationLabel: 'Mumbai & Bengaluru, India',
    email: null,
    whatsapp: null,
    phone: null,
    address: null,
    hours: null,
    founderBio: null,
    studioPhoto: null,
    studioPhotoAlt: 'INGRAA STUDIO painting atelier and worktable',
    studioPhotoWidth: 864,
    studioPhotoHeight: 1080,
    disciplineSummary:
      'INGRAA STUDIO creates original handpaintings on canvas, works on cotton paper, and custom commissions for private spaces.',
    exhibitions: []
  };

  const ARTWORKS = [
    {
      id: 'ig-001',
      code: 'IG-001',
      title: 'Quiet Study I',
      category: 'canvas',
      categoryLabel: 'Original Canvas',
      year: '2026',
      medium: 'Acrylic, lime pigment & gesso on stretched linen',
      dimensions: '120 x 96 cm',
      edition: 'Unique Painting',
      framed: 'Unframed (gallery depth)',
      availability: 'Available',
      image: 'assets/art-hero.jpg',
      imageWidth: 864,
      imageHeight: 1152,
      detailOrigin: '50% 42%',
      placeholderPhoto: true,
      alt: 'Temporary preview artwork slot for Quiet Study I handpainting by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Preview slot awaiting studio photography. Layered matte pigment balanced against open raw ground for calm room light.'
    },
    {
      id: 'ig-002',
      code: 'IG-002',
      title: 'Horizon Study II',
      category: 'canvas',
      categoryLabel: 'Original Canvas',
      year: '2026',
      medium: 'Charcoal, dilute acrylic & oil stick on raw linen',
      dimensions: '110 x 150 cm',
      edition: 'Unique Painting',
      framed: 'Unframed (rolled or stretched)',
      availability: 'Available',
      image: 'assets/art-charcoal-horizon.jpg',
      imageWidth: 1152,
      imageHeight: 864,
      detailOrigin: '48% 54%',
      placeholderPhoto: true,
      alt: 'Temporary preview artwork slot for Horizon Study II painting on linen by INGRAA STUDIO',
      span: 'wide',
      aspect: '4-3',
      note: 'Preview slot awaiting final painting photography. Thin earth washes worked into unprimed linen with dry pigment edges.'
    },
    {
      id: 'ig-003',
      code: 'IG-003',
      title: 'Layered Ground III',
      category: 'mixed',
      categoryLabel: 'Mixed Media',
      year: '2025',
      medium: 'Heavy gesso, mineral binder & acrylic on wood panel',
      dimensions: '90 x 90 cm',
      edition: 'Unique Painting',
      framed: 'Ready to hang on cradle panel',
      availability: 'Commission Study',
      image: 'assets/art-plaster-fold.jpg',
      imageWidth: 1024,
      imageHeight: 1024,
      detailOrigin: '50% 48%',
      placeholderPhoto: true,
      alt: 'Temporary preview artwork slot for Layered Ground III mixed media painting by INGRAA STUDIO',
      span: 'square',
      aspect: '1-1',
      note: 'Preview reference showing palette-knife texture and layered surface created for residential scale commissions.'
    },
    {
      id: 'ig-004',
      code: 'IG-004',
      title: 'Deep Tone Study',
      category: 'canvas',
      categoryLabel: 'Original Canvas',
      year: '2026',
      medium: 'Matte oil & cold wax medium on primed cotton canvas',
      dimensions: '105 x 80 cm',
      edition: 'Unique Painting',
      framed: 'Unframed (stretched)',
      availability: 'Available',
      image: 'assets/art-obsidian-form.jpg',
      imageWidth: 864,
      imageHeight: 1152,
      detailOrigin: '52% 45%',
      placeholderPhoto: true,
      alt: 'Temporary preview artwork slot for Deep Tone Study oil painting by INGRAA STUDIO',
      span: 'offset',
      aspect: '3-4',
      note: 'Preview slot awaiting studio photography. Rich velvety underlayers built up with cold wax for subtle satin reflection.'
    },
    {
      id: 'ig-005',
      code: 'IG-005',
      title: 'Spiral Light Study',
      category: 'mixed',
      categoryLabel: 'Mixed Media',
      year: '2025',
      medium: 'Acrylic ink, gouache & dry pigment on braced panel',
      dimensions: '100 x 75 cm',
      edition: 'Unique Painting',
      framed: 'Optional teak shadow frame',
      availability: 'Available',
      image: 'assets/art-photo-stair.jpg',
      imageWidth: 864,
      imageHeight: 1152,
      detailOrigin: '46% 42%',
      placeholderPhoto: true,
      alt: 'Temporary preview artwork slot for Spiral Light Study painting by INGRAA STUDIO',
      span: 'portrait',
      aspect: '3-4',
      note: 'Preview slot awaiting studio photography. Composed around directional brushwork and warm-cool tonal contrast.'
    },
    {
      id: 'ig-006',
      code: 'IG-006',
      title: 'Brush Study VI',
      category: 'paper',
      categoryLabel: 'Works on Paper',
      year: '2026',
      medium: 'Sumi ink, gouache & wash on 640gsm cotton rag',
      dimensions: '92 x 68 cm',
      edition: 'Signed Work on Paper',
      framed: 'Unframed in archival sleeve',
      availability: 'Available',
      image: 'assets/art-ink-void.jpg',
      imageWidth: 864,
      imageHeight: 1152,
      detailOrigin: '50% 50%',
      placeholderPhoto: true,
      alt: 'Temporary preview artwork slot for Brush Study VI painting on cotton paper by INGRAA STUDIO',
      span: 'feature',
      aspect: '4-5',
      note: 'Preview slot awaiting studio photography. Direct hand-brushed gesture leaving breathing room across heavyweight cotton paper.'
    }
  ];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function cleanText(val) {
    return typeof val === 'string' ? val.trim() : '';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanText(email));
  }

  function validateInquiryInput(input = {}) {
    const nameMissing = !cleanText(input.name);
    const emailInvalid = !isValidEmail(input.email);
    const messageMissing = !cleanText(input.message);
    const fields = {
      name: nameMissing,
      email: emailInvalid,
      message: messageMissing
    };

    const issues = [];
    if (nameMissing) issues.push('your name');
    if (emailInvalid) issues.push('a valid email address');
    if (messageMissing) issues.push('a short note');

    return {
      valid: issues.length === 0,
      fields,
      error: issues.length > 0 ? `Please provide ${issues.join(', ')}.` : ''
    };
  }

  function buildInquiryBrief(payload = {}) {
    const discipline = cleanText(payload.discipline || payload.intent) || 'General Inquiry';
    const reference = cleanText(payload.reference) || 'General Studio';
    const name = cleanText(payload.name);
    const email = cleanText(payload.email);
    const message = cleanText(payload.message);

    return [
      'INGRAA STUDIO Inquiry',
      `Topic: ${discipline}`,
      `Reference: ${reference}`,
      `From: ${name} (${email})`,
      '',
      message
    ].join('\n');
  }

  function buildInquiryMailto(studioEmail, payload = {}) {
    const target = cleanText(studioEmail);
    if (!target) return null;

    const discipline = cleanText(payload.discipline || payload.intent) || 'Studio Inquiry';
    const reference = cleanText(payload.reference);
    const subject = reference ? `[INGRAA STUDIO] ${discipline}: ${reference}` : `[INGRAA STUDIO] ${discipline}`;
    const body = buildInquiryBrief(payload);

    return `mailto:${target}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function escapeVCardField(val) {
    return cleanText(val).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  }

  function buildVCard(config = STUDIO_CONFIG, pageUrl = '') {
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${escapeVCardField(config.name || 'INGRAA STUDIO')}`,
      `ORG:${escapeVCardField(config.name || 'INGRAA STUDIO')}`,
      `TITLE:${escapeVCardField(config.tagline || 'Original Handpaintings')}`
    ];

    if (cleanText(config.phone)) {
      lines.push(`TEL;TYPE=WORK,VOICE:${cleanText(config.phone)}`);
    }
    if (cleanText(config.email)) {
      lines.push(`EMAIL;TYPE=INTERNET:${cleanText(config.email)}`);
    }
    if (cleanText(config.address)) {
      lines.push(`ADR;TYPE=WORK:;;${escapeVCardField(config.address)};;;;`);
    }
    if (cleanText(pageUrl)) {
      lines.push(`URL:${cleanText(pageUrl)}`);
    }

    const noteParts = [config.disciplineSummary, config.handle ? `Instagram: ${config.handle}` : '']
      .map(cleanText)
      .filter(Boolean);
    if (noteParts.length > 0) {
      lines.push(`NOTE:${escapeVCardField(noteParts.join(' | '))}`);
    }

    lines.push('END:VCARD');
    return lines.join('\r\n');
  }

  function parseDeepLinkHash(hash) {
    const raw = cleanText(hash).replace(/^#/, '');
    if (!raw) return { type: null, id: null };

    const match = raw.match(/^(art)=([a-z0-9-]+)$/i);
    if (!match) return { type: null, id: null };

    return {
      type: match[1].toLowerCase(),
      id: match[2].toLowerCase()
    };
  }

  return {
    STUDIO_CONFIG,
    ARTWORKS,
    pad2,
    isValidEmail,
    validateInquiryInput,
    buildInquiryBrief,
    buildInquiryMailto,
    buildVCard,
    parseDeepLinkHash
  };
}));
