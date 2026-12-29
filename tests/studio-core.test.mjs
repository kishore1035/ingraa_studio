import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const core = require('../studio-core.js');

test('validateInquiryInput rejects invalid fields and flags them individually', () => {
  const emptyResult = core.validateInquiryInput({ name: '  ', email: 'bad-email', message: '' });
  assert.equal(emptyResult.valid, false);
  assert.equal(emptyResult.fields.name, true);
  assert.equal(emptyResult.fields.email, true);
  assert.equal(emptyResult.fields.message, true);
  assert.ok(emptyResult.error.length > 0);

  const partialResult = core.validateInquiryInput({ name: 'Aarav', email: 'aarav@example.com', message: ' ' });
  assert.equal(partialResult.valid, false);
  assert.equal(partialResult.fields.name, false);
  assert.equal(partialResult.fields.email, false);
  assert.equal(partialResult.fields.message, true);

  const validResult = core.validateInquiryInput({
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    message: 'Interested in IG-001 viewing.'
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.fields, { name: false, email: false, message: false });
  assert.equal(validResult.error, '');
});

test('buildInquiryMailto guards unconfigured email and encodes configured mailto URI', () => {
  const payload = {
    discipline: 'Art Acquisition',
    intent: 'Art Acquisition',
    reference: 'IG-001 - Quiet Fracture',
    name: 'Meera',
    email: 'meera@example.com',
    message: 'Checking availability.'
  };

  assert.equal(core.buildInquiryMailto(null, payload), null);
  assert.equal(core.buildInquiryMailto('   ', payload), null);

  const uri = core.buildInquiryMailto('desk@ingraastudio.com', payload);
  assert.ok(uri.startsWith('mailto:desk@ingraastudio.com?subject='));
  assert.ok(uri.includes(encodeURIComponent('IG-001 - Quiet Fracture')));
  assert.ok(uri.includes(encodeURIComponent('Checking availability.')));
});

test('buildVCard outputs vCard 3.0 omitting null placeholder contact lines', () => {
  const baseCard = core.buildVCard(core.STUDIO_CONFIG, 'https://ingraa.example/#collection');
  assert.ok(baseCard.includes('BEGIN:VCARD'));
  assert.ok(baseCard.includes('VERSION:3.0'));
  assert.ok(baseCard.includes('FN:INGRAA STUDIO'));
  assert.ok(baseCard.includes('URL:https://ingraa.example/#collection'));
  assert.ok(!baseCard.includes('EMAIL;'));
  assert.ok(!baseCard.includes('TEL;'));
  assert.ok(!baseCard.includes('ADR;'));

  const populatedCard = core.buildVCard(
    {
      ...core.STUDIO_CONFIG,
      email: 'desk@ingraastudio.com',
      phone: '+91 98200 00000',
      address: 'Kala Ghoda, Mumbai'
    },
    'https://ingraa.example/'
  );
  assert.ok(populatedCard.includes('EMAIL;TYPE=INTERNET:desk@ingraastudio.com'));
  assert.ok(populatedCard.includes('TEL;TYPE=WORK,VOICE:+91 98200 00000'));
  assert.ok(populatedCard.includes('ADR;TYPE=WORK:;;Kala Ghoda\\, Mumbai;;;;'));
});

test('parseDeepLinkHash resolves artwork hashes and ignores legacy arch or unknown hashes', () => {
  assert.deepEqual(core.parseDeepLinkHash('#art=ig-002'), { type: 'art', id: 'ig-002' });
  assert.deepEqual(core.parseDeepLinkHash('#ART=IG-004'), { type: 'art', id: 'ig-004' });
  assert.deepEqual(core.parseDeepLinkHash('#arch=ar-03'), { type: null, id: null });
  assert.deepEqual(core.parseDeepLinkHash('#collection'), { type: null, id: null });
  assert.deepEqual(core.parseDeepLinkHash(''), { type: null, id: null });
});

test('STUDIO_CONFIG and ARTWORKS use the handpaintings schema without architecture catalog', () => {
  assert.equal(core.ARCH_PROJECTS, undefined);
  assert.equal(core.formatSolarMetrics, undefined);

  const serialized = JSON.stringify({
    STUDIO_CONFIG: core.STUDIO_CONFIG,
    ARTWORKS: core.ARTWORKS
  });
  assert.equal(serialized.includes('\u2014'), false, 'Found em dash in studio data');

  assert.equal(core.STUDIO_CONFIG.tagline, 'Original Handpaintings');
  assert.equal(core.STUDIO_CONFIG.email, null);
  assert.equal(core.STUDIO_CONFIG.whatsapp, null);
  assert.equal(core.STUDIO_CONFIG.phone, null);
  assert.equal(core.STUDIO_CONFIG.studioPhoto, null);
  assert.deepEqual(core.STUDIO_CONFIG.exhibitions, []);

  assert.ok(core.ARTWORKS.length >= 6);
  const validCategories = new Set(['canvas', 'paper', 'mixed']);

  for (const art of core.ARTWORKS) {
    assert.ok(validCategories.has(art.category), `Unexpected category: ${art.category}`);
    assert.ok(typeof art.availability === 'string' && art.availability.length > 0);
    assert.ok(typeof art.framed === 'string' && art.framed.length > 0);
    assert.ok(typeof art.detailOrigin === 'string' && art.detailOrigin.length > 0);
    assert.equal(art.placeholderPhoto, true);
    assert.equal(art.image.includes('arch-'), false);
    assert.ok(Number.isInteger(art.imageWidth) && art.imageWidth > 0);
    assert.ok(Number.isInteger(art.imageHeight) && art.imageHeight > 0);
  }
});
