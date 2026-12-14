/* Yashwika Events — site interactions (no dependencies) */
(function () {
  'use strict';
  window.__yashwika = true;

  var WA_NUMBER = '919381351796';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     Header state + floating WhatsApp button
     ------------------------------------------------------------------ */
  var header = $('.site-header');
  var waFloat = $('.wa-float');
  var menuOpen = false;
  var contactInView = false;
  var ticking = false;

  function updateFloat() {
    if (!waFloat) return;
    var show = window.scrollY > window.innerHeight * 0.45 && !contactInView && !menuOpen;
    waFloat.classList.toggle('is-hidden', !show);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
      updateFloat();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  var contactSection = document.getElementById('contact');
  if (hasIO && contactSection) {
    new IntersectionObserver(function (entries) {
      contactInView = entries[0].isIntersecting;
      updateFloat();
    }, { threshold: 0.12 }).observe(contactSection);
  }

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  var toggle = $('.menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open, returnFocus) {
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    root.classList.toggle('is-locked', open);
    document.body.classList.toggle('menu-open', open);
    updateFloat();
    if (open) {
      window.setTimeout(function () { var a = $('a', menu); if (a) a.focus({ preventScroll: true }); }, 60);
    } else if (returnFocus) {
      toggle.focus();
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (!menuOpen) return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key === 'Tab') {
        var focusables = [toggle].concat($$('a, button', menu));
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var desktopMq = window.matchMedia('(min-width: 960px)');
    var onDesktop = function (e) { if (e.matches && menuOpen) setMenu(false); };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onDesktop);
    else if (desktopMq.addListener) desktopMq.addListener(onDesktop);
  }

  /* ------------------------------------------------------------------
     Active navigation link
     ------------------------------------------------------------------ */
  var navLinks = $$('.nav-link, .mobile-menu-list a');
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var hash = '#' + entry.target.id;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === hash) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'about', 'work', 'services', 'contact'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  var revealEls = $$('[data-reveal]');
  if (hasIO && !reduceMotion.matches) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------------
     Portfolio gallery: filtering + hole-free editorial layout
     Photo shapes: w = panorama, t = tall portrait, f = squarish feature.
     Desktop uses a 12-column grid built from complete blocks:
       - a row of two panoramas
       - three or four portraits side by side (portrait-shaped tiles)
       - two half-blocks: a feature photo, two stacked panoramas, or a
         pair of portraits
     so filtering never leaves gaps. Mobile uses two columns.
     ------------------------------------------------------------------ */
  var gallery = document.getElementById('gallery');
  var items = gallery ? $$('.g-item', gallery) : [];
  var filterBtns = $$('.filter');
  var moreWrap = $('.gallery-actions');
  var moreBtn = $('.gallery-more');
  var wideMq = window.matchMedia('(min-width: 900px)');
  var activeFilter = 'all';
  var expanded = false;

  function inFilter(el) { return activeFilter === 'all' || el.dataset.cat === activeFilter; }
  function shapeOf(el) { return el.dataset.shape; }
  function byShape(list, s) { return list.filter(function (el) { return shapeOf(el) === s; }); }

  // A half-block (6 columns, 4 row units) as [firstRowCells, secondRowCells].
  function halfRows(u) {
    if (u.k === 'tt') return [[[u.items[0], 'is-t'], [u.items[1], 'is-t']], []];
    if (u.k === 'f') return [[[u.items[0], 'is-f']], []];
    if (u.k === 'c') return [[[u.items[0], 'is-f is-contain']], []];
    return [[[u.items[0], 'is-w']], [[u.items[1], 'is-w']]]; // two stacked panoramas
  }

  function packWide(list) {
    var W = byShape(list, 'w');
    var T = byShape(list, 't');
    var F = byShape(list, 'f');
    var specials = [];
    var idx = function (el) { return list.indexOf(el); };
    var n = T.length;
    var quads = 0, trios = 0, pair = false, single = false;

    if (n === 1) single = true;
    else if (n === 2) pair = true;
    else if (n % 3 === 0) trios = n / 3;
    else if (n % 3 === 2) { trios = (n - 2) / 3; pair = true; }
    else { quads = 1; trios = (n - 4) / 3; }

    var ti = 0, g, i;
    for (i = 0; i < quads; i++) {
      g = T.slice(ti, ti + 4); ti += 4;
      specials.push({ block: g.map(function (el) { return [el, 'is-t3']; }), idx: idx(g[0]) });
    }
    for (i = 0; i < trios; i++) {
      g = T.slice(ti, ti + 3); ti += 3;
      specials.push({ block: g.map(function (el) { return [el, 'is-t4']; }), idx: idx(g[0]) });
    }
    if (pair) specials.push({ half: { k: 'tt', items: T.slice(ti, ti + 2) }, idx: idx(T[ti]) });
    if (single) specials.push({ half: { k: 'c', items: [T[0]] }, idx: idx(T[0]) });
    F.forEach(function (el) { specials.push({ half: { k: 'f', items: [el] }, idx: idx(el) }); });
    specials.sort(function (a, b) { return a.idx - b.idx; });

    var halvesLeft = function () { return specials.filter(function (s) { return s.half; }).length; };
    var takeHalf = function () {
      for (var j = 0; j < specials.length; j++) if (specials[j].half) return specials.splice(j, 1)[0].half;
      return null;
    };

    var blocks = [];
    var side = 0;
    while (specials.length || W.length) {
      // A row of two panoramas, keeping enough in reserve to partner the half-blocks.
      if (W.length >= 2 && W.length - 2 >= 2 * halvesLeft()) {
        blocks.push([[W.shift(), 'is-w'], [W.shift(), 'is-w']]);
      }
      if (specials.length) {
        var s = specials.shift();
        if (s.block) { blocks.push(s.block); continue; }
        var u = s.half;
        var p = null;
        var hl = halvesLeft();
        if (hl && W.length < 2 * hl + 2) p = takeHalf();
        else if (W.length >= 2) p = { k: 'ww', items: [W.shift(), W.shift()] };
        else if (hl) p = takeHalf();
        else if (W.length === 1) p = { k: 'c', items: [W.shift()] };

        if (p) {
          var a = halfRows(side ? p : u);
          var b = halfRows(side ? u : p);
          blocks.push(a[0].concat(b[0], a[1], b[1]));
          side = 1 - side;
        } else if (u.k === 'tt') {
          blocks.push([[u.items[0], 'is-f is-contain'], [u.items[1], 'is-f is-contain']]);
        } else {
          blocks.push([[u.items[0], 'is-feature is-contain']]);
        }
      } else if (W.length === 1) {
        blocks.push([[W.shift(), 'is-feature']]);
      }
    }
    return blocks;
  }

  function packNarrow(list) {
    var rest = list.slice();
    var blocks = [];
    while (rest.length) {
      var el = rest.shift();
      var s = shapeOf(el);
      if (s === 'w') blocks.push([[el, 'is-w']]);
      else if (s === 'f') blocks.push([[el, 'is-f']]);
      else {
        var j = -1;
        for (var i = 0; i < rest.length; i++) { if (shapeOf(rest[i]) === 't') { j = i; break; } }
        if (j > -1) blocks.push([[el, 'is-t'], [rest.splice(j, 1)[0], 'is-t']]);
        else blocks.push([[el, 'is-f is-contain']]);
      }
    }
    return blocks;
  }

  var tileObserver = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        tileObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }) : null;

  function layoutGallery(animate) {
    if (!gallery) return;
    var visible = items.filter(inFilter);
    var blocks = (wideMq.matches ? packWide : packNarrow)(visible);
    var limit = (activeFilter === 'all' && !expanded) ? (wideMq.matches ? 12 : 10) : Infinity;
    var shown = 0;
    var order = 0;
    var frag = document.createDocumentFragment();

    blocks.forEach(function (block) {
      var hide = shown >= limit;
      block.forEach(function (pair) {
        var el = pair[0];
        var wasIn = el.classList.contains('is-in');
        el.className = 'g-item ' + pair[1];
        if (wasIn && !animate) el.classList.add('is-in');
        el.hidden = hide;
        if (pair[1].indexOf('is-contain') > -1) {
          var img = $('img', el);
          // Absolute URL: a relative url() inside a custom property resolves against the stylesheet.
          el.style.setProperty('--src', 'url("' + (img.currentSrc || img.src) + '")');
        }
        el.style.setProperty('--d', ((order % 6) * 70) + 'ms');
        order++;
        frag.appendChild(el);
        if (!hide) shown++;
      });
    });
    items.forEach(function (el) {
      if (!inFilter(el)) { el.hidden = true; frag.appendChild(el); }
    });
    gallery.appendChild(frag);

    if (moreWrap) {
      moreWrap.hidden = shown >= visible.length;
      var count = $('.count', moreBtn);
      if (count) count.textContent = visible.length;
    }

    items.forEach(function (el) {
      if (el.hidden) return;
      if (!tileObserver || reduceMotion.matches) { el.classList.add('is-in'); return; }
      if (!el.classList.contains('is-in')) tileObserver.observe(el);
    });
  }

  if (gallery) {
    layoutGallery(false);

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.dataset.filter;
        if (next === activeFilter) return;
        activeFilter = next;
        filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        if (reduceMotion.matches) { layoutGallery(true); return; }
        gallery.classList.add('is-switching');
        window.setTimeout(function () {
          layoutGallery(true);
          gallery.classList.remove('is-switching');
        }, 260);
      });
    });

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        var before = items.filter(function (el) { return !el.hidden; });
        expanded = true;
        layoutGallery(false);
        var firstNew = items.filter(function (el) { return !el.hidden && before.indexOf(el) === -1; })[0];
        if (firstNew) $('.g-link', firstNew).focus({ preventScroll: true });
      });
    }

    var onBreakpoint = function () { layoutGallery(false); };
    if (wideMq.addEventListener) wideMq.addEventListener('change', onBreakpoint);
    else if (wideMq.addListener) wideMq.addListener(onBreakpoint);
  }

  /* ------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------ */
  var lb = $('.lightbox');
  var lbImg = lb && $('.lb-img', lb);
  var lbTitle = lb && $('.lb-title', lb);
  var lbTag = lb && $('.lb-tag', lb);
  var lbCount = lb && $('.lb-count', lb);
  var lbList = [];
  var lbIndex = 0;
  var lbReturn = null;
  var swapTimer = null;

  function preload(i) {
    var el = lbList[(i + lbList.length) % lbList.length];
    if (el) { var im = new Image(); im.src = $('.g-link', el).getAttribute('href'); }
  }

  function showSlide(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    var el = lbList[lbIndex];
    var link = $('.g-link', el);
    var thumb = $('img', el);
    lbTitle.textContent = link.dataset.title || '';
    lbTag.textContent = link.dataset.tag || '';
    lbCount.textContent = (lbIndex + 1) + ' / ' + lbList.length;
    lbImg.classList.add('is-loading');
    window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(function () {
      lbImg.alt = thumb.alt;
      lbImg.src = link.getAttribute('href');
      if (lbImg.complete && lbImg.naturalWidth) lbImg.classList.remove('is-loading');
    }, reduceMotion.matches ? 0 : 150);
    preload(lbIndex + 1);
    preload(lbIndex - 1);
  }

  if (lb && typeof lb.showModal === 'function' && gallery) {
    lbImg.addEventListener('load', function () { lbImg.classList.remove('is-loading'); });
    lbImg.addEventListener('error', function () { lbImg.classList.remove('is-loading'); });

    gallery.addEventListener('click', function (e) {
      var link = e.target.closest('.g-link');
      if (!link) return;
      e.preventDefault();
      lbList = items.filter(inFilter).sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
      lbReturn = link;
      lb.showModal();
      root.classList.add('is-locked');
      showSlide(lbList.indexOf(link.closest('.g-item')));
    });

    $('.lb-close', lb).addEventListener('click', function () { lb.close(); });
    $('.lb-prev', lb).addEventListener('click', function () { showSlide(lbIndex - 1); });
    $('.lb-next', lb).addEventListener('click', function () { showSlide(lbIndex + 1); });

    lb.addEventListener('close', function () {
      root.classList.remove('is-locked');
      lbImg.removeAttribute('src');
      if (lbReturn) lbReturn.focus({ preventScroll: true });
    });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lb-stage')) lb.close();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); showSlide(lbIndex + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); showSlide(lbIndex - 1); }
    });

    // Swipe between photos on touch screens
    var stage = $('.lb-stage', lb);
    var startX = 0, startY = 0, tracking = false;
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) showSlide(lbIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Enquiry form → WhatsApp
     ------------------------------------------------------------------ */
  var form = document.getElementById('enquiry-form');
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function formatDate(iso) {
    var parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return parseInt(parts[2], 10) + ' ' + MONTHS[parseInt(parts[1], 10) - 1] + ' ' + parts[0];
  }

  if (form) {
    // Tuck the mobile contact bar away while typing, so it never sits over
    // the on-screen keyboard or the field being filled in.
    var typingTimer;
    form.addEventListener('focusin', function (e) {
      if (!e.target.matches('input, select, textarea')) return;
      clearTimeout(typingTimer);
      root.classList.add('is-typing');
    });
    form.addEventListener('focusout', function () {
      clearTimeout(typingTimer);
      typingTimer = setTimeout(function () {
        if (!form.contains(document.activeElement) || !document.activeElement.matches('input, select, textarea')) {
          root.classList.remove('is-typing');
        }
      }, 120);
    });

    var status = $('.form-status', form);
    var dateInput = form.elements.date;
    if (dateInput) dateInput.min = todayISO();

    var rules = {
      name: function (v) { return v.trim().length >= 2 || 'Please enter your name.'; },
      phone: function (v) {
        var digits = v.replace(/\D/g, '');
        return (digits.length >= 10 && digits.length <= 13) || 'Please enter a valid phone number, for example 98765 43210.';
      },
      type: function (v) { return !!v || 'Please choose the type of event.'; },
      date: function (v) { return !v || v >= todayISO() || 'Please choose a date from today onwards.'; },
      details: function (v) { return v.trim().length >= 3 || 'Please tell us a little about your event.'; }
    };

    var validate = function (name) {
      var input = form.elements[name];
      var result = rules[name](input.value);
      var ok = result === true;
      var field = input.closest('.field');
      field.classList.toggle('has-error', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      var err = document.getElementById('e-' + name);
      if (err) err.textContent = ok ? '' : result;
      return ok;
    };

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      var revalidate = function () { if (input.closest('.field').classList.contains('has-error')) validate(name); };
      input.addEventListener('input', revalidate);
      input.addEventListener('change', revalidate);
      input.addEventListener('blur', function () { if (input.value) validate(name); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = Object.keys(rules).filter(function (name) { return !validate(name); });
      if (invalid.length) {
        form.elements[invalid[0]].focus();
        return;
      }

      var f = form.elements;
      var date = f.date.value ? formatDate(f.date.value) : 'Not decided yet';
      var location = f.location.value.trim() || 'Not decided yet';
      var message = [
        'Hello Yashwika Events!',
        '',
        'I would like to enquire about event decoration.',
        '',
        'Name: ' + f.name.value.trim(),
        'Phone: ' + f.phone.value.trim(),
        'Event Type: ' + f.type.value,
        'Event Date: ' + date,
        'Location: ' + location,
        '',
        'Event Details:',
        f.details.value.trim(),
        '',
        'Please contact me regarding this enquiry.',
        '',
        'Thank you!'
      ].join('\n');

      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message);
      var ua = navigator.userAgent || '';
      var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));

      if (isMobile) {
        window.location.href = url;
      } else {
        var win = window.open(url, '_blank');
        if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
        else window.location.href = url;
      }

      status.innerHTML = '';
      var text = document.createElement('span');
      text.textContent = 'WhatsApp is opening with your enquiry. Just tap send to share it with us. If it didn’t open, ';
      var link = document.createElement('a');
      link.className = 'text-link';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'continue to WhatsApp';
      status.appendChild(text);
      status.appendChild(link);
      status.appendChild(document.createTextNode('.'));
      status.hidden = false;
    });
  }

  /* ------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------ */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
