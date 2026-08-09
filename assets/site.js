/* Progressive enhancement only: the catalogue is already in the HTML. */
document.documentElement.classList.add('js');

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  targets.forEach(function (el) { io.observe(el); });
})();

(function () {
  var search = document.querySelector('[data-search]');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-category]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
  var empty = document.querySelector('[data-noresults]');
  var count = document.querySelector('[data-count]');
  if (!cards.length) return;

  var category = 'All';
  var term = '';

  function apply() {
    var shown = 0;
    cards.forEach(function (card) {
      var haystack = (card.getAttribute('data-haystack') || '').toLowerCase();
      var cardCategory = card.getAttribute('data-cat') || '';
      var matches = (category === 'All' || cardCategory === category) &&
                    (!term || haystack.indexOf(term) !== -1);
      card.hidden = !matches;
      if (matches) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
    if (count) {
      count.textContent = shown + (shown === 1 ? ' item' : ' items');
    }
  }

  if (search) {
    search.addEventListener('input', function () {
      term = search.value.trim().toLowerCase();
      apply();
    });
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      category = chip.getAttribute('data-category');
      chips.forEach(function (other) {
        other.setAttribute('aria-pressed', String(other === chip));
      });
      apply();
    });
  });
  apply();
})();

(function () {
  // Mouse-follow spotlight + a very subtle tilt on product cards, and the
  // same spotlight (position only, no tilt) on the hero specimen photo --
  // one shared implementation so the two surfaces can never drift apart.
  // Skipped entirely for reduced motion and for touch (no hover), so it
  // never becomes a sticky, stuck-open effect after a tap.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasHover = window.matchMedia('(hover: hover)').matches;
  if (!reduce && hasHover) {
    document.querySelectorAll('[data-card]').forEach(function (card) {
      var shot = card.querySelector('.shot');
      if (!shot) return;
      var raf = null;
      var pending = null;
      function apply() {
        var rect = card.getBoundingClientRect();
        var x = (pending.clientX - rect.left) / rect.width;
        var y = (pending.clientY - rect.top) / rect.height;
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        shot.style.setProperty('--tilt-x', ((x - 0.5) * 6).toFixed(2) + 'deg');
        shot.style.setProperty('--tilt-y', ((0.5 - y) * 6).toFixed(2) + 'deg');
        raf = null;
      }
      card.addEventListener('mousemove', function (event) {
        pending = event;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      card.addEventListener('mouseleave', function () {
        shot.style.setProperty('--tilt-x', '0deg');
        shot.style.setProperty('--tilt-y', '0deg');
      });
    });
    document.querySelectorAll('[data-spotlight]').forEach(function (frame) {
      var raf = null;
      var pending = null;
      function apply() {
        var rect = frame.getBoundingClientRect();
        var x = (pending.clientX - rect.left) / rect.width;
        var y = (pending.clientY - rect.top) / rect.height;
        frame.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        frame.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        raf = null;
      }
      frame.addEventListener('mousemove', function (event) {
        pending = event;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    });
  }
})();

(function () {
  // Magnetic buttons: every button leans a few pixels toward the cursor,
  // then settles back. Same reduce/hover gate as the card tilt above -- a
  // magnetic pull that never releases on touch would just feel broken.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasHover = window.matchMedia('(hover: hover)').matches;
  if (!reduce && hasHover) {
    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (event) {
        var rect = btn.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        btn.style.setProperty('--mx', (x * 10).toFixed(1) + 'px');
        btn.style.setProperty('--my', (y * 10).toFixed(1) + 'px');
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.setProperty('--mx', '0px');
        btn.style.setProperty('--my', '0px');
      });
    });
  }
})();

(function () {
  // A small inverted dot that rides near the system cursor and grows over
  // interactive surfaces -- see .cursor in the stylesheet. Hover-only and
  // skipped under reduced motion, same gate as the card tilt above.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasHover = window.matchMedia('(hover: hover)').matches;
  var cursor = document.querySelector('.cursor');
  if (cursor && !reduce && hasHover) {
    var raf = null;
    var pending = null;
    var root = document.documentElement;
    function move() {
      cursor.style.left = pending.clientX + 'px';
      cursor.style.top = pending.clientY + 'px';
      // Same values feed the background shapes' cursor-parallax (see
      // .bg-shape-a/.bg-shape-c in the stylesheet) -- one rAF loop, not a
      // second mousemove listener duplicating this one.
      root.style.setProperty('--px', (pending.clientX / window.innerWidth).toFixed(3));
      root.style.setProperty('--py', (pending.clientY / window.innerHeight).toFixed(3));
      raf = null;
    }
    window.addEventListener('mousemove', function (event) {
      pending = event;
      if (!raf) raf = requestAnimationFrame(move);
    }, { passive: true });
    document.querySelectorAll('[data-card], [data-spotlight], [data-thumb], .btn, .chip').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.classList.add('is-active'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('is-active'); });
    });
  }
})();

