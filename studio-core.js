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
    artistName: 'Surendra Kumar (Suri)',
    siteUrl: 'https://ingraa.studio/',
    handle: '@ingraa_studio',
    instagramUrl: 'https://instagram.com/ingraa_studio',
    locationLabel: 'Bengaluru, India',
    artistTraining: 'Karnataka Chitrakala Parishath',
    email: 'ingraa.studio@gmail.com',
    whatsapp: '+91 97394 51047',
    phone: '+91 96203 97711',
    address: null,
    artistBio: [
      'Surendra Kumar, fondly known as Suri, is an artist driven by a lifelong passion for creativity, expression, and artistic exploration. With a foundation in fine arts from Karnataka Chitrakala Parishath, he began his professional journey in graphic design before embracing his true calling as a full-time artist and independent creative professional.',
      'His practice brings together traditional artistic sensibilities and contemporary creativity across expressive portraits, abstract compositions, public wall illustrations, and imaginative upcycled artworks built from everyday materials.',
      "A regular participant at Karnataka Chitrakala Parishath's annual art exhibitions, Suri also brings years of experience teaching and guiding aspiring artists, grounded in the belief that art is a continuous journey of learning, experimentation, and self-expression."
    ],
    founderBio:
      '"For Suri, art goes beyond the canvas. It is about seeing possibilities where others see the ordinary, transforming ideas into meaningful creations and expressing a vision that is uniquely his own."',
    studioPhoto: 'assets/studio-artist.webp',
    studioPhotoAlt: 'Surendra painting a portrait canvas at INGRAA STUDIO beside the Monochrome Buddha work',
    studioPhotoWidth: 540,
    studioPhotoHeight: 960,
    disciplineSummary:
      'Original handpaintings on canvas, hand-painted upcycled floppy discs, CDs & vinyl records, pen ink drawings, and custom commissions by INGRAA STUDIO.',
    exhibitions: [
      {
        year: 'Bengaluru',
        title: 'From Sketch to Wall – Honouring the Freedom Fighters',
        venue: 'Freedom Park, Bengaluru',
        status: 'Public Mural'
      },
      {
        year: 'Annual',
        title: 'Annual Art Exhibitions',
        venue: 'Karnataka Chitrakala Parishath, Bengaluru',
        status: 'Exhibiting Artist'
      }
    ]
  };

  const SKETCH_TO_WALL = {
    kicker: 'ARTIST EVOLUTION · FREEDOM PARK, BENGALURU',
    title: 'From Sketch to Wall – Honouring the Freedom Fighters',
    description:
      "A collection of sketches inspired by India's freedom fighters, brought to life as a wall illustration at Bengaluru's Freedom Park. What began as pencil strokes evolved into a public display celebrating the courage and legacy of those who fought for India's freedom.",
    sketches: [
      {
        code: 'SKETCH 01',
        title: 'Bhagat Singh',
        tag: 'Sketch Study 01',
        categoryLabel: 'Paper & Ink Study',
        medium: 'Monochrome pencil & ink study on paper',
        dimensions: 'Original Study',
        framed: 'Archival paper study',
        availability: 'Evolution Study',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Initial high-contrast light-and-shadow portrait study on paper before scaling onto Freedom Park public walls.',
        image: 'assets/journey-sketch-bhagat-singh.webp',
        imageWidth: 631,
        imageHeight: 960,
        ambience: { accent: '#D0D0D6', glow: 'rgba(208, 208, 214, 0.16)', isMonochrome: true },
        alt: 'Monochrome pencil and ink portrait study of Shaheed Bhagat Singh by INGRAA STUDIO'
      },
      {
        code: 'SKETCH 02',
        title: 'Maulana Abul Kalam Azad',
        tag: 'Sketch Study 02',
        categoryLabel: 'Paper & Ink Study',
        medium: 'Monochrome pencil & ink study on paper',
        dimensions: 'Original Study',
        framed: 'Archival paper study',
        availability: 'Evolution Study',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Portrait value study exploring line weight and stark contrast later painted onto the Purna Swaraj civic mural.',
        image: 'assets/journey-sketch-maulana-azad.webp',
        imageWidth: 634,
        imageHeight: 960,
        ambience: { accent: '#D0D0D6', glow: 'rgba(208, 208, 214, 0.16)', isMonochrome: true },
        alt: 'Monochrome pencil and ink portrait study of Maulana Abul Kalam Azad by INGRAA STUDIO'
      },
      {
        code: 'SKETCH 03',
        title: 'Sardar Vallabhbhai Patel',
        tag: 'Sketch Study 03',
        categoryLabel: 'Paper & Ink Study',
        medium: 'Monochrome pencil & ink study on paper',
        dimensions: 'Original Study',
        framed: 'Archival paper study',
        availability: 'Evolution Study',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Architectural shadow mapping of Sardar Patel prepared as the centerpiece reference for the Purna Swaraj wall.',
        image: 'assets/journey-sketch-sardar-patel.webp',
        imageWidth: 634,
        imageHeight: 960,
        ambience: { accent: '#D0D0D6', glow: 'rgba(208, 208, 214, 0.16)', isMonochrome: true },
        alt: 'Monochrome pencil and ink portrait study of Sardar Vallabhbhai Patel by INGRAA STUDIO'
      },
      {
        code: 'SKETCH 04',
        title: 'Mahatma Gandhi',
        tag: 'Sketch Study 04',
        categoryLabel: 'Paper & Ink Study',
        medium: 'Monochrome ink & pencil study on paper',
        dimensions: 'Original Study',
        framed: 'Archival paper study',
        availability: 'Evolution Study',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Full-figure walking posture study in stark black ink lines, translated verbatim onto the Ahimsa mural wall.',
        image: 'assets/journey-sketch-gandhi.webp',
        imageWidth: 622,
        imageHeight: 960,
        ambience: { accent: '#D0D0D6', glow: 'rgba(208, 208, 214, 0.16)', isMonochrome: true },
        alt: 'Full-figure monochrome ink and pencil study of Mahatma Gandhi walking with his staff by INGRAA STUDIO'
      }
    ],
    murals: [
      {
        code: 'MURAL 01',
        title: 'Satyagraha Wall: Shastri, Bhagat Singh & Nehru',
        tag: 'Wall Illustration 01',
        categoryLabel: 'Freedom Park, Bengaluru',
        medium: 'Large-scale exterior mural paint on civic wall',
        dimensions: 'Public Wall Mural',
        framed: 'Freedom Park Installation',
        availability: 'Public Display',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Public Satyagraha wall illustration uniting Lal Bahadur Shastri, Bhagat Singh from Sketch 01, and Jawaharlal Nehru.',
        image: 'assets/journey-wall-satyagraha.webp',
        imageWidth: 960,
        imageHeight: 625,
        ambience: { accent: '#E07A28', glow: 'rgba(224, 122, 40, 0.22)', isMonochrome: false },
        alt: "Freedom Park Bengaluru Satyagraha wall mural featuring Lal Bahadur Shastri, Bhagat Singh, and Jawaharlal Nehru by INGRAA STUDIO"
      },
      {
        code: 'MURAL 02',
        title: 'Purna Swaraj Wall: Azad, Patel & Peace',
        tag: 'Wall Illustration 02',
        categoryLabel: 'Freedom Park, Bengaluru',
        medium: 'Large-scale exterior mural paint on civic wall',
        dimensions: 'Public Wall Mural',
        framed: 'Freedom Park Installation',
        availability: 'Public Display',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Purna Swaraj civic wall uniting Sketch 02 (Azad) and Sketch 03 (Sardar Patel) beside the white dove of peace.',
        image: 'assets/journey-wall-purna-swaraj.webp',
        imageWidth: 960,
        imageHeight: 686,
        ambience: { accent: '#D86426', glow: 'rgba(216, 100, 38, 0.22)', isMonochrome: false },
        alt: "Freedom Park Bengaluru Purna Swaraj wall mural featuring Maulana Abul Kalam Azad, Sardar Vallabhbhai Patel, and a peace dove by INGRAA STUDIO"
      },
      {
        code: 'MURAL 03',
        title: 'Ahimsa Wall: Nonviolence & March',
        tag: 'Wall Illustration 03',
        categoryLabel: 'Freedom Park, Bengaluru',
        medium: 'Large-scale exterior mural paint on civic wall',
        dimensions: 'Public Wall Mural',
        framed: 'Freedom Park Installation',
        availability: 'Public Display',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Monumental saffron-gold Ahimsa (Nonviolence) wall translating Sketch 04 directly onto outdoor civic architecture.',
        image: 'assets/journey-wall-ahimsa.webp',
        imageWidth: 602,
        imageHeight: 960,
        ambience: { accent: '#E59B28', glow: 'rgba(229, 155, 40, 0.22)', isMonochrome: false },
        alt: "Freedom Park Bengaluru Ahimsa Nonviolence wall mural featuring Mahatma Gandhi by INGRAA STUDIO"
      },
      {
        code: 'MURAL 04',
        title: 'Courage, Conviction & Industry Wall',
        tag: 'Wall Illustration 04',
        categoryLabel: 'Freedom Park, Bengaluru',
        medium: 'Large-scale exterior mural paint on civic wall',
        dimensions: 'Public Wall Mural',
        framed: 'Freedom Park Installation',
        availability: 'Public Display',
        edition: 'From Sketch to Wall',
        year: 'Bengaluru',
        note: 'Architectural civic progress wall featuring hydro engineering, agriculture, industry, and "courage, confidence, conviction...".',
        image: 'assets/journey-wall-industry.webp',
        imageWidth: 960,
        imageHeight: 576,
        ambience: { accent: '#D87228', glow: 'rgba(216, 114, 40, 0.22)', isMonochrome: false },
        alt: "Freedom Park Bengaluru civic progress and industry wall illustration depicting dams, agriculture, and Sir M. Visvesvaraya by INGRAA STUDIO"
      }
    ]
  };

  const ARTWORKS = [
    {
      id: 'ig-001',
      code: 'IG-001',
      title: 'Traditional Warrior (Palyagara)',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: '2025',
      medium: 'Hand-painted acrylic on stretched canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed stretched canvas',
      availability: 'On Inquiry',
      image: 'assets/art-traditional-warrior.webp',
      imageWidth: 743,
      imageHeight: 960,
      detailOrigin: '50% 24%',
      placeholderPhoto: false,
      ambience: {
        accent: '#D8A236',
        glow: 'rgba(216, 162, 54, 0.22)',
        isMonochrome: false
      },
      alt: 'Traditional Warrior (Palyagara) full-length handpainting on golden ochre canvas by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Signed by Surendra (2025). Detailed figurative canvas pairing radiant ochre warmth, crimson folds, and ceremonial ornamentation.'
    },
    {
      id: 'ig-002',
      code: 'IG-002',
      title: 'Bengal Tiger',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: '2025',
      medium: 'Hand-painted acrylic on black primed canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed stretched canvas',
      availability: 'On Inquiry',
      image: 'assets/art-bengal-tiger.webp',
      imageWidth: 686,
      imageHeight: 960,
      detailOrigin: '50% 38%',
      placeholderPhoto: false,
      ambience: {
        accent: '#D48A2A',
        glow: 'rgba(212, 138, 42, 0.20)',
        isMonochrome: false
      },
      alt: 'Bengal Tiger handpainting emerging out of matte black canvas by INGRAA STUDIO',
      span: 'wide',
      aspect: '4-5',
      note: 'Signed by Surendra (2025). High-contrast wildlife portrait built stroke by stroke out of a deep matte black canvas.'
    },
    {
      id: 'ig-003',
      code: 'IG-003',
      title: 'Monochrome Buddha',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Acrylic in cobalt blue tones & copper-gold ground on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed stretched canvas',
      availability: 'On Inquiry',
      image: 'assets/art-monochrome-buddha.webp',
      imageWidth: 697,
      imageHeight: 960,
      detailOrigin: '50% 42%',
      placeholderPhoto: false,
      ambience: {
        accent: '#3B7DE0',
        glow: 'rgba(59, 125, 224, 0.22)',
        isMonochrome: false
      },
      alt: 'Monochrome Buddha handpainting in cobalt blue with warm golden halo by INGRAA STUDIO',
      span: 'square',
      aspect: '3-4',
      note: 'Signed by Surendra. Ultramarine blue tonal study balanced against a warm hand-blended gold and copper halo.'
    },
    {
      id: 'ig-005',
      code: 'IG-005',
      title: 'Michael Jackson on Floppy Discs',
      category: 'floppy',
      categoryLabel: 'Floppy Discs',
      year: '2025',
      medium: 'Hand-painted acrylic on tiled 3.5-inch floppy discs',
      dimensions: 'On Inquiry',
      edition: 'Original Floppy Piece',
      framed: 'Dark timber frame',
      availability: 'On Inquiry',
      image: 'assets/art-mj-floppy.webp',
      imageWidth: 768,
      imageHeight: 960,
      detailOrigin: '52% 40%',
      placeholderPhoto: false,
      ambience: {
        accent: '#9AA3B5',
        glow: 'rgba(154, 163, 181, 0.19)',
        isMonochrome: false
      },
      alt: 'Michael Jackson spotlight portrait painted across tiled floppy discs by INGRAA STUDIO',
      span: 'portrait',
      aspect: '4-5',
      note: 'Signed by Surendra (2025). Stage spotlight composition painted over a gridded wall of vintage floppy discs inside a dark wood frame.'
    },
    {
      id: 'ig-007',
      code: 'IG-007',
      title: 'Clint Eastwood on Floppy Discs',
      category: 'floppy',
      categoryLabel: 'Floppy Discs',
      year: '2021',
      medium: 'Hand-painted acrylic on tiled 3.5-inch floppy discs',
      dimensions: 'On Inquiry',
      edition: 'Original Floppy Piece',
      framed: 'Dark frame',
      availability: 'On Inquiry',
      image: 'assets/art-clint-floppy.webp',
      imageWidth: 686,
      imageHeight: 960,
      detailOrigin: '52% 38%',
      placeholderPhoto: false,
      ambience: {
        accent: '#D9AE38',
        glow: 'rgba(217, 174, 56, 0.22)',
        isMonochrome: false
      },
      alt: 'Clint Eastwood Western portrait painted across golden-ochre floppy discs by INGRAA STUDIO',
      span: 'tall',
      aspect: '3-4',
      note: 'Signed by Surendra (2021). Warm ochre and rust pigments layered across thirty-five arranged floppy discs.'
    },
    {
      id: 'ig-014',
      code: 'IG-014',
      title: 'Twenty Faces (Floppy Mosaic)',
      category: 'floppy',
      categoryLabel: 'Floppy Discs',
      year: 'Studio Archive',
      medium: 'Acrylic & ink portraits on 20 upcycled 3.5" floppy discs',
      dimensions: 'On Inquiry',
      edition: 'Original Floppy Mosaic',
      framed: 'Black backing board',
      availability: 'On Inquiry',
      image: 'assets/art-floppy-portraits.webp',
      imageWidth: 960,
      imageHeight: 823,
      detailOrigin: '50% 45%',
      placeholderPhoto: false,
      ambience: {
        accent: '#C96A3A',
        glow: 'rgba(201, 106, 58, 0.21)',
        isMonochrome: false
      },
      alt: 'Grid of twenty hand-painted expressive character portraits on upcycled floppy discs by INGRAA STUDIO',
      span: 'wide',
      aspect: '4-5',
      note: 'Twenty expressive cubist and folk faces hand-painted individually across recycled 3.5-inch floppy discs over ochre, cobalt, and terracotta squares.'
    },
    {
      id: 'ig-015',
      code: 'IG-015',
      title: 'Circus Jesters (Floppy Mosaic)',
      category: 'floppy',
      categoryLabel: 'Floppy Discs',
      year: 'Studio Archive',
      medium: 'Acrylic & ink on 20 upcycled 3.5" floppy discs',
      dimensions: 'On Inquiry',
      edition: 'Original Floppy Mosaic',
      framed: 'Black backing board',
      availability: 'On Inquiry',
      image: 'assets/art-floppy-clowns.webp',
      imageWidth: 960,
      imageHeight: 632,
      detailOrigin: '50% 48%',
      placeholderPhoto: false,
      ambience: {
        accent: '#E04F3E',
        glow: 'rgba(224, 79, 62, 0.22)',
        isMonochrome: false
      },
      alt: 'Grid of twenty vibrant clown and jester faces painted on upcycled floppy discs by INGRAA STUDIO',
      span: 'wide',
      aspect: '4-5',
      note: 'Signed by Surendra. Twenty vivid circus portraits painted directly onto salvaged floppy discs, celebrating theatrical expressions and bold color blocks.'
    },
    {
      id: 'ig-008',
      code: 'IG-008',
      title: 'Michael Jackson on Gramophone Disc (Blue)',
      category: 'gramophone',
      categoryLabel: 'Gramophone Discs',
      year: 'Studio Archive',
      medium: 'Acrylic painted directly on vinyl gramophone record',
      dimensions: 'On Inquiry',
      edition: 'Original Vinyl Piece',
      framed: 'Circular painted record',
      availability: 'On Inquiry',
      image: 'assets/art-mj-vinyl-blue.webp',
      imageWidth: 640,
      imageHeight: 960,
      detailOrigin: '48% 48%',
      placeholderPhoto: false,
      ambience: {
        accent: '#1F75FE',
        glow: 'rgba(31, 117, 254, 0.24)',
        isMonochrome: false
      },
      alt: 'Michael Jackson crisp silhouette hand-painted over a cobalt blue vinyl gramophone disc by INGRAA STUDIO',
      span: 'portrait',
      aspect: '3-4',
      note: 'Signed by Surendra. Stark monochrome figure outlined cleanly against a hand-brushed cobalt vinyl ground.'
    },
    {
      id: 'ig-013',
      code: 'IG-013',
      title: 'Michael Jackson on Gramophone Disc',
      category: 'gramophone',
      categoryLabel: 'Gramophone Discs',
      year: 'Studio Archive',
      medium: 'High-contrast black & white acrylic on vinyl gramophone record',
      dimensions: 'On Inquiry',
      edition: 'Original Vinyl Piece',
      framed: 'Circular painted record',
      availability: 'On Inquiry',
      image: 'assets/art-mj-vinyl-bw.webp',
      imageWidth: 675,
      imageHeight: 960,
      detailOrigin: '50% 44%',
      placeholderPhoto: false,
      ambience: {
        accent: '#D4D4DA',
        glow: 'rgba(212, 212, 218, 0.17)',
        isMonochrome: true
      },
      alt: 'Black and white expressive portrait of Michael Jackson painted on a vinyl gramophone disc by INGRAA STUDIO',
      span: 'feature',
      aspect: '4-5',
      note: 'Close-up black and white portrait brushwork painted directly across the grooved circular surface of a vintage gramophone disc.'
    },
    {
      id: 'ig-004',
      code: 'IG-004',
      title: 'Upcycle Art 1',
      category: 'upcycled',
      categoryLabel: 'Upcycle Art',
      year: 'Studio Archive',
      medium: 'Hand-painted geometric patterns on 16 upcycled CDs',
      dimensions: 'On Inquiry',
      edition: 'Original Upcycled Mosaic',
      framed: 'Black frame on matte board',
      availability: 'On Inquiry',
      image: 'assets/art-upcycle-cd-1.webp',
      imageWidth: 937,
      imageHeight: 960,
      detailOrigin: '50% 50%',
      placeholderPhoto: false,
      ambience: {
        accent: '#C8C8D0',
        glow: 'rgba(200, 200, 208, 0.16)',
        isMonochrome: true
      },
      alt: 'Upcycle Art 1 monochrome geometric mandala patterns painted across sixteen CDs by INGRAA STUDIO',
      span: 'offset',
      aspect: '1-1',
      note: 'Sixteen salvaged optical discs individually hand-drawn in crisp black-and-white radial geometry and framed as a cohesive study.'
    },
    {
      id: 'ig-012',
      code: 'IG-012',
      title: 'Upcycle Art 2',
      category: 'upcycled',
      categoryLabel: 'Upcycle Art',
      year: 'Studio Archive',
      medium: 'Hand-painted geometric mandalas on 14 upcycled CDs',
      dimensions: 'On Inquiry',
      edition: 'Original Upcycled Mosaic',
      framed: 'Black frame on matte board',
      availability: 'On Inquiry',
      image: 'assets/art-upcycle-cd-2.webp',
      imageWidth: 960,
      imageHeight: 903,
      detailOrigin: '50% 50%',
      placeholderPhoto: false,
      ambience: {
        accent: '#C8C8D0',
        glow: 'rgba(200, 200, 208, 0.16)',
        isMonochrome: true
      },
      alt: 'Upcycle Art 2 landscape composition of fourteen hand-painted geometric CDs by INGRAA STUDIO',
      span: 'wide',
      aspect: '1-1',
      note: 'Fourteen upcycled optical discs arranged horizontally, each carrying a distinct hand-drawn monochrome symmetry motif.'
    },
    {
      id: 'ig-006',
      code: 'IG-006',
      title: 'Bird Sketch with Pen',
      category: 'ink',
      categoryLabel: 'Pen & Ink',
      year: 'Studio Archive',
      medium: 'Fine cross-hatched black pen ink on archival paper',
      dimensions: 'On Inquiry',
      edition: 'Original Drawing',
      framed: 'Framed in matte black',
      availability: 'On Inquiry',
      image: 'assets/art-bird-pen.webp',
      imageWidth: 887,
      imageHeight: 960,
      detailOrigin: '44% 46%',
      placeholderPhoto: false,
      ambience: {
        accent: '#CFCFD6',
        glow: 'rgba(207, 207, 214, 0.16)',
        isMonochrome: true
      },
      alt: 'Bird Sketch with Pen monochrome ink illustration of three birds under a full moon by INGRAA STUDIO',
      span: 'wide',
      aspect: '1-1',
      note: 'Dense hand-built cross-hatching traces foliage, feathers, and moonlight in pure black ink line work.'
    },
    {
      id: 'ig-020',
      code: 'IG-020',
      title: 'Tiger Study (Framed Portrait)',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic portrait on black canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Black studio frame',
      availability: 'On Inquiry',
      image: 'assets/art-tiger-closeup.webp',
      imageWidth: 652,
      imageHeight: 960,
      detailOrigin: '52% 40%',
      placeholderPhoto: false,
      ambience: {
        accent: '#DE8B3A',
        glow: 'rgba(222, 139, 58, 0.22)',
        isMonochrome: false
      },
      alt: 'Close-up realistic tiger face handpainting on deep black ground signed by Surendra for INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Signed by Surendra. Framed close-up study highlighting amber eyes, crisp white whiskers, and delicate fur texture out of pure black.'
    },
    {
      id: 'ig-010',
      code: 'IG-010',
      title: 'Acrylic on Canvas (Bird)',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic on mini stretched canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed stretched canvas',
      availability: 'On Inquiry',
      image: 'assets/art-acrylic-bird.webp',
      imageWidth: 540,
      imageHeight: 960,
      detailOrigin: '50% 48%',
      placeholderPhoto: false,
      ambience: {
        accent: '#58B847',
        glow: 'rgba(88, 184, 71, 0.20)',
        isMonochrome: false
      },
      alt: 'Vibrant green barbet bird perched on a branch, acrylic on canvas by INGRAA STUDIO',
      span: 'offset',
      aspect: '1-1',
      note: 'Crisp feather brushwork in emerald green, crimson, and cobalt blue over a neutral silver-grey canvas.'
    },
    {
      id: 'ig-011',
      code: 'IG-011',
      title: 'Acrylic on Canvas (RAM)',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic silhouette on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed stretched canvas',
      availability: 'On Inquiry',
      image: 'assets/art-acrylic-ram.webp',
      imageWidth: 540,
      imageHeight: 960,
      detailOrigin: '50% 50%',
      placeholderPhoto: false,
      ambience: {
        accent: '#E65C26',
        glow: 'rgba(230, 92, 38, 0.22)',
        isMonochrome: false
      },
      alt: 'Black ram silhouette standing before a glowing yellow sun and vermilion dusk gradient by INGRAA STUDIO',
      span: 'tall',
      aspect: '1-1',
      note: 'Signed by Surendra. Fiery orange-red gradient backing a bold black silhouette and warm sun disc.'
    },
    {
      id: 'ig-009',
      code: 'IG-009',
      title: 'Five Tulips Study',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic on dark primed ground',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Framed in walnut wood',
      availability: 'On Inquiry',
      image: 'assets/art-tulips.webp',
      imageWidth: 711,
      imageHeight: 960,
      detailOrigin: '48% 42%',
      placeholderPhoto: false,
      ambience: {
        accent: '#4FA85D',
        glow: 'rgba(79, 168, 93, 0.20)',
        isMonochrome: false
      },
      alt: 'Five colorful hand-painted tulips framed in walnut wood by INGRAA STUDIO',
      span: 'square',
      aspect: '3-4',
      note: 'Textured botanical brushwork in vermilion, ochre, pink, cobalt, and leaf green lifted against a matte black backdrop.'
    },
    {
      id: 'ig-016',
      code: 'IG-016',
      title: 'Moonlit Peaks & Waves',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic landscape on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed canvas',
      availability: 'On Inquiry',
      image: 'assets/art-moonlit-peaks.webp',
      imageWidth: 660,
      imageHeight: 960,
      detailOrigin: '52% 28%',
      placeholderPhoto: false,
      ambience: {
        accent: '#5B9BD5',
        glow: 'rgba(91, 155, 213, 0.20)',
        isMonochrome: false
      },
      alt: 'Stylized mountain peaks under a full white moon above yellow hills and blue ocean waves by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Layered mountain silhouettes beneath an ink-black sky and full pale moon, transitioning into warm ochre ridges and rhythmic blue tide lines.'
    },
    {
      id: 'ig-017',
      code: 'IG-017',
      title: 'Golden Stream & Moon',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Acrylic & fine brushwork on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed canvas',
      availability: 'On Inquiry',
      image: 'assets/art-golden-river-fish.webp',
      imageWidth: 657,
      imageHeight: 960,
      detailOrigin: '54% 36%',
      placeholderPhoto: false,
      ambience: {
        accent: '#E6BD35',
        glow: 'rgba(230, 189, 53, 0.22)',
        isMonochrome: false
      },
      alt: 'Golden school of fish swimming along a dark winding river past a bright yellow moon surrounded by patterned blue arcs by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'A luminous golden shoal weaving through a midnight current around a glowing yellow moon, framed by hand-lined indigo fan patterns.'
    },
    {
      id: 'ig-018',
      code: 'IG-018',
      title: 'Luminous Vortex',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Layered acrylic sweep study on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed canvas',
      availability: 'On Inquiry',
      image: 'assets/art-ripple-vortex.webp',
      imageWidth: 640,
      imageHeight: 960,
      detailOrigin: '50% 45%',
      placeholderPhoto: false,
      ambience: {
        accent: '#D6CE93',
        glow: 'rgba(214, 206, 147, 0.20)',
        isMonochrome: false
      },
      alt: 'Concentric swirling light ripples illuminated by vertical beams over dark water on canvas by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Translucent ivory arcs and subtle warm light rays converging toward a calm center over deep charcoal depth.'
    },
    {
      id: 'ig-019',
      code: 'IG-019',
      title: 'Sunburst Over Blue Waves',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed canvas',
      availability: 'On Inquiry',
      image: 'assets/art-sunburst-waves.webp',
      imageWidth: 693,
      imageHeight: 960,
      detailOrigin: '56% 42%',
      placeholderPhoto: false,
      ambience: {
        accent: '#2B87D8',
        glow: 'rgba(43, 135, 216, 0.21)',
        isMonochrome: false
      },
      alt: 'Golden sun with radiating rays rising behind bold cobalt and midnight waves over speckled shore by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Graphic sunrise with fine dark sunbeams rising over contoured cerulean swells and a textured gold-and-onyx mosaic shore.'
    },
    {
      id: 'ig-021',
      code: 'IG-021',
      title: 'Tall Ship at Dusk',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Warm-glazed acrylic seascape on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed canvas',
      availability: 'On Inquiry',
      image: 'assets/art-crimson-galleon.webp',
      imageWidth: 672,
      imageHeight: 960,
      detailOrigin: '50% 44%',
      placeholderPhoto: false,
      ambience: {
        accent: '#D95334',
        glow: 'rgba(217, 83, 52, 0.22)',
        isMonochrome: false
      },
      alt: 'Three-masted galleon sailing against a glowing crimson, amber, and gold sunset sky by INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Dramatic low-angle study of a rigged wooden ship silhouetted against fiery crimson and translucent amber clouds.'
    },
    {
      id: 'ig-022',
      code: 'IG-022',
      title: 'Portrait in Emerald',
      category: 'canvas',
      categoryLabel: 'Canvas',
      year: 'Studio Archive',
      medium: 'Hand-painted acrylic portrait on canvas',
      dimensions: 'On Inquiry',
      edition: 'Original Painting',
      framed: 'Unframed canvas',
      availability: 'On Inquiry',
      image: 'assets/art-emerald-portrait.webp',
      imageWidth: 655,
      imageHeight: 960,
      detailOrigin: '48% 38%',
      placeholderPhoto: false,
      ambience: {
        accent: '#4FA36A',
        glow: 'rgba(79, 163, 106, 0.21)',
        isMonochrome: false
      },
      alt: 'Expressive painted portrait of a woman framed by lush emerald and dark forest brushwork signed by Surendra for INGRAA STUDIO',
      span: 'tall',
      aspect: '4-5',
      note: 'Signed by Surendra. Soft painterly flesh tones and sunlit highlights set against layered emerald and forest-green brushwork.'
    }
  ];

  const DONATION_DRIVES = [
    {
      id: 'floppy',
      kicker: '01 · FLOPPY DISCS',
      title: 'Floppy Discs',
      accepts: 'Old 3.5-inch or 5.25-inch computer floppy discs (any condition, single discs or full stacks).',
      becomes: 'Tiled into expressive character mosaics & pop portraits like Twenty Faces and Michael Jackson.',
      ctaLabel: 'Donate Floppy Discs',
      prefill: 'Media Donation: Old Floppy Discs'
    },
    {
      id: 'gramophone',
      kicker: '02 · GRAMOPHONE DISCS',
      title: 'Gramophone & Vinyl Discs',
      accepts: 'Scratched, warped, or unused 78 RPM shellac gramophone discs and vinyl LP records.',
      becomes: 'Hand-painted directly across the record grooves into bold monochrome and cobalt collector tributes.',
      ctaLabel: 'Donate Gramophone Discs',
      prefill: 'Media Donation: Gramophone / Vinyl Discs'
    },
    {
      id: 'cds',
      kicker: '03 · CDs & DVDs',
      title: 'Old CDs & Optical Discs',
      accepts: 'Music CDs, software install discs, blanks, and scratched DVDs ready to leave desk drawers.',
      becomes: 'Transformed into framed radial geometric mandala ensembles such as Upcycle Art 1 & 2.',
      ctaLabel: 'Donate Old CDs',
      prefill: 'Media Donation: Old CDs / DVDs'
    },
    {
      id: 'vintage',
      kicker: '04 · MORE VINTAGE MEDIA',
      title: 'Cassettes, Film & Relics',
      accepts: 'Audio cassettes, film reels, wooden panels, typewriter keys, and textured vintage items.',
      becomes: 'Reimagined inside mixed-media canvases, giving forgotten everyday objects a permanent second life.',
      ctaLabel: 'Offer Other Media',
      prefill: 'Media Donation: Vintage / Mixed Media'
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

  function buildInquiryWhatsApp(whatsappNumber, payload = {}) {
    const digits = cleanText(whatsappNumber).replace(/\D/g, '');
    if (!digits) return null;

    return `https://wa.me/${digits}?text=${encodeURIComponent(buildInquiryBrief(payload))}`;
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
    if (cleanText(config.whatsapp)) {
      const phoneDigits = cleanText(config.phone).replace(/\D/g, '');
      const waDigits = cleanText(config.whatsapp).replace(/\D/g, '');
      if (waDigits && waDigits !== phoneDigits) {
        lines.push(`TEL;TYPE=CELL:${cleanText(config.whatsapp)}`);
      }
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
    SKETCH_TO_WALL,
    DONATION_DRIVES,
    ARTWORKS,
    pad2,
    isValidEmail,
    validateInquiryInput,
    buildInquiryBrief,
    buildInquiryMailto,
    buildInquiryWhatsApp,
    buildVCard,
    parseDeepLinkHash
  };
}));
