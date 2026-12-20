/* ===============================================================
   JIYAD . hero - the brass horse descends and lands
   ---------------------------------------------------------------
   A public-domain horse silhouette (assets/js/horse-path.js, CC0)
   cast in brass. On arrival it falls out of the upper air in slow
   motion, reaches for the ground, touches down, and the surface
   takes the weight before the metal settles.

   No three.js, no WebGL, no shaders, no network request: one
   silhouette path, a few gradients, and one timeline written in
   CSS custom properties.

   The two details that make a flat silhouette read as cast metal:
   . the rim light is the same path shifted a hair and stroked,
     then clipped back to itself, so only the sliver on the lit
     edge survives and it follows the true contour by itself;
   . the engraving is a ruled band clipped to the body and faded
     out by a mask, so it lives inside the form instead of
     tiling across it.
   =============================================================== */
(function () {
  'use strict';

  var mount = document.querySelector('[data-hero-canvas]');
  if (!mount) return;

  var art = window.JIYAD_HORSE;
  if (!art || !art.d) { mount.classList.add('hero--fallback'); return; }

  var NS = 'http://www.w3.org/2000/svg';
  var PATH = art.d;

  /* the source silhouette faces left (muzzle at x≈0), flipped once
     here so the horse walks away from the headline, out into the
     open air */
  var FLIP = 'translate(679.742 0) scale(-1 1)';

  var VB_W = 680, VB_H = 470;
  var GROUND = 452;          /* hoof contact line, source coords */

  /* Where the planted hind hooves are, measured off the silhouette
     (the hind pair lands at x 551-593; the fore pair hovers 3 units
     clear of the line, which is the walking pose). This is the point
     the animal rears about: it is the only part that never leaves
     the ground, so everything above swings up from there.
     The flip mirrors x, so the same hoof sits at 680 - 572 = 108 once
     the horse is the right way round; that number is what the CSS
     transform-origin uses. */
  var HIND_X = 572;
  function FLIP_X(x) { return 680 - x; }

  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
      }
    }
    return n;
  }

  function add(parent, name, attrs) {
    var n = el(name, attrs);
    parent.appendChild(n);
    return n;
  }

  /* ---------- shell ---------- */

  var svg = el('svg', {
    viewBox: '0 0 ' + VB_W + ' ' + VB_H,
    preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': 'true',
    focusable: 'false',
    'class': 'hm-svg'
  });

  var defs = add(svg, 'defs');

  function gradient(id, coords, stops) {
    var g = add(defs, 'linearGradient', {
      id: id,
      gradientUnits: coords.units || 'userSpaceOnUse',
      x1: coords.x1, y1: coords.y1, x2: coords.x2, y2: coords.y2
    });
    stops.forEach(function (s) {
      add(g, 'stop', {
        offset: s[0],
        'stop-color': s[1],
        'stop-opacity': s.length > 2 ? s[2] : null
      });
    });
    return g;
  }

  /* cast brass, keyed from the upper left to the lower right, the
     same direction the page's own light falls */
  gradient('hj-brass', { x1: 60, y1: 20, x2: 610, y2: 470 }, [
    ['0.00', '#3E2A16'],
    ['0.11', '#63482A'],
    ['0.26', '#8A6840'],
    ['0.38', '#B08C5C'],
    ['0.45', '#C9A874'],
    ['0.52', '#A9865A'],
    ['0.66', '#7E6039'],
    ['0.82', '#9C7A4C'],
    ['0.92', '#6B4F30'],
    ['1.00', '#3D2917']
  ]);

  /* the travelling sheen, a narrow band that crosses the body once
     the horse has settled */
  gradient('hj-sheen', { x1: 0, y1: 0, x2: 1, y2: 0, units: 'objectBoundingBox' }, [
    ['0.00', '#FFF8E9', '0'],
    ['0.34', '#FFFDF5', '0'],
    ['0.50', '#FFFFFF', '0.7'],
    ['0.66', '#FFF6E2', '0'],
    ['1.00', '#FFF8E9', '0']
  ]);

  /* engraving fades toward the rim: this mask is the difference
     between chased metal and a stripe pattern */
  var etchFade = add(defs, 'radialGradient', {
    id: 'hj-etchfade',
    gradientUnits: 'userSpaceOnUse',
    cx: 330, cy: 200, r: 300
  });
  [['0.00', '1'], ['0.45', '0.85'], ['0.74', '0.45'], ['0.93', '0.06'], ['1.00', '0']]
    .forEach(function (s) {
      add(etchFade, 'stop', { offset: s[0], 'stop-color': '#fff', 'stop-opacity': s[1] });
    });

  var etchMask = add(defs, 'mask', {
    id: 'hj-etchmask',
    maskUnits: 'userSpaceOnUse',
    x: 0, y: 0, width: VB_W, height: VB_H
  });
  add(etchMask, 'rect', {
    x: 0, y: 0, width: VB_W, height: VB_H, fill: 'url(#hj-etchfade)'
  });

  /* one clip for the whole animal, shared by engraving and sheen */
  var clip = add(defs, 'clipPath', {
    id: 'hj-clip',
    clipPathUnits: 'userSpaceOnUse'
  });
  add(clip, 'path', { d: PATH });

  var soft = add(defs, 'filter', {
    id: 'hj-soft',
    x: '-25%', y: '-25%', width: '150%', height: '150%'
  });
  add(soft, 'feGaussianBlur', { stdDeviation: '5' });

  var haze = add(defs, 'filter', {
    id: 'hj-haze',
    x: '-40%', y: '-40%', width: '180%', height: '180%'
  });
  add(haze, 'feGaussianBlur', { stdDeviation: '9' });

  /* ---------- ground plane ---------- */

  var ground = add(svg, 'g', { 'class': 'hj-ground' });
  add(ground, 'line', {
    x1: 96, y1: GROUND, x2: 664, y2: GROUND,
    stroke: '#8E7042', 'stroke-width': 1, 'stroke-opacity': '.34',
    'class': 'hj-ground-line'
  });
  add(ground, 'ellipse', {
    cx: 360, cy: GROUND + 3, rx: 210, ry: 9,
    fill: '#7E6039', opacity: '.1', filter: 'url(#hj-haze)',
    'class': 'hj-ground-glow'
  });

  /* ---------- the animal ---------- */

  var scene = add(svg, 'g', { 'class': 'hj-scene' });

  /* ------------------------------ how the scene is nested ---------
     scene  .hj-scene  fades in once the page is ready
       face .hj-face   the left-to-right mirror, applied once, so every
                       number below is in the source's own coordinates:
                       muzzle at low x, hooves on the ground at y≈452
         cast .hj-cast  the contact shadow, flat on the ground
         mark .hj-mark  the artwork itself, exactly as drawn

     The horse is still. There is no rear, no rotation, no camera move
     and no rig: the silhouette sits on the ground line and stays
     there. The only things that happen to it are light — it fades up
     out of the paper, the engraving and the rim resolve, and one
     sheen crosses the brass once — so it reads as an object placed on
     a surface rather than an illustration that is animating. */
  var face = add(scene, 'g', { 'class': 'hj-face', transform: FLIP });
  var cam = add(face, 'g', { 'class': 'hj-cam' });

  /* the shadow under the body, where the hooves meet the line */
  add(cam, 'ellipse', {
    cx: 360, cy: GROUND + 1, rx: 238, ry: 10,
    fill: '#3A2617', opacity: '0', filter: 'url(#hj-haze)',
    'class': 'hj-cast'
  });

  var mark = add(cam, 'g', { 'class': 'hj-mark' });

  add(mark, 'path', {
    d: PATH, fill: 'url(#hj-brass)', 'class': 'hj-body'
  });

  var etch = add(mark, 'g', {
    'clip-path': 'url(#hj-clip)',
    mask: 'url(#hj-etchmask)',
    'class': 'hj-etch'
  });
  for (var ei = 0; ei < 74; ei++) {
    var ex = -10 + (ei / 73) * 700;
    add(etch, 'line', {
      x1: ex.toFixed(1), y1: -10,
      x2: (ex + 26).toFixed(1), y2: 470,
      stroke: '#3D2A18', 'stroke-opacity': '.13', 'stroke-width': '0.5'
    });
  }

  /* the lit edge: the same shape shifted a hair and stroked, then
     clipped back to itself, so only the sliver on the lit side
     survives and it follows the true contour without being drawn */
  var rimClip = add(defs, 'clipPath', {
    id: 'hj-rimclip',
    clipPathUnits: 'userSpaceOnUse'
  });
  add(rimClip, 'path', { d: PATH });

  gradient('hj-rimgrad', { x1: 80, y1: 0, x2: 640, y2: 460 }, [
    ['0.00', '#FFFDF4', '1'],
    ['0.28', '#FFF6E0', '.85'],
    ['0.58', '#F3E2C0', '.5'],
    ['0.82', '#D8C39A', '.5'],
    ['1.00', '#B99E72', '.35']
  ]);

  var rim = add(mark, 'g', {
    'clip-path': 'url(#hj-rimclip)', 'class': 'hj-rim'
  });
  add(rim, 'path', {
    d: PATH, fill: 'none',
    stroke: 'url(#hj-rimgrad)', 'stroke-width': 4,
    'stroke-opacity': '.72', transform: 'translate(-1.4 -1.9)'
  });

  add(mark, 'rect', {
    x: -60, y: -10, width: 90, height: 480,
    fill: 'url(#hj-sheen)', 'clip-path': 'url(#hj-clip)',
    'class': 'hj-sheen'
  });

  mount.appendChild(svg);

  /* ---------- motion ----------
     There is no gesture to start. `hj-run` only releases the entrance
     beats in CSS — the fade up, the ground, the engraving, the sheen —
     so the artwork is complete and legible before any of them play,
     and it never changes position afterwards. */
  var hero = document.querySelector('[data-hero]');
  var rec = 0, recTarget = 0, raf = false, last = 0;

  /* one thing still responds to the page: as the hero leaves, the
     brass settles back into paper. Opacity only — nothing moves. */
  function onScroll() {
    recTarget = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    if (!raf) { raf = true; last = 0; requestAnimationFrame(tick); }
  }

  function tick(t) {
    var dt = last ? Math.min(64, t - last) : 16;
    last = t;
    rec += (recTarget - rec) * Math.min(1, dt / 160);
    (mount || svg).style.setProperty('--rec', rec.toFixed(4));
    if (Math.abs(recTarget - rec) > 0.0008) requestAnimationFrame(tick);
    else raf = false;
  }

  if (reduce) {
    svg.classList.add('hj-still');
  } else {
    window.addEventListener('scroll', onScroll, { passive: true });

    /* the entrance waits for the loader to lift, otherwise the best
       second of the page plays behind it */
    function start() {
      if (svg.classList.contains('hj-run')) return;
      svg.classList.add('hj-run');
    }
    if (document.body.classList.contains('is-ready')) {
      requestAnimationFrame(function () { requestAnimationFrame(start); });
    } else {
      var mo = new MutationObserver(function () {
        if (document.body.classList.contains('is-ready')) {
          mo.disconnect();
          start();
        }
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      /* this file loads before main.js, which owns `is-ready`. If
         main.js throws before it sets the class, the scene would stay
         at opacity 0 forever — so it must not depend on that promise
         alone. */
      setTimeout(function () { mo.disconnect(); start(); }, 3000);
    }
  }
})();