(function () {
  // A shared underline that glides to whichever nav link is hovered,
  // instead of every link animating its own -- see .nav-indicator in the
  // stylesheet. The static per-link underline (CSS only) is the fallback if
  // this never runs.
  var nav = document.querySelector('.site-nav');
  var indicator = document.querySelector('[data-nav-indicator]');
  if (nav && indicator) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var current = nav.querySelector('a[aria-current="page"]');
    var place = function (el) {
      if (!el) { indicator.style.width = '0px'; return; }
      indicator.style.left = el.offsetLeft + 'px';
      indicator.style.width = el.offsetWidth + 'px';
    };
    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () { place(link); });
    });
    nav.addEventListener('mouseleave', function () { place(current); });
    place(current);
  }
})();

(function () {
  // Only runs where the browser has no native scroll-timeline at all -- see
  // the "@supports not (animation-timeline: scroll())" branch in the
  // stylesheet's background-field rules, which is the sole consumer of
  // --scroll-progress. Where scroll() is supported, this never fires, so
  // there is no double-driven animation.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || (window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) return;
  var root = document.documentElement;
  var ticking = false;
  function update() {
    var max = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll-progress', (max > 0 ? window.scrollY / max : 0).toFixed(4));
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

(function () {
  // A quiet cue that the sticky header is now floating over content, not a
  // second visual language -- one class toggle, rAF-throttled. Under
  // reduced motion the header simply never hides, so it never becomes a
  // moving target for a user who asked the page to hold still.
  var head = document.querySelector('.site-head');
  if (!head) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;
  var lastY = window.scrollY;
  function update() {
    var y = window.scrollY;
    head.classList.toggle('scrolled', y > 8);
    if (!reduce) {
      var scrolledPast = y > head.offsetHeight;
      head.classList.toggle('hide-nav', scrolledPast && y > lastY);
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

(function () {
  var lead = document.querySelector('[data-lead]');
  if (!lead) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-thumb]'));
  thumbs.forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      if (lead.src === thumb.src) return;
      function swap() {
        lead.src = thumb.src;
        lead.alt = thumb.alt;
        lead.classList.remove('is-swapping');
        thumbs.forEach(function (t) { t.classList.toggle('is-active', t === thumb); });
      }
      if (reduce) { swap(); return; }
      lead.classList.add('is-swapping');
      window.setTimeout(swap, 180);
    });
  });
})();

(function () {
  // Dismiss the first-load curtain (see _document()'s inline head script for
  // the sessionStorage check that decides whether it renders at all) and
  // remember this tab has now seen it, so later navigation within the same
  // session never repeats the beat.
  var veil = document.querySelector('.intro-veil');
  if (!veil) return;
  var dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    try { sessionStorage.setItem('dmc-intro-seen', '1'); } catch (err) {}
    document.documentElement.classList.add('intro-done');
    veil.addEventListener('transitionend', function () { veil.remove(); }, { once: true });
  }
  window.addEventListener('load', function () {
    requestAnimationFrame(function () { requestAnimationFrame(dismiss); });
  });
  setTimeout(dismiss, 1100);
})();
