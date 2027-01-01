import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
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

  assert.equal(core.buildInquiryWhatsApp(null, payload), null);
  assert.equal(core.buildInquiryWhatsApp('no-digits', payload), null);
  const waUri = core.buildInquiryWhatsApp('+91 97394 51047', payload);
  assert.ok(waUri.startsWith('https://wa.me/919739451047?text='));
  assert.ok(waUri.includes(encodeURIComponent('IG-001 - Quiet Fracture')));
  assert.ok(waUri.includes(encodeURIComponent('Checking availability.')));
});

test('buildVCard outputs vCard 3.0 with real contact info and omits null placeholder lines', () => {
  const emptyCard = core.buildVCard(
    { ...core.STUDIO_CONFIG, email: null, phone: null, whatsapp: null, address: null },
    'https://ingraa.example/#collection'
  );
  assert.ok(emptyCard.includes('BEGIN:VCARD'));
  assert.ok(emptyCard.includes('VERSION:3.0'));
  assert.ok(emptyCard.includes('FN:INGRAA STUDIO'));
  assert.ok(emptyCard.includes('URL:https://ingraa.example/#collection'));
  assert.ok(!emptyCard.includes('EMAIL;'));
  assert.ok(!emptyCard.includes('TEL;'));
  assert.ok(!emptyCard.includes('ADR;'));

  const liveCard = core.buildVCard(core.STUDIO_CONFIG, 'https://ingraa.example/');
  assert.ok(liveCard.includes('EMAIL;TYPE=INTERNET:ingraa.studio@gmail.com'));
  assert.ok(liveCard.includes('TEL;TYPE=WORK,VOICE:+91 96203 97711'));
  assert.ok(liveCard.includes('TEL;TYPE=CELL:+91 97394 51047'));

  const populatedCard = core.buildVCard(
    {
      ...core.STUDIO_CONFIG,
      email: 'desk@ingraastudio.com',
      phone: '+91 98200 00000',
      whatsapp: '+91 98200 00000',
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
    ARTWORKS: core.ARTWORKS,
    SKETCH_TO_WALL: core.SKETCH_TO_WALL
  });
  assert.equal(serialized.includes('\u2014'), false, 'Found em dash in studio data');

  assert.equal(core.STUDIO_CONFIG.tagline, 'Original Handpaintings');
  assert.equal(core.STUDIO_CONFIG.artistName, 'Surendra Kumar (Suri)');
  assert.equal(core.STUDIO_CONFIG.locationLabel, 'Bengaluru, India');
  assert.equal(core.STUDIO_CONFIG.artistTraining, 'Karnataka Chitrakala Parishath');
  assert.equal(core.STUDIO_CONFIG.email, 'ingraa.studio@gmail.com');
  assert.equal(core.STUDIO_CONFIG.whatsapp, '+91 97394 51047');
  assert.equal(core.STUDIO_CONFIG.phone, '+91 96203 97711');
  assert.equal(core.STUDIO_CONFIG.studioPhoto, 'assets/studio-artist.webp');
  assert.equal(fs.existsSync(path.join(root, core.STUDIO_CONFIG.studioPhoto)), true);
  assert.equal(core.STUDIO_CONFIG.studioPhotoWidth, 540);
  assert.equal(core.STUDIO_CONFIG.studioPhotoHeight, 960);
  assert.ok(Array.isArray(core.STUDIO_CONFIG.artistBio) && core.STUDIO_CONFIG.artistBio.length === 3);
  const fullArtistBio = core.STUDIO_CONFIG.artistBio.join(' ');
  assert.ok(fullArtistBio.includes('Surendra Kumar') && fullArtistBio.includes('Suri'));
  assert.ok(fullArtistBio.includes('Karnataka Chitrakala Parishath') && fullArtistBio.includes('graphic design'));
  assert.ok(fullArtistBio.includes('teaching'));
  assert.ok(typeof core.STUDIO_CONFIG.founderBio === 'string' && core.STUDIO_CONFIG.founderBio.includes('beyond the canvas'));
  assert.equal(core.STUDIO_CONFIG.exhibitions.length, 2);
  assert.equal(core.STUDIO_CONFIG.exhibitions[0].venue, 'Freedom Park, Bengaluru');
  assert.equal(core.STUDIO_CONFIG.exhibitions[1].venue, 'Karnataka Chitrakala Parishath, Bengaluru');

  assert.ok(core.SKETCH_TO_WALL && typeof core.SKETCH_TO_WALL.title === 'string');
  assert.ok(core.SKETCH_TO_WALL.description.includes("Bengaluru's Freedom Park"));
  assert.equal(core.SKETCH_TO_WALL.sketches.length, 4);
  assert.equal(core.SKETCH_TO_WALL.murals.length, 4);
  for (const frame of [...core.SKETCH_TO_WALL.sketches, ...core.SKETCH_TO_WALL.murals]) {
    assert.ok(frame.image.endsWith('.webp'));
    assert.equal(fs.existsSync(path.join(root, frame.image)), true, `Missing journey asset: ${frame.image}`);
    assert.ok(Number.isInteger(frame.imageWidth) && frame.imageWidth > 0);
    assert.ok(Number.isInteger(frame.imageHeight) && frame.imageHeight > 0);
  }

  assert.equal(core.ARTWORKS.length, 22);
  assert.equal(core.ARTWORKS[0].id, 'ig-001');
  const validCategories = new Set(['canvas', 'floppy', 'gramophone', 'upcycled', 'ink']);
  const categoryCounts = { canvas: 0, floppy: 0, gramophone: 0, upcycled: 0, ink: 0 };
  let bwCount = 0;

  let totalBytes = 0;
  for (const art of core.ARTWORKS) {
    assert.ok(validCategories.has(art.category), `Unexpected category: ${art.category}`);
    categoryCounts[art.category] += 1;
    assert.ok(typeof art.availability === 'string' && art.availability.length > 0);
    assert.ok(typeof art.framed === 'string' && art.framed.length > 0);
    assert.ok(typeof art.detailOrigin === 'string' && art.detailOrigin.length > 0);
    assert.equal(art.placeholderPhoto, false);
    assert.ok(art.image.endsWith('.webp'), `Expected optimized .webp image path for ${art.code}: ${art.image}`);
    const imgPath = path.join(root, art.image);
    assert.equal(fs.existsSync(imgPath), true, `Missing asset on disk: ${art.image}`);
    totalBytes += fs.statSync(imgPath).size;
    assert.ok(art.ambience && /^#[0-9a-fA-F]{6}$/.test(art.ambience.accent), `Invalid ambience accent for ${art.code}`);
    assert.ok(typeof art.ambience.glow === 'string' && art.ambience.glow.startsWith('rgba('));
    assert.equal(typeof art.ambience.isMonochrome, 'boolean');
    if (art.ambience.isMonochrome) bwCount += 1;
    assert.ok(Number.isInteger(art.imageWidth) && art.imageWidth > 0 && art.imageWidth <= 1120);
    assert.ok(Number.isInteger(art.imageHeight) && art.imageHeight > 0 && art.imageHeight <= 1120);
  }
  assert.deepEqual(categoryCounts, { canvas: 13, floppy: 4, gramophone: 2, upcycled: 2, ink: 1 });
  // Verify organized grouping after the 3 hero highlights
  assert.deepEqual(
    core.ARTWORKS.slice(3, 12).map((a) => a.category),
    ['floppy', 'floppy', 'floppy', 'floppy', 'gramophone', 'gramophone', 'upcycled', 'upcycled', 'ink']
  );
  assert.ok(totalBytes < 1700 * 1024, `Expected total artwork WebP assets < 1700 KB, got ${Math.round(totalBytes / 1024)} KB`);
  assert.equal(bwCount, 4);

  assert.ok(Array.isArray(core.DONATION_DRIVES) && core.DONATION_DRIVES.length === 4);
  const joinedDrives = core.DONATION_DRIVES.map((d) => `${d.title} ${d.accepts}`).join(' ');
  assert.match(joinedDrives, /Floppy/i);
  assert.match(joinedDrives, /Gramophone/i);
  assert.match(joinedDrives, /CD/i);
  for (const drive of core.DONATION_DRIVES) {
    assert.ok(drive.id && drive.title && drive.accepts && drive.becomes && drive.ctaLabel && drive.prefill);
  }
  assert.equal(core.STUDIO_CONFIG.siteUrl, 'https://ingraa.studio/');
  assert.equal(core.STUDIO_CONFIG.instagramUrl, 'https://instagram.com/ingraa_studio');
});
