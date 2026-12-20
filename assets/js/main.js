/* ═══════════════════════════════════════════════════════════════
   JIYAD prototype — interaction layer
   No dependencies. Local cart state, overlays, scroll choreography.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── brand product copy used by quick view / search ───────── */
  var COPY = {
    najd:  { desc: 'A six-panel cap in calf suede with a hand-set brass fleck at the front. Lined in cotton twill, shaped over a wooden block so the crown keeps its curve.', cat: 'Accents', sizes: ['One size'] },
    rimal: { desc: 'An airshell of 168 channels beneath a suede crown. Weighs 428 g, lined in wicking cotton, and re-fitted free for five years.', cat: 'Riding apparel', sizes: ['S', 'M', 'L', 'XL'] },
    sadaf: { desc: 'Lambskin riding gloves, cut so the rein sits in the crease of the hand. Saddle-stitched, brass stud at the wrist, broken in after two rides.', cat: 'Riding apparel', sizes: ['7', '7.5', '8', '8.5', '9'] },
    bareeq:{ desc: 'Bridle leather tote with an arched handle and a solid brass plaque. Holds a laptop, a bridle and everything that spills between the two.', cat: 'Leather goods', sizes: ['One size'] },
    layl:  { desc: 'Silk twill, 90 × 90, hand-rolled edges. Printed in Como from a drawn crest — the horse, then the mane, in two dark tones.', cat: 'Accents', sizes: ['90 × 90'] },
    hilal: { desc: 'A field boot on a rubber sole, cut from calf leather and finished at the edge by hand. Eleven days on the bench per pair.', cat: 'Leather goods', sizes: ['39', '40', '41', '42', '43', '44', '45'] },
    aswad: { desc: 'Quilted wool with horn buttons from a single foundry. Lined in cotton, cut long enough to ride in and quiet enough to travel in.', cat: 'Riding apparel', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
    khatm: { desc: 'A solid brass tag, etched with the crest, on a waxed cord. Gift-boxed in a brushed chipboard sleeve.', cat: 'Accents', sizes: ['One size'] }
  };

  /* ══════════ CART ══════════ */
  var FREE_AT = 250;
  var cart = [];

  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function subtotal() { return cart.reduce(function (s, l) { return s + l.price * l.qty; }, 0); }
  function count() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }

  function add(id, name, price, size, qty, silent) {
    qty = qty || 1;
    var key = id + '|' + (size || '');
    var line = cart.filter(function (l) { return l.key === key; })[0];
    if (line) line.qty += qty;
    else cart.push({ key: key, id: id, name: name, price: +price, size: size || '', qty: qty });
    renderCart();
    if (!silent) {
      toast(name + ' added');
      popCount();
      openSheet(cartRoot);
    }
  }
  function setQty(key, d) {
    var line = cart.filter(function (l) { return l.key === key; })[0];
    if (!line) return;
    line.qty += d;
    if (line.qty < 1) cart = cart.filter(function (l) { return l.key !== key; });
    renderCart();
  }
  function remove(key) {
    cart = cart.filter(function (l) { return l.key !== key; });
    renderCart();
  }

  var cartRoot   = $('[data-cart-root]');
  var cartLines  = $('[data-cart-lines]');
  var cartEmpty  = $('[data-cart-empty]');

  function renderCart() {
    var n = count(), st = subtotal();

    $$('[data-cart-count]').forEach(function (el) {
      el.hidden = n === 0;
      el.textContent = n;
    });
    $$('[data-cart-count-2]').forEach(function (el) { el.textContent = n; });

    if (cartRoot) cartRoot.classList.toggle('is-empty', n === 0);

    if (cartLines) {
      cartLines.innerHTML = cart.map(function (l) {
        return '<div class="cart-line" data-key="' + l.key + '">' +
          '<div class="cart-line__img"><svg viewBox="0 0 120 150"><use href="#mark-horse"/></svg></div>' +
          '<div>' +
            '<h4>' + l.name + '</h4>' +
            '<span class="mono">' + (l.size ? 'Size ' + l.size + ' · ' : '') + 'Firenze</span>' +
            '<div class="cart-line__ctrl">' +
              '<div class="qty">' +
                '<button data-dec aria-label="Decrease quantity">−</button>' +
                '<span>' + l.qty + '</span>' +
                '<button data-inc aria-label="Increase quantity">+</button>' +
              '</div>' +
              '<button class="cart-line__rm" data-rm>Remove</button>' +
            '</div>' +
          '</div>' +
          '<span class="cart-line__price">' + money(l.price * l.qty) + '</span>' +
        '</div>';
      }).join('');
    }

    var sub = $('[data-cart-subtotal]');
    if (sub) sub.textContent = money(st);

    var bar = $('[data-cart-progress]');
    var lbl = $('[data-cart-progress-label]');
    var ship = $('.shipbar');
    var pct = Math.min(100, (st / FREE_AT) * 100);
    if (bar) bar.style.width = pct + '%';
    if (ship) ship.classList.toggle('is-free', st >= FREE_AT);
    if (lbl) {
      lbl.innerHTML = st >= FREE_AT
        ? 'Free express shipping unlocked'
        : 'You are <strong>' + money(FREE_AT - st) + '</strong> from free express shipping';
    }
    var shipEl = $('[data-cart-ship]');
    if (shipEl) shipEl.textContent = st >= FREE_AT ? 'Free express' : (st > 0 ? '$18 express' : 'Calculated at checkout');

    buildCheckout();
  }

  function buildCheckout() {
    var list = $('[data-checkout-summary]');
    var tot = $('[data-checkout-totals]');
    if (!list) return;
    var st = subtotal();
    list.innerHTML = '<div class="co-steps"><span class="is-on">Bag</span><i></i><span class="is-on">Details</span><i></i><span>Payment</span></div>' +
      cart.map(function (l) {
        return '<div class="co-item"><span>' + l.qty + ' × ' + l.name + (l.size ? ' · ' + l.size : '') + '</span><strong>' + money(l.price * l.qty) + '</strong></div>';
      }).join('') ||
      '<p class="muted" style="padding:14px 0">Your bag is empty.</p>';

    var shipping = st >= FREE_AT ? 0 : 18;
    if (tot) {
      tot.innerHTML =
        '<div><span>Subtotal</span><span>' + money(st) + '</span></div>' +
        '<div><span>Express shipping</span><span>' + (shipping ? money(shipping) : 'Free') + '</span></div>' +
        '<div><span>Duties, estimated</span><span>Included</span></div>' +
        '<div class="is-total"><span>Total</span><strong>' + money(st + (st > 0 ? shipping : 0)) + '</strong></div>';
    }
  }

  // delegated cart line controls
  if (cartLines) {
    cartLines.addEventListener('click', function (e) {
      var row = e.target.closest('[data-key]');
      if (!row) return;
      var key = row.getAttribute('data-key');
      if (e.target.closest('[data-inc]')) setQty(key, 1);
      else if (e.target.closest('[data-dec]')) setQty(key, -1);
      else if (e.target.closest('[data-rm]')) remove(key);
    });
  }

  /* ══════════ SHEETS ══════════ */
  var sheets = $$('.sheet');
  var lastFocus = null;

  function openSheet(root) {
    if (!root || root.classList.contains('is-open')) return;
    var alreadyOpen = !!document.querySelector('.sheet.is-open');
    lastFocus = document.activeElement;
    sheets.forEach(function (s) { s.classList.remove('is-open'); s.setAttribute('aria-hidden', 'true'); });
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    // a sheet owns the viewport; suppress panel snapping underneath it
    document.documentElement.classList.add('is-nosnap');
    /* Capture the scroll position ONLY on the closed→open transition.
       While `is-locked` fixes the body, window.scrollY reads 0, so
       re-capturing on a sheet-to-sheet swap (quick view → bag,
       checkout → bag) would overwrite the saved position with 0 and
       strand the reader at the top of the page on close. */
    if (!alreadyOpen) {
      var y = window.scrollY;
      document.body.style.top = (-y) + 'px';
      document.body.dataset.scrollY = y;
    }
    var focusable = root.querySelector('input,button:not(.x)');
    if (focusable) setTimeout(function () { focusable.focus({ preventScroll: true }); }, 260);
  }
  function closeSheets() {
    var was = document.body.dataset.scrollY;
    var anyOpen = !!document.querySelector('.sheet.is-open');
    sheets.forEach(function (s) { s.classList.remove('is-open'); s.setAttribute('aria-hidden', 'true'); });
    document.body.classList.remove('is-locked');
    document.body.style.top = '';
    /* Only restore (and only consume the stored offset) when a sheet
       was actually open. Escape on the bare page must be a no-op, not
       a jump back to wherever the last sheet happened to be opened. */
    if (anyOpen && was !== undefined) window.scrollTo(0, +was);
    delete document.body.dataset.scrollY;
    // release snapping only after the restored position has painted,
    // otherwise the snap grid would pull the reader to a boundary
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.documentElement.classList.remove('is-nosnap');
      });
    });
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // wire openers / closers
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cart-open]')) { openSheet(cartRoot); return; }
    if (e.target.closest('[data-toast-cart]')) { openSheet(cartRoot); return; }
    if (e.target.closest('[data-menu-open]')) { openSheet($('[data-menu-root]')); return; }
    if (e.target.closest('[data-menu-close]')) { closeSheets(); return; }
    if (e.target.closest('[data-search-open]')) { openSheet($('[data-search-root]')); renderSearch(''); return; }
    if (e.target.closest('[data-search-close]')) { closeSheets(); return; }
    if (e.target.closest('[data-account-open]')) { openSheet($('[data-account-root]')); return; }
    if (e.target.closest('[data-account-close]')) { closeSheets(); return; }
    if (e.target.closest('[data-cart-close]')) { closeSheets(); return; }
    if (e.target.closest('[data-quick-close]')) { closeSheets(); return; }
    if (e.target.closest('[data-checkout-open]')) { openSheet($('[data-checkout-root]')); return; }
    if (e.target.closest('[data-checkout-close]')) { openSheet(cartRoot); return; }
    if (e.target.closest('[data-fake-signin]')) {
      var b = e.target.closest('[data-fake-signin]');
      b.querySelector('span').textContent = 'Check your inbox — demo';
      return;
    }
    if (e.target.closest('[data-place-order]')) {
      var btn = e.target.closest('[data-place-order]');
      btn.querySelector('span').textContent = 'Order received — demo';
      btn.style.background = 'var(--choc)';
      toast('Thank you. Nothing was charged.');
      return;
    }
    if (e.target.closest('[data-guide]')) {
      toast('Fits true. Between two sizes? Take the smaller.');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheets();
  });

  /* ══════════ TOAST ══════════ */
  var toastEl = $('[data-toast]');
  var toastTxt = $('[data-toast-text]');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastTxt.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }
  function popCount() {
    $$('[data-cart-count]').forEach(function (el) {
      el.removeAttribute('data-pop');
      void el.offsetWidth;
      el.setAttribute('data-pop', '');
    });
  }

  /* ══════════ ADD TO BAG (product tiles + spotlight) ══════════ */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add]');
    if (!t) return;
    e.preventDefault();
    add(t.getAttribute('data-id'), t.getAttribute('data-name'), t.getAttribute('data-price'), t.getAttribute('data-size') || '');
    var label = t.querySelector('span');
    if (label && t.classList.contains('quick')) {
      var old = label.textContent;
      label.textContent = 'Added ✓';
      t.classList.add('is-added');
      setTimeout(function () { label.textContent = old; t.classList.remove('is-added'); }, 1600);
    }
  });

  // spotlight + sticky add, with the size chosen in the spotlight
  $$('[data-add-slot]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var spot = btn.closest('.spot__buy') || document;
      var root = spot !== document ? spot.querySelector('[data-sizes-root]') : document;
      var on = root && root.querySelector('.size.is-on');
      var size = on ? on.textContent.trim() : (btn.getAttribute('data-default-size') || '');
      add(btn.getAttribute('data-id'), btn.getAttribute('data-name'), btn.getAttribute('data-price'), size);
      btn.classList.add('is-adding');
      setTimeout(function () { btn.classList.remove('is-adding'); }, 500);
    });
  });

  // size selector
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-slot-size]');
    if (!s) return;
    $$('[data-slot-size]', s.parentNode).forEach(function (b) { b.classList.remove('is-on'); });
    s.classList.add('is-on');
  });

  /* ══════════ QUICK VIEW ══════════ */
  var quickRoot = $('[data-quick-root]');
  var quickState = { id: '', size: '', qty: 1, name: '', price: 0 };

  function openQuick(product) {
    var d = product.dataset;
    var info = COPY[d.id] || { desc: '', cat: 'Collection', sizes: ['One size'] };
    quickState = { id: d.id, size: info.sizes[0], qty: 1, name: d.name, price: +d.price };

    $('[data-quick-title]').textContent = d.name;
    $('[data-quick-price]').textContent = money(+d.price);
    $('[data-quick-cat]').textContent = info.cat;
    $('[data-quick-desc]').textContent = info.desc;
    $('[data-qty-val]').textContent = '1';

    var sizeWrap = $('[data-quick-sizes]');
    sizeWrap.innerHTML = info.sizes.map(function (s, i) {
      return '<button class="size' + (i === 0 ? ' is-on' : '') + '" data-qs>' + s + '</button>';
    }).join('');

    // clone the live artwork if present, else a CSS fallback
    var holder = $('[data-quick-canvas]');
    holder.innerHTML = '';
    var from = product.querySelector('[data-art]');
    if (from && window.__jiyadArt) {
      var art = document.createElement('div');
      art.setAttribute('data-art', from.getAttribute('data-art'));
      holder.appendChild(art);
      window.__jiyadArt.render(art);
    } else {
      holder.classList.add('art--fallback');
    }
    openSheet(quickRoot);
  }

  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-quick]');
    if (q) {
      var p = q.closest('[data-product]');
      if (p) openQuick(p);
      return;
    }
    var qs = e.target.closest('[data-qs]');
    if (qs) {
      $$('[data-qs]', qs.parentNode).forEach(function (b) { b.classList.remove('is-on'); });
      qs.classList.add('is-on');
      quickState.size = qs.textContent.trim();
    }
    if (e.target.closest('[data-qty-inc]')) {
      quickState.qty = Math.min(9, quickState.qty + 1);
      $('[data-qty-val]').textContent = quickState.qty;
    }
    if (e.target.closest('[data-qty-dec]')) {
      quickState.qty = Math.max(1, quickState.qty - 1);
      $('[data-qty-val]').textContent = quickState.qty;
    }
    if (e.target.closest('[data-quick-add]')) {
      add(quickState.id, quickState.name, quickState.price, quickState.size, quickState.qty, true);
      openSheet(cartRoot);
    }
  });

  /* ══════════ SEARCH ══════════ */
  var searchInput = $('[data-search-input]');
  var searchOut = $('[data-search-results]');
  var PRODUCTS = $$('[data-product]').map(function (el) {
    return { id: el.dataset.id, name: el.dataset.name, price: +el.dataset.price, cat: el.dataset.cat, el: el };
  });

  function renderSearch(q) {
    if (!searchOut) return;
    q = (q || '').toLowerCase().trim();
    var hits = PRODUCTS.filter(function (p) {
      return !q || p.name.toLowerCase().indexOf(q) > -1 || p.cat.indexOf(q) > -1 ||
        (COPY[p.id] && COPY[p.id].desc.toLowerCase().indexOf(q) > -1);
    });
    if (!hits.length) {
      searchOut.innerHTML = '<p class="sr-empty">Nothing matched “' + q + '”. Try “helmet”, “boots” or “brass”.</p>';
      return;
    }
    searchOut.innerHTML = hits.map(function (p) {
      return '<button class="sr-item" data-sr="' + p.id + '"><strong>' + p.name + '</strong><em>' + money(p.price) + '</em></button>';
    }).join('');
  }
  if (searchInput) {
    searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
  }
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-sr]');
    if (!s) return;
    var p = PRODUCTS.filter(function (x) { return x.id === s.getAttribute('data-sr'); })[0];
    if (p) { closeSheets(); setTimeout(function () { openQuick(p.el); }, 260); }
  });

  /* ══════════ FILTERS ══════════ */
  $$('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      var shown = 0;
      $$('[data-product]').forEach(function (p) {
        var show = f === 'all' || p.dataset.cat === f;
        p.classList.toggle('is-hide', !show);
        if (show) shown++;
      });
      var c = $('[data-filter-count]');
      if (c) c.textContent = shown;
    });
  });

  /* ══════════ HEADER + SCROLL ══════════ */
  var hdr = $('[data-header]');
  var hdrLine = $('.hdr__line');
  var lastY = 0;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.classList.toggle('is-stuck', y > 40);
    if (hdrLine) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      hdrLine.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
    // hero recede is owned by hero-mark.js, which listens to scroll itself
    // sticky buy
    var sb = $('[data-stickybuy]');
    if (sb) {
      var spot = $('.spot');
      if (spot) {
        var r = spot.getBoundingClientRect();
        sb.classList.toggle('is-on', r.top < window.innerHeight * 0.72 && r.bottom > 200);
      }
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ══════════ REVEAL ══════════ */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ══════════ COUNTERS ══════════ */
  function runCounters(scope) {
    $$('[data-count]', scope || document).forEach(function (el) {
      if (el.dataset.done) return;
      var target = +el.dataset.count;
      var plain = el.dataset.plain;
      var suffix = el.dataset.suffix || '';
      if (plain) { el.dataset.done = '1'; return; }
      var start = null, dur = 1500;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      el.dataset.done = '1';
      if (RM) { el.textContent = target + suffix; return; }
      el.textContent = '0' + suffix;
      requestAnimationFrame(tick);
    });
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { runCounters(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    $$('.stat').forEach(function (s) { cio.observe(s); });
  } else { runCounters(); }

  /* ══════════ QUOTES ══════════ */
  var quotes = $$('.quote');
  var dots = $$('[data-quotes-dots] button');
  var qi = 0, quoteTimer;
  function showQuote(i) {
    qi = (i + quotes.length) % quotes.length;
    quotes.forEach(function (q, n) { q.classList.toggle('is-on', n === qi); });
    dots.forEach(function (d, n) { d.classList.toggle('is-on', n === qi); });
  }
  function playQuotes() {
    if (RM || quotes.length < 2) return;
    clearInterval(quoteTimer);
    quoteTimer = setInterval(function () { showQuote(qi + 1); }, 7000);
  }
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () { showQuote(n); playQuotes(); });
  });
  playQuotes();

  /* ══════════ NEWSLETTER ══════════ */
  var nl = $('[data-news]');
  if (nl) {
    nl.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = nl.querySelector('input');
      var note = $('[data-news-note]');
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((input.value || '').trim());
      if (!ok) {
        input.style.borderColor = '#b4573f';
        input.focus();
        if (note) { note.textContent = 'That address does not look complete.'; note.classList.remove('is-ok'); }
        return;
      }
      input.style.borderColor = '';
      input.value = '';
      input.placeholder = 'You are in. Watch for the next run.';
      input.disabled = true;
      nl.querySelector('button span').textContent = 'Welcome';
      if (note) { note.textContent = 'Added to the circle — prototype only, no email sent.'; note.classList.add('is-ok'); }
      toast('Welcome to the Fersen Circle');
    });
  }

  /* ══════════ HERO POINTER ══════════ */
  // owned by hero-mark.js, which drives the SVG mark's own parallax.

  /* ══════════ BOOT ══════════ */
  function boot() {
    document.body.classList.add('is-ready');
    renderCart();
    onScroll();
    var sb = $('[data-stickybuy]');
    if (sb && sb.querySelector('[data-add-slot]')) {
      // noop — sticky add is wired by the generic data-add-slot handler
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }

  // safety: never leave the loader up if something threw
  setTimeout(function () { document.body.classList.add('is-ready'); }, 2600);

})();
