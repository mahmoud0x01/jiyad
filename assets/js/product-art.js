/* ═══════════════════════════════════════════════════════════════
   JIYAD · product still-lifes
   ───────────────────────────────────────────────────────────────
   Eight editorial illustrations drawn as SVG — suede, bridle
   leather and brushed brass on a pale studio ground.

   This replaces the former WebGL scenes (three.js + PMREM + nine
   live renderers) with a few kilobytes of vector work. Every piece
   is legible the instant it paints, scales without cost, and keeps
   the brand palette exactly.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var BRASS = '#A6895B';
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  /* per-product leather tones, straight from the board */
  var TONES = {
    cap:     { main: '#7C5C3C', deep: '#4E3623', hi: '#B7935F', seam: '#3A2617' },
    helmet:  { main: '#3D2B20', deep: '#241710', hi: '#6B4C33', seam: '#1B120C' },
    gloves:  { main: '#4C3425', deep: '#2C1D14', hi: '#7A5A3E', seam: '#231710' },
    tote:    { main: '#5A3E2E', deep: '#3A2719', hi: '#8E6C4C', seam: '#2B1B15' },
    scarf:   { main: '#C6B296', deep: '#8A7355', hi: '#E8DBC4', seam: '#6F5A40' },
    boots:   { main: '#4A3021', deep: '#2A1A10', hi: '#7A5738', seam: '#20140C' },
    jacket:  { main: '#33231A', deep: '#1D130D', hi: '#5C4231', seam: '#160E09' },
    tag:     { main: '#6B4C33', deep: '#452F1F', hi: '#9C7A56', seam: '#33210F' }
  };

  /* ── shared defs ─────────────────────────────────────────────── */
  function defs(id, t) {
    return '' +
      '<defs>' +
        '<linearGradient id="' + id + 'leather" x1="0" y1="0" x2="0.35" y2="1">' +
          '<stop offset="0" stop-color="' + t.hi + '"/>' +
          '<stop offset=".45" stop-color="' + t.main + '"/>' +
          '<stop offset="1" stop-color="' + t.deep + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + 'leatherX" x1="0" y1="0" x2="1" y2="0.2">' +
          '<stop offset="0" stop-color="' + t.deep + '"/>' +
          '<stop offset=".38" stop-color="' + t.main + '"/>' +
          '<stop offset=".72" stop-color="' + t.hi + '"/>' +
          '<stop offset="1" stop-color="' + t.main + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + 'brass" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#E8D5AE"/>' +
          '<stop offset=".34" stop-color="' + BRASS + '"/>' +
          '<stop offset=".62" stop-color="#6E5732"/>' +
          '<stop offset="1" stop-color="#C9AE7E"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + id + 'shadow" cx=".5" cy=".5" r=".5">' +
          '<stop offset="0" stop-color="#3A2617" stop-opacity=".34"/>' +
          '<stop offset=".55" stop-color="#3A2617" stop-opacity=".14"/>' +
          '<stop offset="1" stop-color="#3A2617" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>';
  }

  function ground(id, cy, rx, ry) {
    return '<ellipse cx="200" cy="' + cy + '" rx="' + rx + '" ry="' + ry +
      '" fill="url(#' + id + 'shadow)"/>';
  }

  var stitch = 'stroke="' + '#D9C8A9' + '" stroke-opacity=".34" stroke-width="1.1" ' +
    'stroke-dasharray="4 6" fill="none" stroke-linecap="round"';

  /* ── 1. suede six-panel cap ──────────────────────────────────── */
  function cap(id) {
    var g = 'url(#' + id + 'leather)';
    var brim = 'M108 298c-12 6-20 16-18 26 4 18 46 30 110 30s106-12 110-30c2-10-6-20-18-26';
    return ground(id, 358, 128, 20) +
      /* brim, drawn first so the crown sits in front of its seam */
      '<path d="' + brim + 'z" fill="' + TONES.cap.deep + '"/>' +
      '<path d="M110 306c-8 6-12 14-10 20 6 14 44 24 100 24s94-10 100-24c2-6-2-14-10-20" ' +
        'fill="none" stroke="#D9C8A9" stroke-opacity=".26" stroke-width="1.1" ' +
        'stroke-dasharray="4 6" stroke-linecap="round"/>' +
      /* crown — a panelled dome, slightly wider at the base */
      '<path d="M106 302C106 214 148 158 200 158s94 56 94 144z" fill="' + g + '"/>' +
      /* panel seams meeting at the button */
      '<path d="M200 162C188 218 181 262 179 300" fill="none" stroke="' + TONES.cap.seam +
        '" stroke-opacity=".45" stroke-width="1.4"/>' +
      '<path d="M200 162C212 218 219 262 221 300" fill="none" stroke="' + TONES.cap.seam +
        '" stroke-opacity=".45" stroke-width="1.4"/>' +
      '<path d="M136 190C126 232 121 266 120 300" fill="none" stroke="' + TONES.cap.seam +
        '" stroke-opacity=".24" stroke-width="1.1"/>' +
      '<path d="M264 190C274 232 279 266 280 300" fill="none" stroke="' + TONES.cap.seam +
        '" stroke-opacity=".24" stroke-width="1.1"/>' +
      /* crown highlight */
      '<path d="M154 178C138 208 130 252 130 296" fill="none" stroke="#E9D9BC" ' +
        'stroke-opacity=".24" stroke-width="6" stroke-linecap="round"/>' +
      /* band where crown meets brim */
      '<path d="M107 296c26 8 60 12 93 12s67-4 93-12" fill="none" stroke="' +
        TONES.cap.seam + '" stroke-opacity=".4" stroke-width="2"/>' +
      /* button */
      '<circle cx="200" cy="157" r="7.5" fill="url(#' + id + 'brass)"/>';
  }

  /* ── 2. airshell riding helmet ───────────────────────────────── */
  function helmet(id) {
    var g = 'url(#' + id + 'leather)';
    return ground(id, 392, 126, 22) +
      /* peak — a short crescent tucked under the brow */
      '<path d="M126 284C102 290 80 300 70 312c-6 8 2 16 14 16 24 1 48 2 70 2l4-46z" ' +
        'fill="' + TONES.helmet.deep + '"/>' +
      /* shell: a clean dome, clipped flat at the brow */
      '<path d="M120 280c0-78 36-126 80-126s80 48 80 126z" fill="' + g + '"/>' +
      /* the ear flare, a separate simple form so it can never
         detach from the dome */
      '<path d="M120 280c0 18 10 30 26 34l6-10c-10-6-14-14-14-24z" fill="' + g + '"/>' +
      '<path d="M280 280c0 18-10 30-26 34l-6-10c10-6 14-14 14-24z" fill="' + g + '"/>' +
      /* crown highlight */
      '<path d="M160 176c-16 26-24 62-24 92" fill="none" stroke="#C9A879" ' +
        'stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>' +
      /* brow rim */
      '<path d="M126 276c22 8 48 12 74 12s52-4 74-12" fill="none" stroke="' +
        TONES.helmet.seam + '" stroke-opacity=".5" stroke-width="2.2"/>' +
      /* vents */
      '<circle cx="200" cy="204" r="4.4" fill="url(#' + id + 'brass)"/>' +
      '<circle cx="178" cy="226" r="3.4" fill="url(#' + id + 'brass)" fill-opacity=".75"/>' +
      '<circle cx="222" cy="226" r="3.4" fill="url(#' + id + 'brass)" fill-opacity=".75"/>' +
      /* short chin strap, closed loop under the shell */
      '<path d="M160 300c6 16 18 26 40 26s34-10 40-26" fill="none" stroke="' +
        TONES.helmet.seam + '" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="190" y="324" width="20" height="14" rx="3" fill="url(#' + id + 'brass)"/>';
  }

  /* ── 3. lambskin riding gloves (a pair, one behind) ──────────── */
  function gloveShape(id, opacity, transform) {
    var g = 'url(#' + id + 'leatherX)';
    return '<g transform="' + transform + '" opacity="' + opacity + '">' +
      /* cuff — overlaps the palm so the two never separate */
      '<path d="M40 300h180v-70a6 6 0 0 0-6-6H46a6 6 0 0 0-6 6z" fill="' + g + '"/>' +
      /* palm */
      '<path d="M52 250h156v-108c0-13-11-23-24-23H76c-13 0-24 10-24 23z" fill="' + g + '"/>' +
      /* fingers */
      '<rect x="56" y="52" width="35" height="88" rx="17.5" fill="' + g + '"/>' +
      '<rect x="97" y="62" width="33" height="76" rx="16.5" fill="' + g + '"/>' +
      '<rect x="136" y="72" width="31" height="66" rx="15.5" fill="' + g + '"/>' +
      '<rect x="170" y="86" width="28" height="54" rx="14" fill="' + g + '"/>' +
      /* thumb */
      '<path d="M52 202c-24-8-36-28-32-46 3-14 18-18 27-8 9 10 10 26 12 40z" fill="' + g + '"/>' +
      /* finger creases */
      '<path d="M60 122h28M99 132h26M138 140h24" stroke="' + TONES.gloves.seam +
        '" stroke-opacity=".4" stroke-width="1.2" stroke-linecap="round"/>' +
      /* cuff stitch + brass stud */
      '<path d="M48 256h164" ' + stitch + '/>' +
      '<path d="M48 288h164" ' + stitch + '/>' +
      '<circle cx="130" cy="272" r="5" fill="url(#' + id + 'brass)"/>' +
      '</g>';
  }

  function gloves(id) {
    return ground(id, 404, 138, 22) +
      gloveShape(id, '.34', 'translate(52 66) rotate(14 130 200)') +
      gloveShape(id, '1', 'translate(10 34) rotate(-8 130 200)');
  }

  /* ── 4. bridle-leather tote ──────────────────────────────────── */
  function tote(id) {
    var g = 'url(#' + id + 'leather)';
    return ground(id, 434, 132, 24) +
      /* handles */
      '<path d="M138 242c0-78 28-112 62-112s62 34 62 112" fill="none" stroke="' +
        TONES.tote.deep + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M138 242c0-78 28-112 62-112s62 34 62 112" fill="none" stroke="' +
        TONES.tote.hi + '" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>' +
      /* body */
      '<path d="M94 240h212l12 166c1 14-9 24-23 24H105c-14 0-24-10-23-24z" fill="' + g + '"/>' +
      /* top edge band */
      '<path d="M94 240h212l1 16H93z" fill="' + TONES.tote.deep + '" fill-opacity=".55"/>' +
      /* body sheen */
      '<path d="M118 268c-6 54-8 108-6 152" fill="none" stroke="#E3D2B4" ' +
        'stroke-opacity=".2" stroke-width="9" stroke-linecap="round"/>' +
      /* stitching */
      '<path d="M104 272h188" ' + stitch + '/>' +
      '<path d="M100 300l-6 122" ' + stitch + '/>' +
      '<path d="M296 300l6 122" ' + stitch + '/>' +
      /* brass feet */
      '<circle cx="112" cy="414" r="6" fill="url(#' + id + 'brass)"/>' +
      '<circle cx="288" cy="414" r="6" fill="url(#' + id + 'brass)"/>';
  }

  /* ── 5. folded silk scarf ────────────────────────────────────── */
  function scarf(id) {
    /* "Silk twill, 90 x 90, hand-rolled" — so it is drawn as what it
       is: a folded square of silk, not a knotted ribbon. A stack of
       folds is unambiguous at any size, which a knot is not. */
    var silk = 'url(#' + id + 'sarong)';
    var seam = TONES.scarf.seam;
    var fold = function (y, h, op) {
      return '<rect x="104" y="' + y + '" width="192" height="' + h +
        '" rx="7" fill="' + silk + '" fill-opacity="' + op + '"/>';
    };
    return '<defs><linearGradient id="' + id + 'sarong" x1="0" y1="0" x2=".55" y2="1">' +
        '<stop offset="0" stop-color="' + TONES.scarf.hi + '"/>' +
        '<stop offset=".4" stop-color="' + TONES.scarf.main + '"/>' +
        '<stop offset="1" stop-color="' + TONES.scarf.deep + '"/>' +
      '</linearGradient></defs>' +
      ground(id, 412, 118, 18) +
      /* the three visible folds of the stack */
      fold(206, 66, '1') +
      fold(270, 60, '1') +
      fold(328, 54, '1') +
      /* the shaded gap between each fold */
      '<path d="M108 268h184M108 326h184" stroke="' + seam +
        '" stroke-opacity=".38" stroke-width="1.6" stroke-linecap="round"/>' +
      /* top face of the stack, catching the light */
      '<rect x="104" y="206" width="192" height="14" rx="7" fill="#FCF4E2" fill-opacity=".38"/>' +
      /* selvedge sheen down the left */
      '<rect x="116" y="210" width="16" height="168" rx="8" fill="#FCF4E2" fill-opacity=".22"/>' +
      /* hand-rolled hem along the right edge */
      '<path d="M292 214v160" stroke="#FCF4E2" stroke-opacity=".45" stroke-width="2.4" ' +
        'stroke-linecap="round"/>' +
      '<path d="M284 216v156" stroke="' + seam + '" stroke-opacity=".3" stroke-width="1" ' +
        'stroke-dasharray="3 6"/>' +
      /* a corner turned up, so it reads as cloth and not a box */
      '<path d="M104 380c14 8 30 10 46 6l-2-16c-12 3-24 2-34-4z" fill="' + silk + '"/>' +
      '<path d="M104 380c14 8 30 10 46 6" fill="none" stroke="#FCF4E2" ' +
        'stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>' +
      /* brass keeper band */
      '<rect x="176" y="262" width="48" height="13" rx="2" fill="url(#' + id + 'brass)"/>' +
      '<rect x="176" y="262" width="48" height="13" rx="2" fill="none" stroke="#6E5732" ' +
        'stroke-opacity=".4" stroke-width="1"/>';
  }

  /* ── 6. tall field boot ──────────────────────────────────────── */
  function boots(id) {
    var g = 'url(#' + id + 'leather)';
    var shaft = 'M156 140h96l6 156h-108z';
    var foot = 'M150 296l102-2c14 40 12 74 0 96H116c-20 0-26-14-12-26 26-24 40-42 46-68z';
    return ground(id, 414, 136, 20) +
      /* shaft */
      '<path d="' + shaft + '" fill="' + g + '"/>' +
      /* foot and toe, in the same leather so the two read as one boot */
      '<path d="' + foot + '" fill="' + g + '"/>' +
      /* sole */
      '<path d="M98 386h172c6 0 10 4 10 10v10c0 5-4 8-9 8H104c-5 0-8-3-8-8v-12z" fill="' +
        TONES.boots.deep + '"/>' +
      '<path d="M206 388h60v30h-60z" fill="' + TONES.boots.seam + '"/>' +
      /* shaft highlight */
      '<path d="M176 156l-6 134" stroke="#C6A679" stroke-opacity=".24" stroke-width="9" ' +
        'stroke-linecap="round"/>' +
      /* cuff */
      '<path d="M156 140h96v12h-96z" fill="' + TONES.boots.seam + '" fill-opacity=".7"/>' +
      /* stitching */
      '<path d="M166 162l-6 126" ' + stitch + '/>' +
      '<path d="M248 162l4 124" ' + stitch + '/>' +
      '<path d="M126 358c24-12 42-8 60 4" ' + stitch + '/>' +
      /* brass buckle */
      '<rect x="172" y="178" width="26" height="20" rx="3" fill="none" stroke="' + BRASS + '" stroke-width="3"/>' +
      '<path d="M172 188h26" stroke="' + BRASS + '" stroke-width="2"/>' +
      /* buckle strap, short */
      '<path d="M146 186h-10" stroke="' + TONES.boots.deep + '" stroke-width="6" stroke-linecap="round"/>';
  }

  /* ── 7. tailored jacket on a hanger ──────────────────────────── */
  function jacket(id) {
    var g = 'url(#' + id + 'leather)';
    return ground(id, 448, 118, 16) +
      /* hanger */
      '<path d="M200 104c-11 0-16 9-10 16" fill="none" stroke="url(#' + id + 'brass)" ' +
        'stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M194 122l-72 52M194 122l72 52" fill="none" stroke="' + TONES.jacket.hi +
        '" stroke-width="3.4" stroke-linecap="round"/>' +
      /* body: shoulders, waist, hem */
      '<path d="M126 180l70-20 70 20 14 40-8 34v166H120V254l-8-34z" fill="' + g + '"/>' +
      /* shoulder shading */
      '<path d="M126 180l70-20 70 20-10 16-60-16-60 16z" fill="#000" fill-opacity=".14"/>' +
      /* lapels */
      '<path d="M196 160l-24 58 24 48 24-48z" fill="' + TONES.jacket.deep + '" fill-opacity=".6"/>' +
      '<path d="M196 160l-24 58 24 48 24-48z" fill="none" stroke="' + TONES.jacket.hi +
        '" stroke-opacity=".45" stroke-width="1.3"/>' +
      /* front opening + buttons */
      '<path d="M196 266v160" stroke="' + TONES.jacket.seam + '" stroke-width="1.8" stroke-opacity=".75"/>' +
      '<circle cx="196" cy="304" r="5" fill="url(#' + id + 'brass)"/>' +
      '<circle cx="196" cy="336" r="5" fill="url(#' + id + 'brass)"/>' +
      /* pockets */
      '<path d="M140 350h30M222 350h30" stroke="' + TONES.jacket.hi +
        '" stroke-opacity=".5" stroke-width="1.5"/>' +
      /* hem stitch */
      '<path d="M128 412h138" ' + stitch + '/>';
  }

  /* ── 8. leather luggage tag ──────────────────────────────────── */
  function tag(id) {
    return ground(id, 430, 100, 16) +
      /* strap, looping out of the eyelet */
      '<path d="M206 172c0-30 28-40 48-24 16 12 12 32-2 38" fill="none" stroke="' +
        TONES.tag.deep + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M206 172c0-30 28-40 48-24 16 12 12 32-2 38" fill="none" stroke="' +
        TONES.tag.hi + '" stroke-opacity=".36" stroke-width="2.6" stroke-linecap="round"/>' +
      '<g transform="rotate(-6 200 292)">' +
        '<rect x="130" y="182" width="140" height="230" rx="10" fill="url(#' + id + 'leather)"/>' +
        '<rect x="141" y="193" width="118" height="208" rx="6" fill="none" ' +
          'stroke="#D9C8A9" stroke-opacity=".26" stroke-width="1" stroke-dasharray="4 6"/>' +
        /* brass eyelet */
        '<circle cx="200" cy="212" r="9.5" fill="none" stroke="url(#' + id + 'brass)" stroke-width="3.6"/>' +
        '<circle cx="200" cy="212" r="4.4" fill="#3A2617" fill-opacity=".4"/>' +
        /* embossed house mark, sized to sit inside the tag.
           A <use> of a <symbol> defaults to 100% of the viewport,
           so the size must be stated explicitly. */
        '<g transform="translate(170 236) scale(.5)" color="' + TONES.tag.deep + '" opacity=".5">' +
          '<use href="#mark-horse" width="120" height="150"/>' +
        '</g>' +
        '<path d="M156 390h88" stroke="' + TONES.tag.hi + '" stroke-opacity=".45" stroke-width="1.2"/>' +
      '</g>';
  }

  var BUILD = {
    cap: cap, helmet: helmet, gloves: gloves, tote: tote,
    scarf: scarf, boots: boots, jacket: jacket, tag: tag
  };

  /* ── render ──────────────────────────────────────────────────── */
  function render(host) {
    var kind = host.getAttribute('data-art');
    var t = TONES[kind] || TONES.tote;
    var id = 'pa' + (++uid) + '-';
    var body = BUILD[kind];
    /* idempotent: rendering twice into the same host must replace,
       never stack, or the second pass leaves duplicate gradient ids */
    host.innerHTML = '';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 400 500');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = defs(id, t) + (body ? body(id, t) : '');
    host.appendChild(svg);
    host.classList.add('art--ready');
    return svg;
  }

  function boot() {
    var hosts = document.querySelectorAll('[data-art]');
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (h.getAttribute('data-drawn')) continue;
      render(h);
      h.setAttribute('data-drawn', '1');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* exposed so the quick-view sheet can clone real artwork */
  window.__jiyadArt = {
    render: render,
    tone: function (kind) { return TONES[kind] || TONES.tote; }
  };
})();
