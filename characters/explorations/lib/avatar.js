/*
 * Human avatar: modular construction prototype (exploration, catalogue v0.1, 2026-12-19).
 *
 * What this file proves (and what it does not):
 * - An avatar is DATA (a config of stable part ids), rendered from reusable parts.
 * - Every face shape shares one cranium (the head above the eye line). Only jaw, cheek and
 *   chin vary, so every hairstyle, hat and pair of glasses fits every face without per-face art.
 * - Compatibility is declared as rules (hide / forbid / warn), not handled ad hoc.
 * - It does NOT prove production art quality or the Rive runtime; see
 *   docs/characters/RIVE_IMPLEMENTATION_GUIDE.md for the Rive spike.
 *
 * Classic script: window.Avatar in the browser, module.exports in Node.
 * Colours: skin, hair and eye palettes are new CHARACTER palettes (proposed, see
 * docs/characters/CHARACTER_DECISIONS.md CD-006). Clothing and backgrounds reuse
 * DESIGN_TOKENS.json member colours.
 */
(function (root) {
  'use strict';

  var CATALOGUE_VERSION = '0.1.0';
  var INK = '#14202B';

  // ---------------------------------------------------------------- palettes
  // Skin ids are neutral and ordered only for picker layout. No names that imply ethnicity.
  var SKIN = [
    { id: 'skin-01', base: '#F8E3D4', shade: '#E9C3AA' },
    { id: 'skin-02', base: '#F2D2B6', shade: '#DFB08D' },
    { id: 'skin-03', base: '#EEC8A0', shade: '#D6A475' },
    { id: 'skin-04', base: '#E2B287', shade: '#C78E5F' },
    { id: 'skin-05', base: '#D09A6C', shade: '#B27A4C' },
    { id: 'skin-06', base: '#B98053', shade: '#99613A' },
    { id: 'skin-07', base: '#9C6440', shade: '#7E4C2D' },
    { id: 'skin-08', base: '#7E4B2E', shade: '#64381F' },
    { id: 'skin-09', base: '#633822', shade: '#4C2918' },
    { id: 'skin-10', base: '#4A2A1A', shade: '#371D11' },
  ];
  var HAIR_COLOR = [
    { id: 'hc-black', label: 'Black', v: '#1E1A18' },
    { id: 'hc-espresso', label: 'Dark brown', v: '#3A2A20' },
    { id: 'hc-chestnut', label: 'Brown', v: '#6A4630' },
    { id: 'hc-auburn', label: 'Auburn', v: '#8C3F22' },
    { id: 'hc-copper', label: 'Copper', v: '#B8612F' },
    { id: 'hc-honey', label: 'Honey', v: '#C9944F' },
    { id: 'hc-blonde', label: 'Blonde', v: '#DDBA7C' },
    { id: 'hc-platinum', label: 'Platinum', v: '#ECE2CC' },
    { id: 'hc-grey', label: 'Grey', v: '#9B9C99' },
    { id: 'hc-white', label: 'White', v: '#E6E4DF' },
    { id: 'hc-lake', label: 'Lake', v: '#1E6B73' },
    { id: 'hc-plum', label: 'Plum', v: '#5B4FA8' },
    { id: 'hc-rose', label: 'Rose', v: '#A33E6B' },
  ];
  var EYE_COLOR = [
    { id: 'ec-dark', label: 'Dark', v: '#241A14' },
    { id: 'ec-brown', label: 'Brown', v: '#5A3825' },
    { id: 'ec-hazel', label: 'Hazel', v: '#6E5A2B' },
    { id: 'ec-green', label: 'Green', v: '#3E6B48' },
    { id: 'ec-blue', label: 'Blue', v: '#3C6592' },
    { id: 'ec-grey', label: 'Grey', v: '#5E6A72' },
  ];
  // Clothing and backgrounds: DESIGN_TOKENS member colours (light) + neutrals.
  var CLOTH_COLOR = [
    { id: 'cc-lake', v: '#1E6B73' }, { id: 'cc-rust', v: '#B5562E' }, { id: 'cc-iris', v: '#5B4FA8' },
    { id: 'cc-moss', v: '#2E7543' }, { id: 'cc-rose', v: '#A33E6B' }, { id: 'cc-sky', v: '#2D5C9E' },
    { id: 'cc-ochre', v: '#8A6A12' }, { id: 'cc-slate', v: '#4E5A63' }, { id: 'cc-ink', v: '#14202B' },
    { id: 'cc-oat', v: '#D9CFBF' }, { id: 'cc-snow', v: '#F4F2EC' }, { id: 'cc-cloudberry', v: '#E8A33D' },
  ];
  var BG_COLOR = [
    { id: 'bg-paper', v: '#EDEAE3' }, { id: 'bg-lake', v: '#DCECEC' }, { id: 'bg-rust', v: '#F4E1D6' },
    { id: 'bg-iris', v: '#E6E3F5' }, { id: 'bg-moss', v: '#DDEDE1' }, { id: 'bg-rose', v: '#F3DFE8' },
    { id: 'bg-sky', v: '#DEE7F4' }, { id: 'bg-ochre', v: '#F1E8CF' },
  ];

  // ------------------------------------------------------------ geometry
  // Shared cranium. Everything above y=104 is identical for every face shape.
  var CX = 120, CY = 104, CRX = 50, CRY = 56; // top of head at y=48
  var EYE_Y = 110, EYE_DX = 20, BROW_Y = 94, NOSE_Y = 124, MOUTH_Y = 139;

  var FACES = {
    'face-oval':   { label: 'Oval',   jawW: 45, jawY: 140, chinW: 16, chinY: 163 },
    'face-round':  { label: 'Round',  jawW: 50, jawY: 138, chinW: 25, chinY: 160 },
    'face-square': { label: 'Square', jawW: 50, jawY: 148, chinW: 31, chinY: 162 },
    'face-long':   { label: 'Long',   jawW: 43, jawY: 148, chinW: 17, chinY: 171 },
    'face-heart':  { label: 'Heart',  jawW: 41, jawY: 136, chinW: 10, chinY: 160 },
    'face-soft':   { label: 'Soft',   jawW: 48, jawY: 143, chinW: 22, chinY: 165 },
  };

  function f(n) { return Math.round(n * 10) / 10; }
  function attrs(o) { var s = ''; for (var k in o) if (o[k] !== undefined && o[k] !== null && o[k] !== false) s += ' ' + k + '="' + o[k] + '"'; return s; }
  function el(t, o, inner) { return '<' + t + attrs(o) + (inner === undefined ? '/>' : '>' + inner + '</' + t + '>'); }
  function path(d, fill, extra) { return el('path', Object.assign({ d: d, fill: fill }, extra || {})); }
  function stroke(d, color, w, extra) { return el('path', Object.assign({ d: d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {})); }
  function shade(hex, amt) { // amt <0 darker, >0 lighter
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(x) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? x * (1 + amt) : x + (255 - x) * amt))); }
    return '#' + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1).toUpperCase();
  }
  function luminance(hex) {
    var n = parseInt(hex.slice(1), 16), a = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrast(a, b) { var l1 = luminance(a), l2 = luminance(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

  function facePath(id) {
    var F = FACES[id] || FACES['face-oval'];
    var L = CX - CRX, R = CX + CRX;
    var d = 'M' + L + ',' + CY + 'A' + CRX + ',' + CRY + ' 0 0 1 ' + R + ',' + CY;
    d += 'C' + (R + 1) + ',' + (CY + 16) + ' ' + f(CX + F.jawW + 1) + ',' + f(F.jawY - 14) + ' ' + f(CX + F.jawW) + ',' + F.jawY;
    d += 'C' + f(CX + F.jawW - 3) + ',' + f(F.jawY + 11) + ' ' + f(CX + F.chinW + 8) + ',' + f(F.chinY - 1) + ' ' + f(CX + F.chinW) + ',' + f(F.chinY - 0.5);
    d += 'Q' + CX + ',' + f(F.chinY + 1.5) + ' ' + f(CX - F.chinW) + ',' + f(F.chinY - 0.5);
    d += 'C' + f(CX - F.chinW - 8) + ',' + f(F.chinY - 1) + ' ' + f(CX - F.jawW + 3) + ',' + f(F.jawY + 11) + ' ' + f(CX - F.jawW) + ',' + F.jawY;
    d += 'C' + f(CX - F.jawW - 1) + ',' + f(F.jawY - 14) + ' ' + (L - 1) + ',' + (CY + 16) + ' ' + L + ',' + CY + 'Z';
    return d;
  }

  // ------------------------------------------------------------ hair
  // Each style: back (behind head and neck) and front (over forehead). Tags drive rules.
  var HAIR = {
    'hair-none':      { label: 'None / shaved', tags: [] },
    'hair-buzz':      { label: 'Buzz', tags: ['short'] },
    'hair-crop':      { label: 'Crop', tags: ['short'] },
    'hair-sidepart':  { label: 'Side part', tags: ['short'] },
    'hair-curls':     { label: 'Short curls', tags: ['short', 'textured'] },
    'hair-afro':      { label: 'Afro', tags: ['volume', 'textured'] },
    'hair-bob':       { label: 'Wavy bob', tags: ['medium'] },
    'hair-long':      { label: 'Long straight', tags: ['long'] },
    'hair-longwave':  { label: 'Long wavy', tags: ['long'] },
    'hair-bun':       { label: 'Top bun', tags: ['updo', 'volume-top'] },
    'hair-ponytail':  { label: 'Ponytail', tags: ['updo'] },
    'hair-braids':    { label: 'Box braids', tags: ['long', 'textured'] },
    'hair-locs':      { label: 'Locs', tags: ['medium', 'textured'] },
    'hair-coils':     { label: 'Coily puff', tags: ['volume-top', 'textured'] },
  };

  function bumps(cx, cy, r, from, to, n, br, fill) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = (from + (to - from) * (i / (n - 1))) * Math.PI / 180;
      s += el('circle', { cx: f(cx + Math.cos(a) * r), cy: f(cy + Math.sin(a) * r), r: br, fill: fill });
    }
    return s;
  }

  // Standard hairline cap used by many styles: hugs the cranium from temple to temple.
  function cap(hairlineY, sweep) {
    sweep = sweep || 0;
    return 'M68,' + (CY + 2) + 'C64,62 90,42 120,42C150,42 176,62 172,' + (CY + 2) +
      'C168,' + (hairlineY + 18) + ' 160,' + (hairlineY + 6) + ' ' + (148 + sweep) + ',' + hairlineY +
      'C132,' + (hairlineY + 6) + ' 106,' + (hairlineY + 6) + ' ' + (90 + sweep) + ',' + (hairlineY - 2) +
      'C80,' + (hairlineY + 8) + ' 72,' + (hairlineY + 20) + ' 68,' + (CY + 2) + 'Z';
  }

  function hair(id, c) {
    var dk = shade(c, -0.25), back = '', front = '';
    switch (id) {
      case 'hair-buzz':
        front = path(cap(66), c, { opacity: 0.9 }) + path(cap(66), 'url(#buzzTex)', { opacity: 0.25 });
        break;
      case 'hair-crop':
        front = path(cap(72), c);
        break;
      case 'hair-sidepart':
        front = path('M66,108C60,60 88,40 122,40C156,40 180,62 174,106C170,88 166,78 158,72C140,66 116,64 96,74C84,80 72,92 66,108Z', c) +
          stroke('M98,46C104,56 110,62 118,66', dk, 2, { opacity: 0.6 });
        break;
      case 'hair-curls':
        back = bumps(CX, 92, 54, 150, 390, 15, 15, c);
        front = path(cap(70), c) + bumps(CX, 96, 50, 196, 344, 9, 12, c);
        break;
      case 'hair-afro':
        back = bumps(CX, 96, 66, 0, 345, 24, 22, c) + el('circle', { cx: CX, cy: 96, r: 70, fill: c });
        front = path(cap(70), c) + bumps(CX, 98, 50, 200, 340, 8, 11, c);
        break;
      case 'hair-coils':
        back = bumps(CX, 44, 26, 0, 345, 14, 11, c) + el('circle', { cx: CX, cy: 44, r: 28, fill: c });
        front = path(cap(64), c) + bumps(CX, 99, 50, 205, 335, 7, 8, dk);
        break;
      case 'hair-bob':
        back = path('M64,104C58,54 88,38 120,38C152,38 182,54 176,104C178,130 182,152 174,166C164,172 158,160 150,166C140,172 134,162 120,166C106,162 100,172 90,166C82,160 76,172 66,166C58,152 62,130 64,104Z', c);
        front = path('M66,112C60,62 90,42 122,42C154,42 180,62 174,112C168,90 156,74 138,70C122,78 98,86 76,84C70,92 68,102 66,112Z', c);
        break;
      case 'hair-long':
        back = path('M64,100C58,52 88,38 120,38C152,38 182,52 176,100L184,230L56,230Z', c);
        front = path('M68,128C60,62 88,42 120,42C152,42 180,62 172,128C170,96 160,74 122,62C118,70 104,80 84,86C76,96 70,110 68,128Z', c);
        break;
      case 'hair-longwave':
        back = path('M64,100C58,52 88,38 120,38C152,38 182,52 176,100C186,130 172,150 184,174C194,196 176,214 186,232L54,232C64,214 46,196 56,174C68,150 54,130 64,100Z', c);
        front = path('M68,126C62,62 90,42 122,42C154,42 180,62 172,126C172,98 164,80 146,70C130,66 112,64 100,70C84,76 72,96 68,126Z', c);
        break;
      case 'hair-bun':
        back = el('circle', { cx: CX, cy: 40, r: 22, fill: c }) + stroke('M104,38C112,30 128,30 136,38', dk, 2, { opacity: 0.5 });
        front = path(cap(62), c) + stroke('M90,62C100,52 112,48 120,48M150,62C140,52 128,48 120,48', dk, 2, { opacity: 0.45 });
        break;
      case 'hair-ponytail':
        back = path('M156,70C186,74 194,120 184,160C180,178 168,184 164,170C172,140 170,104 150,84Z', c);
        front = path(cap(62), c) + stroke('M92,60C104,50 114,48 124,48C138,48 150,54 158,66', dk, 2, { opacity: 0.45 });
        break;
      case 'hair-braids':
        var strands = '';
        for (var i = 0; i < 10; i++) {
          var x = 60 + i * 13.5, top = i < 2 || i > 7 ? 100 : 70;
          if (i >= 3 && i <= 6) continue; // face opening; strands frame the face
          strands += el('rect', { x: f(x), y: top, width: 11, height: 232 - top, rx: 5.5, fill: c });
          for (var y = top + 10; y < 230; y += 11) strands += stroke('M' + f(x + 1.5) + ',' + y + 'l8,4', dk, 1.6, { opacity: 0.6 });
        }
        back = path('M64,100C58,52 88,38 120,38C152,38 182,52 176,100L176,140L64,140Z', c) + strands;
        front = path(cap(62), c) + stroke('M100,46V66M120,42V62M140,46V66', dk, 2, { opacity: 0.5 });
        break;
      case 'hair-locs':
        var locs = '';
        for (var j = 0; j < 9; j++) {
          var lx = 58 + j * 15.5; if (j >= 3 && j <= 5) continue;
          locs += el('rect', { x: f(lx), y: 86, width: 13, height: 96 + (j % 2) * 10, rx: 6.5, fill: c });
        }
        back = path('M64,100C58,52 88,38 120,38C152,38 182,52 176,100Z', c) + locs;
        front = path(cap(66), c) + el('rect', { x: 80, y: 66, width: 12, height: 40, rx: 6, fill: c, transform: 'rotate(18 86 66)' }) +
          el('rect', { x: 148, y: 66, width: 12, height: 40, rx: 6, fill: c, transform: 'rotate(-18 154 66)' });
        break;
    }
    return { back: back, front: front };
  }

  // ------------------------------------------------------------ features
  var EYES = {
    'eyes-dot':    { label: 'Dot' },
    'eyes-round':  { label: 'Round' },
    'eyes-almond': { label: 'Almond' },
    'eyes-hooded': { label: 'Hooded' },
    'eyes-upturn': { label: 'Upturned' },
    'eyes-lashes': { label: 'Lashes' },
  };
  var BROWS = {
    'brows-none':     { label: 'Subtle', w: 0 },
    'brows-straight': { label: 'Straight', w: 4 },
    'brows-arched':   { label: 'Arched', w: 4 },
    'brows-soft':     { label: 'Soft', w: 3 },
    'brows-thick':    { label: 'Thick', w: 6.5 },
    'brows-angled':   { label: 'Angled', w: 4.5 },
  };
  var NOSES = {
    'nose-button': { label: 'Button' }, 'nose-curve': { label: 'Curve' }, 'nose-broad': { label: 'Broad' },
    'nose-long': { label: 'Long' }, 'nose-bridge': { label: 'Bridge' },
  };
  var MOUTHS = { 'mouth-soft': { label: 'Soft', w: 9 }, 'mouth-wide': { label: 'Wide', w: 13 }, 'mouth-full': { label: 'Full', w: 10 } };
  var FACIAL_HAIR = {
    'fh-none': { label: 'None' }, 'fh-stubble': { label: 'Stubble' }, 'fh-moustache': { label: 'Moustache' },
    'fh-short': { label: 'Short beard' }, 'fh-full': { label: 'Full beard' }, 'fh-goatee': { label: 'Goatee' },
  };
  var DETAILS = { 'det-none': { label: 'None' }, 'det-freckles': { label: 'Freckles' }, 'det-mole': { label: 'Beauty mark' }, 'det-blush': { label: 'Blush' } };
  var HEADWEAR = {
    'hw-none': { label: 'None', tags: [] },
    'hw-beanie': { label: 'Beanie', tags: ['hat', 'clipsHairFront'] },
    'hw-cap': { label: 'Cap', tags: ['hat', 'clipsHairFront'] },
    'hw-headband': { label: 'Sweatband', tags: [] },
    'hw-hijab': { label: 'Hijab', tags: ['covering', 'coversHair', 'coversEars', 'coversNeck'] },
    'hw-turban': { label: 'Turban', tags: ['covering', 'coversHair'] },
  };
  var GLASSES = { 'gl-none': { label: 'None' }, 'gl-round': { label: 'Round' }, 'gl-square': { label: 'Square' }, 'gl-sport': { label: 'Sport' } };
  var EAR_ITEMS = { 'ear-none': { label: 'None' }, 'ear-studs': { label: 'Studs' }, 'ear-hoops': { label: 'Hoops' }, 'ear-hearingaid': { label: 'Hearing aid' } };
  var AUDIO = { 'audio-none': { label: 'None' }, 'audio-headphones': { label: 'Headphones' } };
  var OUTFITS = {
    'top-tee': { label: 'T-shirt' }, 'top-vneck': { label: 'Sport top' }, 'top-hoodie': { label: 'Hoodie' },
    'top-zip': { label: 'Track jacket' }, 'top-knit': { label: 'Knit sweater' }, 'top-tank': { label: 'Tank' },
  };
  var EXPRESSIONS = ['neutral', 'smile', 'laugh', 'surprised', 'focused', 'thinking', 'resting', 'wink'];
  var EXPR = {
    neutral:   { eye: 'open',   brow: 0,  browTilt: 0,  mouth: 'smile-s' },
    smile:     { eye: 'open',   brow: -1, browTilt: 0,  mouth: 'smile' },
    laugh:     { eye: 'happy',  brow: -3, browTilt: 0,  mouth: 'open' },
    surprised: { eye: 'wide',   brow: -6, browTilt: 0,  mouth: 'o' },
    focused:   { eye: 'open',   brow: 2,  browTilt: 8,  mouth: 'flat' },
    thinking:  { eye: 'up',     brow: -2, browTilt: -6, mouth: 'side' },
    resting:   { eye: 'closed', brow: 1,  browTilt: 0,  mouth: 'smile-s' },
    wink:      { eye: 'wink',   brow: -1, browTilt: 0,  mouth: 'smile' },
  };

  function eyes(cfg, E, eyeColor) {
    var out = '', kind = cfg.eyes;
    [-1, 1].forEach(function (side) {
      var x = CX + side * EYE_DX, y = EYE_Y;
      var state = E.eye;
      if (state === 'wink' && side === 1) state = 'happy';
      if (state === 'wink') state = 'open';
      if (state === 'happy') { out += stroke('M' + (x - 6) + ',' + (y + 2) + 'q6,-8 12,0', INK, 3.2); return; }
      if (state === 'closed') { out += stroke('M' + (x - 6) + ',' + (y) + 'q6,5 12,0', INK, 3.2); return; }
      var ox = state === 'up' ? 1.5 * side * 0 + 1.5 : 0, oy = state === 'up' ? -2.5 : 0;
      var wide = state === 'wide' ? 1.25 : 1;
      var g = '';
      if (kind === 'eyes-dot') {
        g += el('ellipse', { cx: x + ox, cy: y + oy, rx: 4.6 * wide, ry: 5.6 * wide, fill: INK });
      } else if (kind === 'eyes-round') {
        g += el('circle', { cx: x, cy: y, r: 7.4 * wide, fill: '#FFFFFF' }) + el('circle', { cx: x + ox, cy: y + oy, r: 5 * wide, fill: eyeColor }) + el('circle', { cx: x + ox, cy: y + oy, r: 2.6 * wide, fill: INK });
      } else if (kind === 'eyes-almond' || kind === 'eyes-upturn') {
        var tilt = kind === 'eyes-upturn' ? -side * 9 : 0;
        g += el('path', { d: 'M' + (x - 8) + ',' + y + 'Q' + x + ',' + (y - 8 * wide) + ' ' + (x + 8) + ',' + y + 'Q' + x + ',' + (y + 6.5 * wide) + ' ' + (x - 8) + ',' + y + 'Z', fill: '#FFFFFF', transform: 'rotate(' + tilt + ' ' + x + ' ' + y + ')' }) +
          el('circle', { cx: x + ox, cy: y - 0.5 + oy, r: 4.4 * wide, fill: eyeColor }) + el('circle', { cx: x + ox, cy: y - 0.5 + oy, r: 2.2, fill: INK });
      } else if (kind === 'eyes-hooded') {
        g += el('ellipse', { cx: x + ox, cy: y + 1 + oy, rx: 4.8 * wide, ry: 5 * wide, fill: INK }) + stroke('M' + (x - 8) + ',' + (y - 4) + 'q8,-5 16,0', INK, 2.2, { opacity: 0.55 });
      } else if (kind === 'eyes-lashes') {
        g += el('ellipse', { cx: x + ox, cy: y + oy, rx: 4.8 * wide, ry: 5.8 * wide, fill: INK }) + stroke('M' + (x + side * 4) + ',' + (y - 4) + 'l' + (side * 4) + ',-3', INK, 2.2);
      }
      g += el('circle', { cx: x + ox + 1.6, cy: y + oy - 2, r: 1.4, fill: '#FFFFFF' });
      out += el('g', { class: 'eye' }, g);
    });
    return el('g', { class: 'eyes' }, out);
  }

  function brows(cfg, E, color) {
    var B = BROWS[cfg.brows]; if (!B || !B.w) return '';
    var out = '';
    [-1, 1].forEach(function (side) {
      var x = CX + side * EYE_DX, y = BROW_Y + E.brow;
      var rot = side * E.browTilt;
      var d;
      if (cfg.brows === 'brows-arched') d = 'M' + (x - 9) + ',' + (y + 2) + 'Q' + x + ',' + (y - 5) + ' ' + (x + 9) + ',' + (y + 1);
      else if (cfg.brows === 'brows-angled') d = side < 0 ? 'M' + (x - 9) + ',' + (y + 2) + 'L' + (x + 8) + ',' + (y - 2) : 'M' + (x - 8) + ',' + (y - 2) + 'L' + (x + 9) + ',' + (y + 2);
      else if (cfg.brows === 'brows-soft') d = 'M' + (x - 8) + ',' + (y + 1) + 'Q' + x + ',' + (y - 2) + ' ' + (x + 8) + ',' + (y + 1);
      else d = 'M' + (x - 9) + ',' + y + 'Q' + x + ',' + (y - 2) + ' ' + (x + 9) + ',' + y;
      out += stroke(d, color, B.w, { transform: 'rotate(' + rot + ' ' + x + ' ' + y + ')' });
    });
    return el('g', { class: 'brows' }, out);
  }

  function nose(cfg, s) {
    var y = NOSE_Y;
    switch (cfg.nose) {
      case 'nose-button': return el('ellipse', { cx: CX, cy: y, rx: 4.5, ry: 3.4, fill: s });
      case 'nose-curve': return stroke('M' + (CX - 2) + ',' + (y - 9) + 'q-4,9 2,11', s, 3);
      case 'nose-broad': return stroke('M' + (CX - 7) + ',' + (y + 1) + 'q3,3 7,1q4,2 7,-1', s, 3);
      case 'nose-long': return stroke('M' + CX + ',' + (y - 14) + 'q-1,12 -4,15q4,2 7,0', s, 2.8);
      case 'nose-bridge': return stroke('M' + (CX + 1) + ',' + (y - 13) + 'l-4,13q3,2 7,0', s, 2.8);
    }
    return '';
  }

  function mouth(cfg, E, skin) {
    var M = MOUTHS[cfg.mouth] || MOUTHS['mouth-soft'], w = M.w, y = MOUTH_Y;
    var lip = cfg.mouth === 'mouth-full' ? shade(skin.shade, -0.12) : null;
    var inner = '#5A2A24';
    var out = '';
    switch (E.mouth) {
      case 'smile-s': out = stroke('M' + (CX - w * 0.7) + ',' + y + 'q' + (w * 0.7) + ',' + 5 + ' ' + (w * 1.4) + ',0', INK, 3); break;
      case 'smile': out = stroke('M' + (CX - w) + ',' + (y - 1) + 'q' + w + ',' + 9 + ' ' + (w * 2) + ',0', INK, 3.2); break;
      case 'open': out = path('M' + (CX - w) + ',' + (y - 2) + 'h' + (w * 2) + 'q0,13 -' + w + ',13q-' + w + ',0 -' + w + ',-13z', inner) + path('M' + (CX - w + 3) + ',' + (y - 2) + 'h' + (w * 2 - 6) + 'v3h-' + (w * 2 - 6) + 'z', '#FFFFFF'); break;
      case 'o': out = el('ellipse', { cx: CX, cy: y + 2, rx: 5, ry: 6.5, fill: inner }); break;
      case 'flat': out = stroke('M' + (CX - w * 0.6) + ',' + (y + 1) + 'h' + (w * 1.2), INK, 3); break;
      case 'side': out = stroke('M' + (CX - w * 0.3) + ',' + (y + 2) + 'q' + (w * 0.6) + ',1 ' + (w * 1.1) + ',-3', INK, 3); break;
    }
    if (lip && (E.mouth === 'smile-s' || E.mouth === 'smile' || E.mouth === 'flat' || E.mouth === 'side')) out = el('ellipse', { cx: CX, cy: y + 4, rx: w * 0.7, ry: 2.6, fill: lip, opacity: 0.8 }) + out;
    return el('g', { class: 'mouth' }, out);
  }

  function facialHair(cfg, c, faceId) {
    var F = FACES[faceId] || FACES['face-oval'];
    switch (cfg.facialHair) {
      case 'fh-stubble':
        return path('M' + (CX - F.jawW + 2) + ',' + (F.jawY - 12) + 'C' + (CX - F.jawW + 4) + ',' + (F.chinY + 4) + ' ' + (CX + F.jawW - 4) + ',' + (F.chinY + 4) + ' ' + (CX + F.jawW - 2) + ',' + (F.jawY - 12) + 'C' + (CX + 20) + ',' + (MOUTH_Y - 6) + ' ' + (CX - 20) + ',' + (MOUTH_Y - 6) + ' ' + (CX - F.jawW + 2) + ',' + (F.jawY - 12) + 'Z', c, { opacity: 0.28 });
      case 'fh-moustache':
        return path('M' + (CX - 13) + ',' + (MOUTH_Y - 3) + 'q6,-8 13,-5q7,-3 13,5q-6,-2 -13,0q-7,-2 -13,0z', c);
      case 'fh-short':
        return path('M' + (CX - F.jawW) + ',' + (F.jawY - 16) + 'C' + (CX - F.jawW) + ',' + (F.chinY + 8) + ' ' + (CX + F.jawW) + ',' + (F.chinY + 8) + ' ' + (CX + F.jawW) + ',' + (F.jawY - 16) +
          'L' + (CX + F.jawW - 6) + ',' + (F.jawY - 16) + 'C' + (CX + 18) + ',' + (MOUTH_Y + 14) + ' ' + (CX - 18) + ',' + (MOUTH_Y + 14) + ' ' + (CX - F.jawW + 6) + ',' + (F.jawY - 16) + 'Z', c) +
          path('M' + (CX - 13) + ',' + (MOUTH_Y - 3) + 'q6,-7 13,-4q7,-3 13,4q-6,-1 -13,0q-7,-1 -13,0z', c);
      case 'fh-full':
        return path('M' + (CX - F.jawW - 1) + ',' + (CY + 4) + 'C' + (CX - F.jawW - 4) + ',' + (F.chinY + 22) + ' ' + (CX + F.jawW + 4) + ',' + (F.chinY + 22) + ' ' + (CX + F.jawW + 1) + ',' + (CY + 4) +
          'L' + (CX + F.jawW - 6) + ',' + (CY + 10) + 'C' + (CX + 22) + ',' + (MOUTH_Y + 2) + ' ' + (CX - 22) + ',' + (MOUTH_Y + 2) + ' ' + (CX - F.jawW + 6) + ',' + (CY + 10) + 'Z', c) +
          path('M' + (CX - 15) + ',' + (MOUTH_Y - 2) + 'q7,-9 15,-6q8,-3 15,6q-7,-1 -15,0q-8,-1 -15,0z', c);
      case 'fh-goatee':
        return path('M' + (CX - 10) + ',' + (MOUTH_Y + 7) + 'q10,4 20,0q-2,14 -10,16q-8,-2 -10,-16z', c) +
          path('M' + (CX - 12) + ',' + (MOUTH_Y - 3) + 'q6,-6 12,-4q6,-2 12,4q-6,-1 -12,0q-6,-1 -12,0z', c);
    }
    return '';
  }

  function details(cfg, skin) {
    var s = shade(skin.shade, -0.1);
    switch (cfg.details) {
      case 'det-freckles':
        var pts = [[-30, 124], [-24, 128], [-34, 130], [-20, 122], [30, 124], [24, 128], [34, 130], [20, 122]];
        return pts.map(function (p) { return el('circle', { cx: CX + p[0], cy: p[1], r: 1.5, fill: s }); }).join('');
      case 'det-mole': return el('circle', { cx: CX + 22, cy: MOUTH_Y - 6, r: 1.8, fill: shade(skin.shade, -0.35) });
      case 'det-blush': return el('ellipse', { cx: CX - 30, cy: 128, rx: 8, ry: 4.5, fill: '#E07A6A', opacity: 0.25 }) + el('ellipse', { cx: CX + 30, cy: 128, rx: 8, ry: 4.5, fill: '#E07A6A', opacity: 0.25 });
    }
    return '';
  }

  function glasses(cfg) {
    var c = INK;
    switch (cfg.glasses) {
      case 'gl-round': return el('circle', { cx: CX - EYE_DX, cy: EYE_Y, r: 12, fill: '#FFFFFF', 'fill-opacity': 0.15, stroke: c, 'stroke-width': 2.6 }) + el('circle', { cx: CX + EYE_DX, cy: EYE_Y, r: 12, fill: '#FFFFFF', 'fill-opacity': 0.15, stroke: c, 'stroke-width': 2.6 }) + stroke('M' + (CX - 8) + ',' + (EYE_Y - 2) + 'q8,-5 16,0M' + (CX - 32) + ',' + (EYE_Y - 3) + 'H70M' + (CX + 32) + ',' + (EYE_Y - 3) + 'H170', c, 2.4);
      case 'gl-square': return el('rect', { x: CX - EYE_DX - 13, y: EYE_Y - 10, width: 26, height: 20, rx: 5, fill: '#FFFFFF', 'fill-opacity': 0.15, stroke: c, 'stroke-width': 2.8 }) + el('rect', { x: CX + EYE_DX - 13, y: EYE_Y - 10, width: 26, height: 20, rx: 5, fill: '#FFFFFF', 'fill-opacity': 0.15, stroke: c, 'stroke-width': 2.8 }) + stroke('M' + (CX - 7) + ',' + (EYE_Y - 3) + 'h14M' + (CX - 33) + ',' + (EYE_Y - 4) + 'H70M' + (CX + 33) + ',' + (EYE_Y - 4) + 'H170', c, 2.6);
      case 'gl-sport': return path('M' + (CX - 38) + ',' + (EYE_Y - 9) + 'Q' + CX + ',' + (EYE_Y - 15) + ' ' + (CX + 38) + ',' + (EYE_Y - 9) + 'Q' + (CX + 36) + ',' + (EYE_Y + 10) + ' ' + (CX + 14) + ',' + (EYE_Y + 9) + 'Q' + CX + ',' + (EYE_Y + 2) + ' ' + (CX - 14) + ',' + (EYE_Y + 9) + 'Q' + (CX - 36) + ',' + (EYE_Y + 10) + ' ' + (CX - 38) + ',' + (EYE_Y - 9) + 'Z', '#2D5C9E', { opacity: 0.85, stroke: c, 'stroke-width': 2.2 });
    }
    return '';
  }

  function headwear(cfg, hairC) {
    switch (cfg.headwear) {
      case 'hw-beanie': {
        var c = colorOf(CLOTH_COLOR, cfg.headwearColor, '#B5562E');
        return path('M64,84C62,44 90,28 120,28C150,28 178,44 176,84Z', c) +
          el('rect', { x: 60, y: 72, width: 120, height: 20, rx: 8, fill: shade(c, -0.15) }) +
          stroke('M74,76v12M86,76v12M98,76v12M110,76v12M122,76v12M134,76v12M146,76v12M158,76v12M170,78v10', shade(c, -0.32), 2, { opacity: 0.6 }) +
          el('circle', { cx: 120, cy: 26, r: 9, fill: shade(c, 0.2) });
      }
      case 'hw-cap': {
        var k = colorOf(CLOTH_COLOR, cfg.headwearColor, '#1E6B73');
        return path('M66,82C64,46 90,36 120,36C150,36 176,46 174,82Z', k) + path('M62,80Q120,70 186,84Q196,92 182,94Q120,86 62,90Z', shade(k, -0.2)) + el('circle', { cx: 120, cy: 37, r: 3, fill: shade(k, -0.3) });
      }
      case 'hw-headband': {
        var b = colorOf(CLOTH_COLOR, cfg.headwearColor, '#E8A33D');
        return path('M70,80Q120,60 170,80L172,92Q120,72 68,92Z', b);
      }
      case 'hw-turban': {
        var t = colorOf(CLOTH_COLOR, cfg.headwearColor, '#2D5C9E');
        return path('M64,98C54,56 80,26 120,20C160,26 186,56 176,98C168,84 150,76 120,74C90,76 72,84 64,98Z', t) +
          path('M120,74C110,56 112,36 120,20C128,36 130,56 120,74Z', shade(t, -0.18)) +
          stroke('M70,84Q92,52 120,46M170,84Q148,52 120,46M74,68Q96,40 120,34M166,68Q144,40 120,34', shade(t, -0.28), 2.2, { opacity: 0.7 });
      }
    }
    return '';
  }
  // Hijab is drawn in two parts: a back drape (behind face, over shoulders) and a front frame.
  function hijab(cfg) {
    var c = colorOf(CLOTH_COLOR, cfg.headwearColor, '#5B4FA8');
    var back = path('M56,110C50,48 86,34 120,34C154,34 190,48 184,110C190,150 196,176 214,196L214,242L26,242L26,196C44,176 50,150 56,110Z', c);
    var front = path('M60,110C56,54 88,38 120,38C152,38 184,54 180,110C182,146 168,176 120,182C72,176 58,146 60,110ZM120,52C94,52 74,70 74,104C74,140 92,166 120,168C148,166 166,140 166,104C166,70 146,52 120,52Z', c, { 'fill-rule': 'evenodd' }) +
      stroke('M78,150Q120,190 168,146', shade(c, -0.2), 2, { opacity: 0.6 });
    return { back: back, front: front };
  }

  function headphones(cfg) {
    return stroke('M62,112C56,46 92,30 120,30C148,30 184,46 178,112', INK, 7) +
      el('rect', { x: 54, y: 98, width: 20, height: 32, rx: 9, fill: INK }) + el('rect', { x: 166, y: 98, width: 20, height: 32, rx: 9, fill: INK }) +
      el('rect', { x: 58, y: 104, width: 6, height: 20, rx: 3, fill: '#1E6B73' }) + el('rect', { x: 176, y: 104, width: 6, height: 20, rx: 3, fill: '#1E6B73' });
  }

  function ears(cfg, skin) {
    var out = '';
    [-1, 1].forEach(function (side) {
      var x = CX + side * (CRX + 1);
      out += el('ellipse', { cx: x, cy: 112, rx: 8, ry: 11, fill: skin.base, stroke: rimOf(skin), 'stroke-width': 2.2 }) + stroke('M' + (x + side * -1) + ',106q' + (side * 4) + ',6 0,12', skin.shade, 2);
    });
    return out;
  }
  function earItems(cfg, hidden) {
    var out = '';
    if (cfg.earItem === 'ear-studs') out = el('circle', { cx: CX - CRX - 1, cy: 122, r: 2.6, fill: '#E8A33D' }) + el('circle', { cx: CX + CRX + 1, cy: 122, r: 2.6, fill: '#E8A33D' });
    if (cfg.earItem === 'ear-hoops') out = el('circle', { cx: CX - CRX - 1, cy: 128, r: 6, fill: 'none', stroke: '#E8A33D', 'stroke-width': 2.4 }) + el('circle', { cx: CX + CRX + 1, cy: 128, r: 6, fill: 'none', stroke: '#E8A33D', 'stroke-width': 2.4 });
    if (cfg.earItem === 'ear-hearingaid') out = path('M' + (CX + CRX + 4) + ',101q8,4 5,14q-3,4 -6,1z', '#9B9C99') + stroke('M' + (CX + CRX + 2) + ',115q-3,2 -4,6', '#9B9C99', 1.6);
    return out;
  }

  function outfit(cfg, skin) {
    var c = colorOf(CLOTH_COLOR, cfg.outfitColor, '#1E6B73');
    var a = colorOf(CLOTH_COLOR, cfg.outfitAccent, '#F4F2EC');
    var dk = shade(c, -0.22);
    var torso = 'M36,244C36,206 64,188 100,184Q120,196 140,184C176,188 204,206 204,244Z';
    switch (cfg.outfit) {
      case 'top-tee': return path(torso, c) + stroke('M100,185Q120,198 140,185', dk, 3);
      case 'top-vneck': return path('M36,244C36,206 64,188 98,184L120,210L142,184C176,188 204,206 204,244Z', c) + stroke('M98,184L120,210L142,184', a, 3.5) + path('M52,214l8,-16l6,3l-8,16z', a);
      case 'top-hoodie': return path(torso, c) + path('M92,186Q120,206 148,186Q140,200 120,204Q100,200 92,186Z', dk) +
        stroke('M110,200v18M130,200v18', a, 2.4) + el('circle', { cx: 110, cy: 220, r: 2.4, fill: a }) + el('circle', { cx: 130, cy: 220, r: 2.4, fill: a });
      case 'top-zip': return path(torso, c) + path('M96,182L120,196L144,182L146,192L120,206L94,192Z', a) + stroke('M120,206V244', a, 2.6) + stroke('M60,204Q56,226 58,244M180,204Q184,226 182,244', a, 4);
      case 'top-knit': {
        var band = '';
        for (var i = 0; i < 12; i++) band += path('M' + (48 + i * 12) + ',224l6,-8l6,8z', a);
        return path(torso, c) + el('rect', { x: 40, y: 214, width: 160, height: 14, fill: dk }) + band + stroke('M98,184Q120,200 142,184', a, 5);
      }
      case 'top-tank': return path('M36,244C36,206 64,188 98,186L104,186L104,186Q120,206 136,186L142,186C176,188 204,206 204,244Z', skin.base) +
        path('M72,244L76,200Q82,192 88,190L96,192Q102,212 120,212Q138,212 144,192L152,190Q158,192 164,200L168,244Z', c);
    }
    return path(torso, c);
  }
  function hood(cfg) {
    if (cfg.outfit !== 'top-hoodie') return '';
    var c = shade(colorOf(CLOTH_COLOR, cfg.outfitColor, '#1E6B73'), -0.12);
    return path('M70,196C64,168 86,150 120,150C154,150 176,168 170,196Z', c);
  }

  function rimOf(skin) { return shade(skin.shade, -0.12); }
  function colorOf(list, id, fallback) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].v; return fallback; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }

  // ------------------------------------------------------------ hands (gestures)
  function hand(skin, sleeve, x, y, rot, kind) {
    var g = el('rect', { x: -13, y: 6, width: 26, height: 60, rx: 12, fill: sleeve }) + el('ellipse', { cx: 0, cy: 0, rx: 13, ry: 14, fill: skin.base });
    if (kind === 'thumb') g += el('rect', { x: -4, y: -24, width: 9, height: 18, rx: 4.5, fill: skin.base });
    else g += stroke('M-7,-10v-6M-2,-12v-7M3,-12v-7M8,-10v-5', skin.shade, 2);
    return el('g', { transform: 'translate(' + x + ',' + y + ') rotate(' + rot + ')' }, g);
  }

  // ------------------------------------------------------------ rules
  var RULES = [
    { id: 'R-HW-001', type: 'hide', when: { headwear: ['hw-hijab'] }, hide: ['hairBack', 'hairFront', 'ears', 'earItem', 'hood'], note: 'A hijab covers hair, ears and the hood. The hair choice is kept in the config and returns if the hijab is removed.' },
    { id: 'R-HW-002', type: 'hide', when: { headwear: ['hw-turban'] }, hide: ['hairBack', 'hairFront'], note: 'A turban covers the hair. Facial hair stays.' },
    { id: 'R-HW-003', type: 'clip', when: { headwear: ['hw-beanie', 'hw-cap'] }, clip: 'hairFront', note: 'Hats cover the top of the hair; the front hair is clipped at the brim line, longer hair still shows below.' },
    { id: 'R-HW-004', type: 'hide', when: { headwear: ['hw-beanie', 'hw-cap', 'hw-turban', 'hw-hijab'], hairTag: 'volume-top' }, hide: ['hairBack'], note: 'Top buns and coily puffs sit inside the hat or covering.' },
    { id: 'R-AU-001', type: 'forbid', when: { headwear: ['hw-turban'], audio: ['audio-headphones'] }, note: 'Over-ear headphones cannot sit on a turban convincingly. The picker disables headphones and explains why.' },
    { id: 'R-AU-002', type: 'hide', when: { audio: ['audio-headphones'] }, hide: ['earItem'], note: 'Ear cups cover earrings and hearing aids.' },
    { id: 'R-HW-005', type: 'forbid', when: { headwear: ['hw-beanie', 'hw-cap'], hair: ['hair-afro'] }, note: 'The afro volume cannot read under a fitted hat at small sizes. Disabled pending a dedicated under-hat variant (backlog AV-14).' },
    { id: 'R-CL-001', type: 'hide', when: { outfit: ['top-hoodie'], hairTag: 'long' }, hide: ['hood'], note: 'Long hair hides the hood behind the neck.' },
    { id: 'R-QA-001', type: 'warn', check: 'skinBgContrast', note: 'Face edge (fill or rim) must reach >= 1.4:1 against the background tint. Warn and suggest another background.' },
    { id: 'R-QA-002', type: 'warn', check: 'hairBgContrast', note: 'Hair silhouette against background >= 1.15:1, or the head shape is lost at 32 px.' },
  ];

  function matches(rule, cfg) {
    var w = rule.when || {};
    for (var k in w) {
      if (k === 'hairTag') { if ((HAIR[cfg.hair] || HAIR['hair-none']).tags.indexOf(w[k]) < 0) return false; continue; }
      if (w[k].indexOf(cfg[k]) < 0) return false;
    }
    return true;
  }

  var DEFAULT = {
    schema: 'talkoot.avatar/1', catalogue: CATALOGUE_VERSION,
    face: 'face-oval', skin: 'skin-04', hair: 'hair-crop', hairColor: 'hc-espresso',
    eyes: 'eyes-dot', eyeColor: 'ec-brown', brows: 'brows-soft', nose: 'nose-button', mouth: 'mouth-soft',
    facialHair: 'fh-none', details: 'det-none', glasses: 'gl-none', earItem: 'ear-none', audio: 'audio-none',
    headwear: 'hw-none', headwearColor: 'cc-rust', outfit: 'top-tee', outfitColor: 'cc-lake', outfitAccent: 'cc-snow',
    background: 'bg-paper',
    motion: { idle: 'idle-calm', celebrate: 'celebrate-small', reduced: 'system' },
  };

  function resolve(input) {
    var cfg = Object.assign({}, DEFAULT, input || {});
    var hidden = {}, errors = [], warnings = [], clips = {};
    RULES.forEach(function (r) {
      if (r.check) return;
      if (!matches(r, cfg)) return;
      if (r.type === 'hide') r.hide.forEach(function (h) { hidden[h] = r.id; });
      if (r.type === 'clip') clips[r.clip] = r.id;
      if (r.type === 'forbid') errors.push({ rule: r.id, note: r.note });
    });
    var skin = find(SKIN, cfg.skin), bg = colorOf(BG_COLOR, cfg.background, '#EDEAE3'), hc = colorOf(HAIR_COLOR, cfg.hairColor, '#3A2A20');
    var c1 = Math.max(contrast(skin.base, bg), contrast(rimOf(skin), bg));
    if (c1 < 1.4) warnings.push({ rule: 'R-QA-001', note: 'Skin vs background ' + c1.toFixed(2) + ':1' });
    if (cfg.hair !== 'hair-none' && !hidden.hairFront && contrast(hc, bg) < 1.15) warnings.push({ rule: 'R-QA-002', note: 'Hair vs background ' + contrast(hc, bg).toFixed(2) + ':1' });
    return { config: cfg, hidden: hidden, clips: clips, errors: errors, warnings: warnings, valid: errors.length === 0 };
  }

  var uid = 0;
  function svg(input, opts) {
    opts = opts || {};
    var R = resolve(input), cfg = R.config, H = R.hidden;
    var E = EXPR[opts.expression || 'neutral'] || EXPR.neutral;
    var skin = find(SKIN, cfg.skin);
    var hc = colorOf(HAIR_COLOR, cfg.hairColor, '#3A2A20');
    var ec = colorOf(EYE_COLOR, cfg.eyeColor, '#5A3825');
    var bg = colorOf(BG_COLOR, cfg.background, '#EDEAE3');
    var hr = hair(cfg.hair, hc);
    var hj = cfg.headwear === 'hw-hijab' ? hijab(cfg) : null;
    var id = 'av' + (++uid);
    var size = opts.size || 240;
    var sleeve = colorOf(CLOTH_COLOR, cfg.outfitColor, '#1E6B73');

    var L = []; // back to front; class names are the Rive layer names
    L.push(['bg', el('circle', { cx: 120, cy: 120, r: 120, fill: bg })]);
    if (!H.hairBack) L.push(['hairBack', hr.back]);
    if (!H.hood) L.push(['hood', hood(cfg)]);
    if (hj) L.push(['coveringBack', hj.back]);
    if (!hj) L.push(['neck', path('M104,146h32v46h-32z', skin.shade)]);
    if (!hj) L.push(['outfit', outfit(cfg, skin)]);
    else L.push(['outfit', '']);
    if (!H.ears) L.push(['ears', ears(cfg, skin)]);
    if (!H.earItem && !H.ears) L.push(['earItem', earItems(cfg)]);
    // Rim (CD-007): every skin tone gets a 2 px rim in its own darker shade, so the face edge
    // stays visible on light backgrounds for ALL tones (QA run 2026-12-19 found skin-01/02 at ~1.0:1).
    L.push(['face', path(facePath(cfg.face), skin.base, opts.rim === false ? {} : { stroke: rimOf(skin), 'stroke-width': 2.2, 'paint-order': 'stroke' })]);
    if (opts.style !== 'minimal') L.push(['details', details(cfg, skin)]);
    L.push(['facialHair', facialHair(cfg, hc, cfg.face)]);
    if (opts.style !== 'minimal') L.push(['nose', nose(cfg, skin.shade)]);
    L.push(['mouth', mouth(cfg, E, skin)]);
    L.push(['eyes', eyes(cfg, E, ec)]);
    L.push(['brows', brows(cfg, E, shade(hc, cfg.hairColor === 'hc-platinum' || cfg.hairColor === 'hc-white' ? -0.35 : -0.1))]);
    L.push(['glasses', glasses(cfg)]);
    if (!H.hairFront) {
      var front = hr.front;
      if (R.clips.hairFront) front = el('g', { 'clip-path': 'url(#' + id + 'hat)' }, front);
      L.push(['hairFront', front]);
    }
    if (hj) L.push(['coveringFront', hj.front]);
    L.push(['headwear', headwear(cfg, hc)]);
    if (cfg.audio === 'audio-headphones' && R.valid) L.push(['audio', headphones(cfg)]);
    if (opts.gesture === 'wave') L.push(['hands', hand(skin, sleeve, 196, 150, -18, 'open')]);
    if (opts.gesture === 'thumb') L.push(['hands', hand(skin, sleeve, 186, 178, -8, 'thumb')]);
    if (opts.gesture === 'cheer') L.push(['hands', hand(skin, sleeve, 44, 140, 20, 'open') + hand(skin, sleeve, 196, 140, -20, 'open')]);

    var defs = '<defs>' +
      el('clipPath', { id: id + 'clip' }, el('circle', { cx: 120, cy: 120, r: 120 })) +
      el('clipPath', { id: id + 'hat' }, el('rect', { x: 0, y: cfg.headwear === 'hw-cap' ? 86 : 88, width: 240, height: 160 })) +
      el('pattern', { id: 'buzzTex', width: 4, height: 4, patternUnits: 'userSpaceOnUse' }, el('circle', { cx: 2, cy: 2, r: 0.8, fill: '#000' })) +
      '</defs>';
    if (opts.layersOnly) return L;
    var bgLayer = L.shift();
    var body = L.map(function (l) { return l[1] ? el('g', { 'data-layer': l[0], class: 'l-' + l[0] }, l[1]) : ''; }).join('');
    // Framing: the character sits a little low and small so buns, hats and puffs keep headroom.
    body = el('g', { 'data-layer': bgLayer[0] }, bgLayer[1]) + el('g', { class: 'rig', transform: 'translate(13,22) scale(0.89)' }, el('g', { class: 'rig-body' }, body));
    var label = opts.label || 'Avatar';
    var cls = 'avatar style-' + (opts.style || 'pebble') + (opts.animate ? ' animate' : '') + (opts.gesture ? ' g-' + opts.gesture : '');
    return '<svg xmlns="http://www.w3.org/2000/svg" class="' + cls + '" viewBox="0 0 240 240" width="' + size + '" height="' + size + '" role="img" aria-label="' + label + '"><title>' + label + '</title>' + defs +
      el('g', { 'clip-path': 'url(#' + id + 'clip)' }, body) + '</svg>';
  }

  // ------------------------------------------------------------ random + catalogue
  function pick(rand, obj) { var k = Array.isArray(obj) ? obj : Object.keys(obj); var v = k[Math.floor(rand() * k.length)]; return typeof v === 'object' ? v.id : v; }
  function random(seed) {
    var s = seed || 1; function rand() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    rand(); rand();
    var c = {
      face: pick(rand, FACES), skin: pick(rand, SKIN), hair: pick(rand, HAIR), hairColor: pick(rand, HAIR_COLOR.slice(0, rand() < 0.85 ? 10 : 13)),
      eyes: pick(rand, EYES), eyeColor: pick(rand, EYE_COLOR), brows: pick(rand, BROWS), nose: pick(rand, NOSES), mouth: pick(rand, MOUTHS),
      facialHair: rand() < 0.65 ? 'fh-none' : pick(rand, FACIAL_HAIR), details: rand() < 0.6 ? 'det-none' : pick(rand, DETAILS),
      glasses: rand() < 0.6 ? 'gl-none' : pick(rand, GLASSES), earItem: rand() < 0.6 ? 'ear-none' : pick(rand, EAR_ITEMS),
      audio: rand() < 0.85 ? 'audio-none' : 'audio-headphones', headwear: rand() < 0.6 ? 'hw-none' : pick(rand, HEADWEAR),
      headwearColor: pick(rand, CLOTH_COLOR), outfit: pick(rand, OUTFITS), outfitColor: pick(rand, CLOTH_COLOR), outfitAccent: pick(rand, CLOTH_COLOR),
      background: pick(rand, BG_COLOR),
    };
    return c;
  }

  function catalogue() {
    function list(obj, cat) { return Object.keys(obj).map(function (k) { return Object.assign({ id: k, category: cat, since: '0.1.0', status: 'concept' }, obj[k]); }); }
    return {
      version: CATALOGUE_VERSION,
      categories: {
        face: list(FACES, 'face'), hair: list(HAIR, 'hair'), eyes: list(EYES, 'eyes'), brows: list(BROWS, 'brows'), nose: list(NOSES, 'nose'),
        mouth: list(MOUTHS, 'mouth'), facialHair: list(FACIAL_HAIR, 'facialHair'), details: list(DETAILS, 'details'), glasses: list(GLASSES, 'glasses'),
        earItem: list(EAR_ITEMS, 'earItem'), audio: list(AUDIO, 'audio'), headwear: list(HEADWEAR, 'headwear'), outfit: list(OUTFITS, 'outfit'),
      },
      palettes: { skin: SKIN, hairColor: HAIR_COLOR, eyeColor: EYE_COLOR, clothing: CLOTH_COLOR, background: BG_COLOR },
      rules: RULES,
      expressions: EXPRESSIONS,
    };
  }

  function combinations() {
    var c = catalogue().categories, p = catalogue().palettes, n = 1, parts = {};
    for (var k in c) { parts[k] = c[k].length; n *= c[k].length; }
    var colours = p.skin.length * p.hairColor.length * p.eyeColor.length * p.clothing.length * p.background.length;
    return { parts: parts, shapeCombinations: n, withColours: n * colours };
  }

  var api = { svg: svg, resolve: resolve, random: random, catalogue: catalogue, combinations: combinations, DEFAULT: DEFAULT, EXPRESSIONS: EXPRESSIONS, contrast: contrast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Avatar = api;
})(typeof window !== 'undefined' ? window : this);
