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

  var CATALOGUE_VERSION = '0.1.1';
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

  // jaw point (jawW, jawY), direction the outline travels through it (tx, ty), half-width of the flat of the chin.
  var FACES = {
    'face-oval':   { label: 'Oval',   jawW: 42, jawY: 136, tx: 0.42, ty: 0.91, chinW: 17, chinY: 165 },
    'face-round':  { label: 'Round',  jawW: 46, jawY: 134, tx: 0.42, ty: 0.91, chinW: 26, chinY: 162 },
    'face-square': { label: 'Square', jawW: 47, jawY: 142, tx: 0.16, ty: 0.99, chinW: 32, chinY: 164 },
    'face-long':   { label: 'Long',   jawW: 41, jawY: 142, tx: 0.36, ty: 0.93, chinW: 18, chinY: 172 },
    'face-heart':  { label: 'Heart',  jawW: 38, jawY: 134, tx: 0.58, ty: 0.81, chinW: 10, chinY: 165 },
    'face-soft':   { label: 'Soft',   jawW: 45, jawY: 138, tx: 0.3,  ty: 0.95, chinW: 24, chinY: 166 },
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

  // Lower outline from the right side of the cranium, round the chin, to the left side.
  // grow > 0 pushes it outwards (beards sit slightly proud of the jaw).
  function jawPath(F, grow) {
    var g = grow || 0, r = CRX + g, w = F.jawW + g, cy = F.chinY + g;
    var up = 12, dn = (cy - F.jawY) * 0.55;
    function X(n) { return f(CX + n); }
    return 'C' + X(r) + ',' + f(CY + 12) + ' ' + X(w + F.tx * up) + ',' + f(F.jawY - F.ty * up) + ' ' + X(w) + ',' + F.jawY +
      'C' + X(w - F.tx * dn) + ',' + f(F.jawY + F.ty * dn) + ' ' + X(F.chinW) + ',' + f(cy) + ' ' + CX + ',' + f(cy) +
      'C' + X(-F.chinW) + ',' + f(cy) + ' ' + X(-w + F.tx * dn) + ',' + f(F.jawY + F.ty * dn) + ' ' + X(-w) + ',' + F.jawY +
      'C' + X(-w - F.tx * up) + ',' + f(F.jawY - F.ty * up) + ' ' + X(-r) + ',' + f(CY + 12) + ' ' + X(-r) + ',' + CY;
  }
  function facePath(id) {
    var F = FACES[id] || FACES['face-oval'];
    return 'M' + (CX - CRX) + ',' + CY + 'A' + CRX + ',' + CRY + ' 0 0 1 ' + (CX + CRX) + ',' + CY + jawPath(F) + 'Z';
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

  // Standard hairline cap used by many styles: hugs the cranium, soft temples, small sideburns.
  function cap(h) {
    return 'M67,112C62,62 86,41 120,41C154,41 178,62 173,112L168,112C168,98 164,88 156,' + (h + 7) +
      'C147,' + (h + 1) + ' 134,' + h + ' 120,' + h + 'C106,' + h + ' 93,' + (h + 1) + ' 84,' + (h + 7) + 'C76,88 72,98 72,112Z';
  }
  function mix(a, b, k) {
    function ch(s) { return Math.round(parseInt(a.slice(s, s + 2), 16) * (1 - k) + parseInt(b.slice(s, s + 2), 16) * k); }
    return '#' + ((1 << 24) + (ch(1) << 16) + (ch(3) << 8) + ch(5)).toString(16).slice(1).toUpperCase();
  }
  // Strands that hang behind the head: symmetrical, touching, no see-through gaps.
  function strands(xs, w, top, ends, c, dk, braided) {
    var s = el('rect', { x: 76, y: 96, width: 88, height: 92, fill: dk });
    [-1, 1].forEach(function (side) {
      xs.forEach(function (off, i) {
        var x = CX + side * off - w / 2;
        s += el('rect', { x: f(x), y: top, width: w, height: ends[i] - top, rx: w / 2, fill: c, stroke: dk, 'stroke-width': 1.4 });
        if (braided) for (var y = top + 14; y < ends[i] - 6; y += 9) s += stroke('M' + f(x + 2.5) + ',' + y + 'l' + f(w / 2 - 2.5) + ',3.5l' + f(w / 2 - 2.5) + ',-3.5', dk, 1.5);
      });
    });
    return s;
  }

  function hair(id, c, skinBase, underHat) {
    var dk = shade(c, -0.25), back = '', front = '';
    var crown = 'M64,104C58,54 88,38 120,38C152,38 182,54 176,104';
    switch (id) {
      case 'hair-buzz':
        front = path(cap(70), mix(c, skinBase || c, 0.28)); // solid mix: scalp shows through without a texture
        break;
      case 'hair-crop':
        front = path(cap(73), c);
        break;
      case 'hair-sidepart':
        front = path('M67,112C58,62 84,37 124,37C158,37 180,62 173,112L168,112C168,98 164,88 157,81C134,83 108,78 93,62C90,74 73,88 72,112Z', c);
        break;
      case 'hair-curls':
        back = underHat ? bumps(CX, 101, 49, -2, 42, 4, 13, c) + bumps(CX, 101, 49, 138, 182, 4, 13, c) : bumps(CX, 92, 54, 150, 390, 15, 15, c);
        front = path(cap(70), c) + bumps(CX, 96, 50, 196, 344, 9, 12, c);
        break;
      case 'hair-afro':
        back = bumps(CX, 96, 66, 0, 345, 24, 22, c) + el('circle', { cx: CX, cy: 96, r: 70, fill: c });
        front = path(cap(70), c) + bumps(CX, 98, 50, 200, 340, 8, 11, c);
        break;
      case 'hair-coils':
        back = bumps(CX, 38, 24, 0, 336, 15, 10, c) + el('circle', { cx: CX, cy: 38, r: 26, fill: c });
        front = path(cap(68), c) + bumps(CX, 104, 50, 208, 332, 13, 5.5, c) + stroke('M97,49Q120,40 143,49', dk, 3);
        break;
      case 'hair-bob':
        back = path(crown + 'C182,128 184,146 177,160C170,172 152,170 146,162L94,162C88,170 70,172 63,160C56,146 58,128 64,104Z', c);
        front = path('M67,122C60,62 88,40 122,40C156,40 180,62 173,122C172,100 166,84 148,70C128,82 100,88 82,88C74,96 69,108 67,122Z', c);
        break;
      case 'hair-long':
        back = path(crown + 'L184,230L56,230Z', c);
        front = path('M66,134C60,62 86,40 120,40C154,40 180,62 174,134C171,106 162,80 130,60C116,78 96,84 82,92C74,104 69,118 66,134Z', c);
        break;
      case 'hair-longwave':
        back = path(crown + 'C186,130 172,150 184,174C194,196 176,214 186,232L54,232C64,214 46,196 56,174C68,150 54,130 64,104Z', c);
        front = path('M66,132C60,62 88,40 120,40C152,40 180,62 174,132C172,104 160,82 120,62C80,82 68,104 66,132Z', c);
        break;
      case 'hair-bun':
        back = el('circle', { cx: CX, cy: 36, r: 20, fill: c });
        front = path(cap(66), c) + stroke('M103,45Q120,38 137,45', dk, 3);
        break;
      case 'hair-ponytail':
        // Under a hat the tail is worn low, so it leaves from below the brim.
        back = underHat ? path('M158,98C182,98 198,120 195,146C193,162 187,172 178,178C173,162 174,140 164,122Z', c) :
          path('M150,48C182,44 204,76 200,120C198,146 192,164 180,174C174,160 178,140 174,116C172,96 166,82 150,74Z', c);
        front = path(cap(66), c) + stroke('M158,54Q166,60 168,70', dk, 4);
        break;
      case 'hair-braids':
        back = strands([34, 42.5, 51], 11, 90, [220, 222, 216], c, dk, true) + path(crown + 'Z', c);
        front = path(cap(68), c) + stroke('M120,43V65M104,45Q99,54 98,65M136,45Q141,54 142,65M89,52Q80,62 78,76M151,52Q160,62 162,76', dk, 1.8);
        break;
      case 'hair-locs':
        back = strands([26, 38, 50], 14, 86, [186, 180, 168], c, dk, false) + path(crown + 'Z', c);
        front = path(cap(72), c) + stroke('M120,43V70M102,45Q96,56 95,70M138,45Q144,56 145,70M87,53Q77,64 75,82M153,53Q163,64 165,82', dk, 2);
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

  function eyes(cfg, E, eyeColor, skin) {
    var out = '', kind = cfg.eyes, dark = isDeep(skin), line = dark ? DEEP_INK : INK;
    // Solid dark eyes vanish on deep skin tones, so there they sit on a slim white of the eye.
    function white(x, y, rx, ry) { return dark ? el('ellipse', { cx: x, cy: y, rx: rx + 2.2, ry: ry + 0.8, fill: '#FFFFFF' }) : ''; }
    [-1, 1].forEach(function (side) {
      var x = CX + side * EYE_DX, y = EYE_Y;
      var state = E.eye;
      if (state === 'wink' && side === 1) state = 'happy';
      if (state === 'wink') state = 'open';
      if (state === 'happy') { out += stroke('M' + (x - 6) + ',' + (y + 2) + 'q6,-8 12,0', dark ? lineOn(skin) : line, 3.2); return; }
      if (state === 'closed') { out += stroke('M' + (x - 6) + ',' + (y) + 'q6,5 12,0', dark ? lineOn(skin) : line, 3.2); return; }
      var ox = state === 'up' ? 1.5 * side * 0 + 1.5 : 0, oy = state === 'up' ? -2.5 : 0;
      var wide = state === 'wide' ? 1.25 : 1;
      var g = '';
      if (kind === 'eyes-dot') {
        g += white(x, y, 4.8 * wide, 5.8 * wide) + el('ellipse', { cx: x + ox, cy: y + oy, rx: 4.8 * wide, ry: 5.8 * wide, fill: INK });
      } else if (kind === 'eyes-round') {
        g += el('circle', { cx: x, cy: y, r: 7.4 * wide, fill: '#FFFFFF' }) + el('circle', { cx: x + ox, cy: y + 0.4 + oy, r: 5.6 * wide, fill: eyeColor }) + el('circle', { cx: x + ox, cy: y + 0.4 + oy, r: 3.2 * wide, fill: INK }) +
          stroke('M' + (x - 7.6 * wide) + ',' + (y - 2) + 'Q' + x + ',' + (y - 13 * wide) + ' ' + (x + 7.6 * wide) + ',' + (y - 2), line, 2.4);
      } else if (kind === 'eyes-almond' || kind === 'eyes-upturn') {
        var tilt = kind === 'eyes-upturn' ? -side * 9 : 0;
        var spin = 'rotate(' + tilt + ' ' + x + ' ' + y + ')';
        g += el('path', { d: 'M' + (x - 9) + ',' + y + 'Q' + x + ',' + (y - 11 * wide) + ' ' + (x + 9) + ',' + y + 'Q' + x + ',' + (y + 9 * wide) + ' ' + (x - 9) + ',' + y + 'Z', fill: '#FFFFFF', transform: spin }) +
          el('circle', { cx: x + ox, cy: y - 0.5 + oy, r: 4.4 * wide, fill: eyeColor }) + el('circle', { cx: x + ox, cy: y - 0.5 + oy, r: 2.5, fill: INK }) +
          stroke('M' + (x - 9) + ',' + y + 'Q' + x + ',' + (y - 11 * wide) + ' ' + (x + 9) + ',' + y, line, 2.4, { transform: spin });
      } else if (kind === 'eyes-hooded') {
        g += white(x, y + 1, 4.8 * wide, 5 * wide) + el('ellipse', { cx: x + ox, cy: y + 1 + oy, rx: 4.8 * wide, ry: 5 * wide, fill: INK }) +
          path('M' + (x - 7.5) + ',' + (y - 1.5) + 'V' + (y - 7) + 'H' + (x + 7.5) + 'V' + (y - 1.5) + 'Z', skin.base) + stroke('M' + (x - 7.5) + ',' + (y - 0.8) + 'Q' + x + ',' + (y - 3.4) + ' ' + (x + 7.5) + ',' + (y - 0.8), line, 2.4) +
          stroke('M' + (x - 6.5) + ',' + (y - 5.5) + 'Q' + x + ',' + (y - 8) + ' ' + (x + 6.5) + ',' + (y - 5.5), skin.shade, 1.6);
      } else if (kind === 'eyes-lashes') {
        g += white(x, y, 4.8 * wide, 5.8 * wide) + el('ellipse', { cx: x + ox, cy: y + oy, rx: 4.8 * wide, ry: 5.8 * wide, fill: INK }) +
          stroke('M' + (x - side * 5) + ',' + (y - 3.5) + 'Q' + (x + side * 0.5) + ',' + (y - 9.5) + ' ' + (x + side * 5) + ',' + (y - 4) + 'L' + (x + side * 9) + ',' + (y - 7), line, 2.4);
      }
      g += el('circle', { cx: x + ox + 1.6, cy: y + oy - (kind === 'eyes-hooded' ? -0.8 : 2), r: 1.4, fill: '#FFFFFF' });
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
      else if (cfg.brows === 'brows-angled') d = 'M' + (x - side * 9) + ',' + (y - 0.5) + 'L' + (x + side * 3) + ',' + (y - 3) + 'L' + (x + side * 9) + ',' + (y + 1.5);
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
    var lip = cfg.mouth === 'mouth-full' ? mix(skin.base, '#B4483F', 0.45) : null;
    var inner = '#5A2A24', deep = isDeep(skin), line = lineOn(skin);
    if (cfg.facialHair === 'fh-full') line = '#E3A08E'; // lips show through a full beard
    var out = '';
    switch (E.mouth) {
      case 'smile-s': out = stroke('M' + (CX - w * 0.9) + ',' + (y - 1) + 'q' + (w * 0.9) + ',' + 7 + ' ' + (w * 1.8) + ',0', line, 3); break;
      case 'smile': out = stroke('M' + (CX - w) + ',' + (y - 1) + 'q' + w + ',' + 9 + ' ' + (w * 2) + ',0', line, 3.2); break;
      case 'open': out = path('M' + (CX - w) + ',' + (y - 2) + 'h' + (w * 2) + 'q0,13 -' + w + ',13q-' + w + ',0 -' + w + ',-13z', inner) + path('M' + (CX - w + 3) + ',' + (y - 2) + 'h' + (w * 2 - 6) + 'v3h-' + (w * 2 - 6) + 'z', '#FFFFFF'); break;
      case 'o': out = el('ellipse', { cx: CX, cy: y + 2, rx: 5, ry: 6.5, fill: inner }); break;
      case 'flat': out = stroke('M' + (CX - w * 0.6) + ',' + (y + 1) + 'h' + (w * 1.2), line, 3); break;
      case 'side': out = stroke('M' + (CX - w * 0.3) + ',' + (y + 2) + 'q' + (w * 0.6) + ',1 ' + (w * 1.1) + ',-3', line, 3); break;
    }
    if (lip && E.mouth !== 'open' && E.mouth !== 'o') {
      // Two-lobed upper lip and a fuller lower lip, with the smile line between them.
      out = path('M' + (CX - 11) + ',' + (y + 0.5) + 'Q' + (CX - 5) + ',' + (y - 4.5) + ' ' + CX + ',' + (y - 2) + 'Q' + (CX + 5) + ',' + (y - 4.5) + ' ' + (CX + 11) + ',' + (y + 0.5) + 'Q' + CX + ',' + (y + 14) + ' ' + (CX - 11) + ',' + (y + 0.5) + 'Z', lip) +
        stroke('M' + (CX - 9) + ',' + (y + 0.8) + 'q9,' + (E.mouth === 'flat' ? 0 : 4) + ' 18,0', deep ? DEEP_INK : shade(lip, -0.55), 2);
    }
    return el('g', { class: 'mouth' }, out);
  }

  // Outer edge = the face's own jaw line; inner edge runs sideburn -> cheek -> under the nose or under the mouth.
  function beard(F, grow, cheekY, midY, c) {
    var r = CRX + grow;
    return path('M' + f(CX + r) + ',' + CY + jawPath(F, grow) + 'L' + (CX - CRX + 4) + ',' + CY +
      'C' + (CX - CRX + 6) + ',' + (cheekY - 4) + ' ' + (CX - 30) + ',' + midY + ' ' + CX + ',' + midY +
      'C' + (CX + 30) + ',' + midY + ' ' + (CX + CRX - 6) + ',' + (cheekY - 4) + ' ' + (CX + CRX - 4) + ',' + CY + 'Z', c);
  }
  function facialHair(cfg, c, faceId, skin) {
    var F = FACES[faceId] || FACES['face-oval'];
    switch (cfg.facialHair) {
      case 'fh-stubble': return beard(F, 0, 124, 131, mix(skin.base, c, 0.3));
      case 'fh-moustache':
        return path('M' + (CX - 13) + ',' + (MOUTH_Y - 3) + 'q6,-8 13,-5q7,-3 13,5q-6,-2 -13,0q-7,-2 -13,0z', c);
      case 'fh-short':
        return beard(F, 1.8, 138, 151, c) +
          path('M' + (CX - 15) + ',' + (MOUTH_Y - 2) + 'q7,-7 15,-4q8,-3 15,4q-7,-1 -15,0q-8,-1 -15,0z', c);
      case 'fh-full': return beard(F, 5, 126, 130, c);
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
      case 'gl-sport': return path('M' + (CX - 38) + ',' + (EYE_Y - 9) + 'Q' + CX + ',' + (EYE_Y - 15) + ' ' + (CX + 38) + ',' + (EYE_Y - 9) + 'Q' + (CX + 36) + ',' + (EYE_Y + 10) + ' ' + (CX + 14) + ',' + (EYE_Y + 9) + 'Q' + CX + ',' + (EYE_Y + 2) + ' ' + (CX - 14) + ',' + (EYE_Y + 9) + 'Q' + (CX - 36) + ',' + (EYE_Y + 10) + ' ' + (CX - 38) + ',' + (EYE_Y - 9) + 'Z', '#2D5C9E', { stroke: c, 'stroke-width': 2.2 });
    }
    return '';
  }

  function headwear(cfg, hairFill) {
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
return path('M65,86C62,46 90,34 120,34C150,34 178,46 175,86Z', k) + stroke('M120,36V72M96,41Q86,54 85,74M144,41Q154,54 155,74', shade(k, -0.2), 1.8) + path('M64,82Q120,66 176,82Q188,95 172,96Q120,82 68,96Q52,95 64,82Z', shade(k, -0.25)) + el('circle', { cx: 120, cy: 35, r: 3.2, fill: shade(k, -0.3) });
      }
      case 'hw-headband': {
        var b = colorOf(CLOTH_COLOR, cfg.headwearColor, '#E8A33D');
// Hair fills the space above the band, whatever the style's own hairline.
        return (hairFill ? path(cap(76), hairFill) : '') + path(hairFill ? 'M68,82Q120,58 172,82L174,96Q120,72 66,96Z' : 'M73,81Q120,60 167,81L170,95Q120,73 70,95Z', b);
      }
      case 'hw-turban': {
        var t = colorOf(CLOTH_COLOR, cfg.headwearColor, '#2D5C9E');
        return path('M64,104C52,56 80,26 120,20C160,26 188,56 176,104L170,104C166,86 150,76 120,74C90,76 74,86 70,104Z', t) +
          path('M120,74C110,56 112,36 120,20C128,36 130,56 120,74Z', shade(t, -0.18)) +
          stroke('M70,84Q92,52 120,46M170,84Q148,52 120,46M74,68Q96,40 120,34M166,68Q144,40 120,34', shade(t, -0.28), 2.2, { opacity: 0.7 });
      }
    }
    return '';
  }
  // Hijab is drawn in two parts: a back drape (behind face, over shoulders) and a front frame.
  function hijab(cfg) {
    var c = colorOf(CLOTH_COLOR, cfg.headwearColor, '#5B4FA8');
    var dk = shade(c, -0.2);
    var back = path('M56,110C50,48 86,34 120,34C154,34 190,48 184,110C188,146 196,172 222,192Q238,210 238,252L2,252Q2,210 18,192C44,172 52,146 56,110Z', c);
    var front = path('M58,110C54,54 88,36 120,36C152,36 186,54 182,110C184,150 168,184 120,190C72,184 56,150 58,110ZM120,54C94,54 75,72 75,106C75,140 92,164 120,167C148,164 165,140 165,106C165,72 146,54 120,54Z', c, { 'fill-rule': 'evenodd' }) +
      stroke('M68,146C82,180 112,192 158,180M64,126C58,168 82,206 134,212M178,130C182,164 170,186 150,202', dk, 2.4);
    return { back: back, front: front };
  }

  function headphones(cfg) {
    return stroke('M63,112C58,56 88,38 120,38C152,38 182,56 177,112', INK, 7) +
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
    var gold = '#E8A33D';
    if (cfg.earItem === 'ear-studs') out = el('circle', { cx: CX - 55, cy: 121, r: 2.8, fill: gold }) + el('circle', { cx: CX + 55, cy: 121, r: 2.8, fill: gold });
    if (cfg.earItem === 'ear-hoops') out = el('circle', { cx: CX - 55, cy: 128, r: 6, fill: 'none', stroke: gold, 'stroke-width': 2.4 }) + el('circle', { cx: CX + 55, cy: 128, r: 6, fill: 'none', stroke: gold, 'stroke-width': 2.4 });
    // Behind-the-ear case hugging the outer ear, a clear tube, and the ear mould.
    if (cfg.earItem === 'ear-hearingaid') out = stroke('M174,101C182,99 187,108 183,120', '#FFFFFF', 7.5) + stroke('M174,101C182,99 187,108 183,120', '#4E5A63', 5) + stroke('M174,101Q171,107 174,113', '#FFFFFF', 1.8) + el('circle', { cx: 174.5, cy: 114, r: 2.6, fill: '#4E5A63' });
    return out;
  }

  function outfit(cfg, skin) {
    var c = colorOf(CLOTH_COLOR, cfg.outfitColor, '#1E6B73');
    var a = colorOf(CLOTH_COLOR, cfg.outfitAccent, '#F4F2EC');
    var dk = shade(c, -0.22);
    var torso = 'M36,252V244C36,206 64,188 100,184Q120,196 140,184C176,188 204,206 204,244V252Z';
    switch (cfg.outfit) {
      case 'top-tee': return path(torso, c) + stroke('M100,185Q120,198 140,185', dk, 3);
      case 'top-vneck': return path('M36,252V244C36,206 64,188 98,184L120,210L142,184C176,188 204,206 204,244V252Z', c) + stroke('M86,187Q64,206 62,252M154,187Q176,206 178,252', a, 4) + stroke('M98,184L120,210L142,184', a, 3.5);
      case 'top-hoodie': return path(torso, c) +
        // Lowered hood: two thick folds that wrap the neck and cross at the front.
        path('M102,166C84,168 70,182 66,198C84,202 104,208 120,220C136,208 156,202 174,198C170,182 156,168 138,166C140,182 134,196 120,204C106,196 100,182 102,166Z', shade(c, -0.12)) +
        stroke('M66,198C84,202 104,208 120,220C136,208 156,202 174,198M102,168C100,184 106,196 120,204C134,196 140,184 138,168', shade(c, -0.36), 2) +
        stroke('M112,214v18M128,214v18', a, 2.4) + el('circle', { cx: 112, cy: 233, r: 2.4, fill: a }) + el('circle', { cx: 128, cy: 233, r: 2.4, fill: a });
      case 'top-zip': return path(torso, c) + path('M96,182L120,196L144,182L146,192L120,206L94,192Z', a) + stroke('M120,206V252', a, 2.6) + stroke('M60,204Q56,226 58,252M180,204Q184,226 182,252', a, 4);
      case 'top-knit': {
        var band = '';
        for (var i = 0; i < 12; i++) band += path('M' + (48 + i * 12) + ',224l6,-8l6,8z', a);
        // The band's ends follow the shoulder line, so it never leaves the body.
        return path(torso, c) + path('M43.6,214H196.4Q200.6,221 202,228H38Q39.4,221 43.6,214Z', dk) + band + stroke('M99,185Q120,199 141,185', a, 5);
      }
      case 'top-tank': return path(torso, skin.base) +
        path('M70,252C76,230 78,212 77,189L92,185.5C94,206 106,218 120,218C134,218 146,206 148,185.5L163,189C162,212 164,230 170,252Z', c);
    }
    return path(torso, c);
  }
  function hood(cfg) {
    if (cfg.outfit !== 'top-hoodie') return '';
    // Only the shadowed lining shows behind the neck; the folds are part of the hoodie itself.
    return path('M84,196C82,172 94,162 120,162C146,162 158,172 156,196Z', shade(colorOf(CLOTH_COLOR, cfg.outfitColor, '#1E6B73'), -0.42));
  }

  // Deep tones: ink features drop below 2:1, so lines switch to a lighter lip tone.
  var DEEP_INK = '#120B08';
  function isDeep(skin) { return contrast(skin.base, INK) < 2.6; }
  function lineOn(skin) { return isDeep(skin) ? mix(skin.base, '#F0A898', 0.62) : INK; }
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
    var hr = hair(cfg.hair, hc, skin.base, !!R.clips.hairFront);
    var hj = cfg.headwear === 'hw-hijab' ? hijab(cfg) : null;
    var id = 'av' + (++uid);
    var size = opts.size || 240;
    var sleeve = colorOf(CLOTH_COLOR, cfg.outfitColor, '#1E6B73');

    var L = []; // back to front; class names are the Rive layer names
    L.push(['bg', el('circle', { cx: 120, cy: 120, r: 120, fill: bg })]);
    if (!H.hairBack) L.push(['hairBack', R.clips.hairFront ? el('g', { 'clip-path': 'url(#' + id + 'hat)' }, hr.back) : hr.back]);
    if (!H.hood) L.push(['hood', hood(cfg)]);
    if (hj) L.push(['coveringBack', hj.back]);
    if (!hj) L.push(['neck', path('M103,146H137V176Q138,184 146,188L120,214L94,188Q102,184 103,176Z', skin.shade)]);
    if (!hj) L.push(['outfit', outfit(cfg, skin)]);
    else L.push(['outfit', '']);
    if (!H.ears) L.push(['ears', ears(cfg, skin)]);
    // Rim (CD-007): every skin tone gets a 2 px rim in its own darker shade, so the face edge
    // stays visible on light backgrounds for ALL tones (QA run 2026-12-19 found skin-01/02 at ~1.0:1).
    L.push(['face', path(facePath(cfg.face), skin.base, opts.rim === false ? {} : { stroke: rimOf(skin), 'stroke-width': 2.2, 'paint-order': 'stroke' })]);
    if (!H.earItem && !H.ears) L.push(['earItem', earItems(cfg)]);
    if (opts.style !== 'minimal') L.push(['details', details(cfg, skin)]);
    L.push(['facialHair', facialHair(cfg, hc, cfg.face, skin)]);
    if (opts.style !== 'minimal') L.push(['nose', nose(cfg, isDeep(skin) ? mix(skin.base, '#F0A898', 0.26) : skin.shade)]);
    L.push(['mouth', mouth(cfg, E, skin)]);
    L.push(['eyes', eyes(cfg, E, ec, skin)]);
    L.push(['brows', brows(cfg, E, shade(hc, cfg.hairColor === 'hc-platinum' || cfg.hairColor === 'hc-white' ? -0.35 : -0.1))]);
    L.push(['glasses', glasses(cfg)]);
    if (!H.hairFront) {
      var front = hr.front;
      if (R.clips.hairFront) front = el('g', { 'clip-path': 'url(#' + id + 'hat)' }, front);
      L.push(['hairFront', front]);
    }
    if (hj) L.push(['coveringFront', hj.front]);
    L.push(['headwear', headwear(cfg, cfg.hair === 'hair-none' ? null : cfg.hair === 'hair-buzz' ? mix(hc, skin.base, 0.28) : hc)]);
    if (cfg.audio === 'audio-headphones' && R.valid) L.push(['audio', headphones(cfg)]);
    if (opts.gesture === 'wave') L.push(['hands', hand(skin, sleeve, 196, 150, -18, 'open')]);
    if (opts.gesture === 'thumb') L.push(['hands', hand(skin, sleeve, 186, 178, -8, 'thumb')]);
    if (opts.gesture === 'cheer') L.push(['hands', hand(skin, sleeve, 44, 140, 20, 'open') + hand(skin, sleeve, 196, 140, -20, 'open')]);

    var defs = '<defs>' +
      el('clipPath', { id: id + 'clip' }, el('circle', { cx: 120, cy: 120, r: 120 })) +
      el('clipPath', { id: id + 'hat' }, el('rect', { x: 0, y: cfg.headwear === 'hw-cap' ? 86 : 88, width: 240, height: 160 })) +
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
