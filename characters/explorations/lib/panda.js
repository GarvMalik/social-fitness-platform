/*
 * Panda mascot: concept generator (exploration only, v0.1, 2026-12-19).
 *
 * One parameterised drawing, three art directions, shared expression set,
 * so the directions can be compared like for like. Classic script: works
 * from file://, in the browser (window.Panda) and in Node (module.exports).
 *
 * This is NOT production art. The approved direction will be redrawn as
 * clean vector source and rigged in Rive (see docs/characters/RIVE_IMPLEMENTATION_GUIDE.md).
 * Colours come from docs/design/DESIGN_TOKENS.json; no new tokens are introduced.
 */
(function (root) {
  'use strict';

  // Tokens (DESIGN_TOKENS.json v1.0.0). Panda black = color.light.text.
  var T = {
    ink: '#14202B', paper: '#F6F4EF', white: '#FFFFFF', surfaceMuted: '#EDEAE3',
    lake: '#1E6B73', cloudberry: '#E8A33D',
    member: ['#1E6B73', '#B5562E', '#5B4FA8', '#2E7543', '#A33E6B', '#2D5C9E', '#8A6A12', '#4E5A63'],
  };

  var DIRECTIONS = {
    pebble: {
      id: 'pebble', name: 'A. Pebble', ink: T.ink, fur: T.white,
      summary: 'Geometric, flat, no outline. Rounded-square head, upright pebble eye patches.',
    },
    line: {
      id: 'line', name: 'B. Line', ink: T.ink, fur: T.white,
      summary: 'Monoline drawing that matches the outline icon family. Editorial and quiet.',
    },
    felt: {
      id: 'felt', name: 'C. Felt', ink: '#221E1B', fur: '#FBF8F2',
      summary: 'Hand-cut shapes with a textile feel and a woven scarf. Warmest, most crafted.',
    },
  };

  var EXPRESSIONS = ['neutral', 'happy', 'excited', 'thoughtful', 'supportive', 'surprised', 'resting'];

  // Expression = eyes + mouth + arms + head tilt. Shared by every direction.
  var EXPR = {
    neutral:    { eyes: 'open',   look: [0, 0],    mouth: 'smile',  arms: 'down',  tilt: 0 },
    happy:      { eyes: 'happy',  look: [0, 0],    mouth: 'open',   arms: 'wave',  tilt: -4 },
    excited:    { eyes: 'happy',  look: [0, 0],    mouth: 'big',    arms: 'up',    tilt: 0 },
    thoughtful: { eyes: 'open',   look: [2.5, -3], mouth: 'flat',   arms: 'chin',  tilt: 6 },
    supportive: { eyes: 'soft',   look: [0, 0],    mouth: 'smile',  arms: 'hug',   tilt: -6 },
    surprised:  { eyes: 'wide',   look: [0, 0],    mouth: 'o',      arms: 'down',  tilt: 0 },
    resting:    { eyes: 'closed', look: [0, 0],    mouth: 'smile',  arms: 'down',  tilt: 8 },
  };

  // --- small helpers -------------------------------------------------------
  function f(n) { return Math.round(n * 100) / 100; }
  function attrs(o) {
    var s = '';
    for (var k in o) if (o[k] !== undefined && o[k] !== null) s += ' ' + k + '="' + o[k] + '"';
    return s;
  }
  function el(tag, o, inner) { return '<' + tag + attrs(o) + (inner === undefined ? '/>' : '>' + inner + '</' + tag + '>'); }

  // Deterministic jitter for the felt direction (hand-cut edges).
  function rng(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function blob(cx, cy, rx, ry, seed, amp, sq) {
    var r = rng(seed), n = 14, pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      // squareness: superellipse-ish exponent
      var c = Math.cos(a), s = Math.sin(a), e = sq || 2;
      var px = Math.sign(c) * Math.pow(Math.abs(c), 2 / e), py = Math.sign(s) * Math.pow(Math.abs(s), 2 / e);
      var j = 1 + (r() - 0.5) * amp;
      pts.push([cx + px * rx * j, cy + py * ry * j]);
    }
    // Catmull-Rom to cubic Bezier, closed
    var d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
    for (var k = 0; k < n; k++) {
      var p0 = pts[(k - 1 + n) % n], p1 = pts[k], p2 = pts[(k + 1) % n], p3 = pts[(k + 2) % n];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ',' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ',' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ',' + f(p2[1]);
    }
    return d + 'Z';
  }

  // --- parts ----------------------------------------------------------------
  function eye(dir, cx, cy, kind, look, D) {
    var w = D.fur, ink = D.ink, out = '';
    var sw = dir === 'line' ? 3 : 3.4;
    if (kind === 'open' || kind === 'wide' || kind === 'soft') {
      var r = kind === 'wide' ? 9 : 7.2;
      out += el('circle', { cx: cx, cy: cy, r: r, fill: w });
      var pr = kind === 'wide' ? 3.6 : 4.6;
      var py = kind === 'soft' ? cy + 1.2 : cy;
      out += el('circle', { cx: f(cx + look[0]), cy: f(py + look[1]), r: pr, fill: ink });
      out += el('circle', { cx: f(cx + look[0] + 1.6), cy: f(py + look[1] - 1.8), r: 1.5, fill: w });
      if (kind === 'soft') out += el('path', { d: 'M' + (cx - 8) + ',' + (cy - 6) + 'q8,4 16,0', stroke: ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
    } else if (kind === 'happy') {
      out += el('path', { d: 'M' + (cx - 7) + ',' + (cy + 3) + 'q7,-10 14,0', stroke: w, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round' });
    } else if (kind === 'closed') {
      out += el('path', { d: 'M' + (cx - 7) + ',' + (cy) + 'q7,6 14,0', stroke: w, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round' });
    }
    return out;
  }

  function mouth(dir, kind, D) {
    var ink = D.ink, x = 120, y = 141, sw = dir === 'line' ? 3 : 3.2;
    var stroke = { stroke: ink, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    switch (kind) {
      case 'smile': return el('path', Object.assign({ d: 'M' + (x - 9) + ',' + y + 'q4.5,5 9,0q4.5,5 9,0' }, stroke));
      case 'flat': return el('path', Object.assign({ d: 'M' + (x - 5) + ',' + (y + 2) + 'h9' }, stroke));
      case 'open': return el('path', { d: 'M' + (x - 9) + ',' + y + 'h18q0,11 -9,11q-9,0 -9,-11z', fill: ink }) +
        el('path', { d: 'M' + (x - 5) + ',' + (y + 8.5) + 'q5,-4 10,0q-5,3 -10,0z', fill: T.cloudberry });
      case 'big': return el('path', { d: 'M' + (x - 12) + ',' + (y - 1) + 'h24q0,16 -12,16q-12,0 -12,-16z', fill: ink }) +
        el('path', { d: 'M' + (x - 7) + ',' + (y + 11) + 'q7,-5 14,0q-7,4 -14,0z', fill: T.cloudberry });
      case 'o': return el('ellipse', { cx: x, cy: y + 4, rx: 5, ry: 6.5, fill: ink });
    }
    return '';
  }

  function nose(dir, D) {
    return el('path', { d: 'M111,127.5q9,-4 18,0q-2,7 -9,8q-7,-1 -9,-8z', fill: D.ink });
  }

  // Arms are drawn as ink capsules. Pose = [shoulderX, shoulderY, angleDeg, length] per side.
  var POSES = {
    down: [[66, 186, 14, 50], [174, 186, -14, 50]],
    wave: [[66, 186, 14, 50], [176, 182, -148, 52]],
    up:   [[64, 182, 148, 54], [176, 182, -148, 54]],
    chin: [[66, 186, 14, 50], [172, 188, 132, 50]],
    hug:  [[70, 188, -48, 50], [170, 188, 48, 50]],
  };
  function arm(dir, s, D, seed) {
    var x = s[0], y = s[1], a = s[2], len = s[3], w = 26;
    var body;
    if (dir === 'felt') body = el('path', { d: blob(0, len / 2, w / 2, len / 2 + 2, seed, 0.12, 2.6), fill: D.ink });
    else body = el('rect', { x: -w / 2, y: -4, width: w, height: len + 4, rx: w / 2, fill: D.ink });
    return el('g', { transform: 'translate(' + x + ',' + y + ') rotate(' + a + ')' }, body);
  }

  function scarf(D, seed) {
    // Woven band in member colours: the panda wears the group's threads.
    var cols = T.member.slice(0, 5), out = '', x0 = 66, w = 108, h = 16, y = 160;
    var clip = 'scarfclip' + seed;
    out += '<defs>' + el('clipPath', { id: clip }, el('path', { d: blob(120, y + h / 2, w / 2, h / 2 + 1, seed + 3, 0.05, 3.2) })) + '</defs>';
    var g = '';
    for (var i = 0; i < 18; i++) g += el('rect', { x: x0 + i * 6, y: y - 2, width: 6, height: h + 4, fill: cols[i % cols.length] });
    for (var j = 0; j < 3; j++) g += el('rect', { x: x0, y: y + 2 + j * 5, width: w, height: 1.2, fill: '#FFFFFF', opacity: 0.35 });
    out += el('g', { 'clip-path': 'url(#' + clip + ')' }, g);
    // tail
    out += el('path', { d: 'M150,170l8,30l12,-4l-6,-27z', fill: cols[2] });
    out += el('path', { d: 'M156,196l2,8M161,194l2,8M166,193l2,8', stroke: cols[2], 'stroke-width': 2, 'stroke-linecap': 'round' });
    return out;
  }

  // --- the character ------------------------------------------------------
  function svg(direction, expression, opts) {
    opts = opts || {};
    var D = DIRECTIONS[direction] || DIRECTIONS.pebble;
    var E = EXPR[expression] || EXPR.neutral;
    var dir = D.id, ink = D.ink, fur = D.fur;
    var size = opts.size || 240;
    var lineW = 3.5;
    var outline = dir === 'line' ? { stroke: ink, 'stroke-width': lineW, 'stroke-linejoin': 'round' } : {};
    var parts = '';

    if (opts.stage !== false) parts += el('circle', { cx: 120, cy: 120, r: 120, fill: opts.stage || T.surfaceMuted });

    // body
    // Real panda marking: an ink band over the shoulders into the arms, white chest.
    var bodyShape;
    if (dir === 'felt') bodyShape = el('path', { d: blob(120, 222, 70, 58, 11, 0.06, 2.2), fill: ink }) +
      el('path', { d: blob(120, 240, 40, 46, 12, 0.08, 2.2), fill: fur });
    else if (dir === 'line') bodyShape = el('path', Object.assign({ d: 'M54,242C54,196 84,166 120,166S186,196 186,242Z', fill: ink }, outline)) +
      el('path', Object.assign({ d: 'M82,242C82,206 98,184 120,184S158,206 158,242Z', fill: fur }, outline));
    else bodyShape = el('path', { d: 'M52,242C52,194 82,164 120,164S188,194 188,242Z', fill: ink }) +
      el('rect', { x: 80, y: 184, width: 80, height: 90, rx: 40, fill: fur });

    var poses = POSES[E.arms];
    var armsBehind = E.arms === 'up' || E.arms === 'wave';
    var armSvg = arm(dir, poses[0], D, 21) + arm(dir, poses[1], D, 22);

    // head group (tilt)
    var head = '';
    // ears
    if (dir === 'felt') head += el('path', { d: blob(66, 56, 25, 24, 31, 0.1) , fill: ink }) + el('path', { d: blob(174, 56, 25, 24, 32, 0.1), fill: ink });
    else head += el('circle', { cx: 68, cy: 56, r: 24, fill: ink }) + el('circle', { cx: 172, cy: 56, r: 24, fill: ink });
    // skull
    if (dir === 'pebble') head += el('rect', { x: 44, y: 42, width: 152, height: 130, rx: 62, fill: fur });
    else if (dir === 'line') head += el('ellipse', Object.assign({ cx: 120, cy: 106, rx: 76, ry: 64, fill: fur }, outline));
    else head += el('path', { d: blob(120, 106, 77, 65, 41, 0.07, 2.4), fill: fur });
    // eye patches
    var pL = [88, 104], pR = [152, 104];
    if (dir === 'pebble') {
      head += el('rect', { x: pL[0] - 19, y: pL[1] - 23, width: 38, height: 46, rx: 18, fill: ink, transform: 'rotate(-12 ' + pL + ')' });
      head += el('rect', { x: pR[0] - 19, y: pR[1] - 23, width: 38, height: 46, rx: 18, fill: ink, transform: 'rotate(12 ' + pR + ')' });
    } else if (dir === 'line') {
      head += el('ellipse', { cx: pL[0], cy: pL[1], rx: 17, ry: 22, fill: ink, transform: 'rotate(-28 ' + pL + ')' });
      head += el('ellipse', { cx: pR[0], cy: pR[1], rx: 17, ry: 22, fill: ink, transform: 'rotate(28 ' + pR + ')' });
    } else {
      head += el('path', { d: blob(pL[0], pL[1], 19, 23, 51, 0.12), fill: ink, transform: 'rotate(-20 ' + pL + ')' });
      head += el('path', { d: blob(pR[0], pR[1], 19, 23, 52, 0.12), fill: ink, transform: 'rotate(20 ' + pR + ')' });
    }
    head += eye(dir, pL[0] + 2, pL[1] - 3, E.eyes, E.look, D) + eye(dir, pR[0] - 2, pR[1] - 3, E.eyes, E.look, D);
    head += nose(dir, D) + mouth(dir, E.mouth, D);
    if (dir === 'felt') {
      head += el('ellipse', { cx: 76, cy: 134, rx: 9, ry: 5, fill: T.cloudberry, opacity: 0.35 });
      head += el('ellipse', { cx: 164, cy: 134, rx: 9, ry: 5, fill: T.cloudberry, opacity: 0.35 });
    }

    var body = bodyShape;
    if (dir === 'felt') body += scarf(D, 7);
    if (dir === 'pebble' && opts.band !== false) {
      // Signature detail: a woven wristband in member colours (only on the wave arm).
    }

    var bodyG = armsBehind ? armSvg + body : body + armSvg;
    var g = el('g', { transform: 'rotate(' + E.tilt + ' 120 170)' }, head);
    var content = bodyG + g;
    if (E.arms === 'chin' || E.arms === 'hug') content = body + g + armSvg;

    var label = opts.title || ('Panda, ' + D.name.replace(/^[A-Z]\.\s*/, '') + ' direction, ' + expression);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="' + size + '" height="' + size + '" role="img" aria-label="' + label + '">' +
      '<title>' + label + '</title>' +
      (opts.stage !== false ? '<defs>' + el('clipPath', { id: 'st' + dir + expression + size }, el('circle', { cx: 120, cy: 120, r: 120 })) + '</defs><g clip-path="url(#st' + dir + expression + size + ')">' + parts + content + '</g>' : content) +
      '</svg>';
  }

  var api = { svg: svg, DIRECTIONS: DIRECTIONS, EXPRESSIONS: EXPRESSIONS, TOKENS: T };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Panda = api;
})(typeof window !== 'undefined' ? window : this);
