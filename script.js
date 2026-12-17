/* Motion layer — GSAP 3.13 with ScrollTrigger and SplitText.
   Progressive enhancement only: without JS, without the CDN, or with
   prefers-reduced-motion, the page stays fully readable and static. */
// Language switch (KO · EN): land on the same section in the other language.
(function () {
  var onMain = !document.querySelector('.detail-hero');
  Array.prototype.forEach.call(document.querySelectorAll('.lang-switch a[hreflang]'), function (link) {
    link.addEventListener('click', function () {
      if (link.getAttribute('aria-current') === 'page') return;
      // The section whose top has passed 40% of the viewport, same rule as the nav highlight.
      // Main page: the nav's sections. Detail pages: any section with an id (e.g. #analysis).
      var hash = '';
      var ids = onMain
        ? Array.prototype.map.call(document.querySelectorAll('.nav-links a[href^="#"]'), function (a) { return a.getAttribute('href').slice(1); })
        : Array.prototype.map.call(document.querySelectorAll('main section[id]'), function (s) { return s.id; });
      ids.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) hash = '#' + id;
      });
      link.href = link.href.split('#')[0] + hash;
    });
  });
})();

// On-page contents for detail pages: a fixed rail on wide screens, chips under the hero otherwise.
(function () {
  var hero = document.querySelector('.detail-hero');
  if (!hero) return;
  var sections = Array.prototype.filter.call(document.querySelectorAll('main > section.section'), function (s) {
    return !s.classList.contains('detail-more') && s.querySelector('.sec-title');
  });
  if (sections.length < 3) return;
  var ko = document.documentElement.lang === 'ko';
  var items = sections.map(function (s) {
    var num = ((s.querySelector('.sec-num') || {}).textContent || '').trim();
    var label = ((s.querySelector('.sec-label') || {}).textContent || '').trim();
    if (!s.id) s.id = 'sec-' + num;
    return { id: s.id, num: num, label: label, el: s };
  });
  function build(cls) {
    var nav = document.createElement('nav');
    nav.className = cls;
    nav.setAttribute('aria-label', ko ? '목차' : 'On this page');
    var title = document.createElement('p');
    title.className = 'toc-title';
    title.textContent = ko ? '목차' : 'On this page';
    var ol = document.createElement('ol');
    items.forEach(function (it) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      var n = document.createElement('span');
      a.href = '#' + it.id;
      n.className = 'toc-num';
      n.textContent = it.num;
      a.appendChild(n);
      a.appendChild(document.createTextNode(it.label));
      li.appendChild(a);
      ol.appendChild(li);
    });
    if (cls === 'toc-rail') {
      var bar = document.createElement('span');
      bar.className = 'toc-progress';
      bar.setAttribute('aria-hidden', 'true');
      ol.appendChild(bar);
    }
    nav.appendChild(title);
    nav.appendChild(ol);
    return nav;
  }
  var rail = build('toc-rail');
  var chips = build('toc-inline');
  document.body.appendChild(rail);
  (hero.querySelector('.container') || hero).appendChild(chips);
  document.body.classList.add('has-toc');

  var railOl = rail.querySelector('ol');
  var progress = rail.querySelector('.toc-progress');
  var pager = document.querySelector('.detail-more');
  var links = [rail.querySelectorAll('a'), chips.querySelectorAll('a')];
  var queued = false;
  function update() {
    queued = false;
    var vh = window.innerHeight;
    var line = vh * 0.4;
    var current = -1;
    items.forEach(function (it, i) { if (it.el.getBoundingClientRect().top <= line) current = i; });
    links.forEach(function (list) {
      Array.prototype.forEach.call(list, function (a, i) {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
        a.classList.toggle('is-past', i < current);
      });
    });
    // Track runs from the first node to the last; the fill follows progress through the current section.
    var railLinks = links[0];
    if (railLinks.length && railLinks[0].offsetHeight) {
      var centers = Array.prototype.map.call(railLinks, function (a) { return a.offsetTop + a.offsetHeight / 2; });
      var c0 = centers[0], cN = centers[centers.length - 1];
      railOl.style.setProperty('--t0', c0 + 'px');
      railOl.style.setProperty('--th', (cN - c0) + 'px');
      var fill = 0;
      if (current >= 0) {
        fill = centers[current] - c0;
        if (current < items.length - 1) {
          var a0 = items[current].el.getBoundingClientRect().top;
          var a1 = items[current + 1].el.getBoundingClientRect().top;
          var f = Math.max(0, Math.min(1, (line - a0) / Math.max(1, a1 - a0)));
          fill += f * (centers[current + 1] - centers[current]);
        }
      }
      progress.style.height = fill + 'px';
    }
    // Show the rail once the hero has scrolled away; hide it only where it would overlap the pager cards.
    // The hero (and its photo) must be fully above the rail before it appears, so they never overlap.
    var pastHero = hero.getBoundingClientRect().bottom < rail.getBoundingClientRect().top - 16;
    var nearEnd = pager ? pager.getBoundingClientRect().top < rail.getBoundingClientRect().bottom + 48 : false;
    rail.classList.toggle('is-visible', pastHero && !nearEnd);
  }
  // Place the rail in the space between the content column and the window edge, a little right of centre (60:40).
  var layout = document.querySelector('main .sec-layout');
  function place() {
    if (!layout || !rail.offsetWidth) return;
    var edge = layout.getBoundingClientRect().right - parseFloat(getComputedStyle(layout).paddingRight);
    var free = document.documentElement.clientWidth - edge;
    rail.style.right = Math.max(16, Math.round((free - rail.offsetWidth) * 0.4)) + 'px';
  }
  function queue() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { place(); queue(); });
  place();
  update();
})();

(function () {
  'use strict';

  var root = document.documentElement;
  var reveal = function () { root.classList.remove('js-anim'); };

  if (!window.gsap || !window.ScrollTrigger) { reveal(); return; }

  var hasSplit = typeof window.SplitText !== 'undefined';
  gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Reveals use toggleActions 'play none none none' rather than `once: true`: a `once` trigger that
  // is already past its start on a mid-page load kills itself during the init refresh and GSAP throws.

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  // Split a heading into chars while keeping one clean accessible name on the heading itself.
  function splitHeadingChars(el, heading) {
    heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
    return SplitText.create(el, { type: 'words,chars', wordsClass: 'split', mask: 'words', aria: 'hidden' }).chars;
  }

  /* ---------- For everyone (not motion) ---------- */

  // Highlight the nav link of the section in view.
  $$('.nav-links a').forEach(function (link) {
    var target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    ScrollTrigger.create({
      trigger: target,
      start: 'top 40%',
      end: 'bottom 40%',
      onToggle: function (self) {
        link.classList.toggle('is-active', self.isActive);
        if (self.isActive) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    });
  });

  // Scroll progress + back-to-top where CSS scroll timelines are missing (Firefox, Safari).
  if (!(window.CSS && CSS.supports('animation-timeline: scroll()'))) {
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    gsap.fromTo('.to-top', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { start: 0, end: 400, scrub: true } });
  }

  /* ---------- Motion ---------- */

  function intro() {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } });
    var title = $('.hero-title');
    var lines = $$('.hero-title .line');

    tl.from('.nav', { yPercent: -100, autoAlpha: 0, duration: 0.9 }, 0);

    if (hasSplit) {
      tl.from(splitHeadingChars(lines, title), { yPercent: 115, duration: 1.15, stagger: 0.022 }, 0.15);
    } else {
      tl.from(lines, { y: 60, autoAlpha: 0, stagger: 0.1 }, 0.15);
    }

    tl.from(['.hero-sub', '.hero-desc'], { y: 24, autoAlpha: 0, stagger: 0.08 }, 0.7)
      .from('.hero-cta > *', { y: 18, autoAlpha: 0, stagger: 0.07 }, 0.85)
      .fromTo('.hero', { '--grid-opacity': 0 }, { '--grid-opacity': 1, duration: 2, ease: 'power2.out' }, 0.4);

    reveal();  // start states are applied; safe to drop the pre-hide class
    return tl;
  }

  // Intro for the highlight detail pages (projects/*.html).
  function detailIntro() {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.1 } });
    var title = $('.detail-title');
    var text = $('.detail-title-text');

    tl.from('.nav', { yPercent: -100, autoAlpha: 0, duration: 0.9 }, 0)
      .from(['.detail-hero .back-link', '.detail-hero .kicker'], { y: 14, autoAlpha: 0, stagger: 0.08 }, 0.1);
    if (hasSplit && text) {
      tl.from(splitHeadingChars(text, title), { yPercent: 115, stagger: 0.015 }, 0.2);
    } else {
      tl.from(title, { y: 40, autoAlpha: 0 }, 0.2);
    }
    tl.from('.detail-lede', { y: 20, autoAlpha: 0 }, 0.55);
    if ($('.detail-facts')) tl.from($$('.detail-facts > div'), { y: 16, autoAlpha: 0, stagger: 0.06 }, 0.7);
    if ($('.case-chips')) tl.from($$('.case-chips li'), { y: 10, autoAlpha: 0, stagger: 0.06 }, 0.45);
    if ($('.case-byline')) tl.from('.case-byline', { y: 12, autoAlpha: 0 }, 0.65);
    if ($('.stat-strip')) tl.from('.stat-strip', { y: 16, autoAlpha: 0 }, 0.7);
    if ($('.detail-hero .case-figure')) tl.from('.detail-hero .case-figure', { y: 40, autoAlpha: 0, duration: 1.3 }, 0.85);

    reveal();
    return tl;
  }

  function heroParallax() {
    var scrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero-title', { yPercent: -16, ease: 'none', scrollTrigger: scrub });
    gsap.to('.hero', { '--grid-shift': '120px', ease: 'none', scrollTrigger: Object.assign({}, scrub) });
  }

  function navAutoHide() {
    var nav = $('.nav');
    var hidden = false;
    var show = function (visible) {
      if (hidden === !visible) return;
      hidden = !visible;
      gsap.to(nav, { yPercent: visible ? 0 : -100, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
    };
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: function (self) { show(self.direction < 0 || self.scroll() < window.innerHeight * 0.5); }
    });
    nav.addEventListener('focusin', function () { show(true); });
  }

  function marquee() {
    var track = $('.marquee-track');
    if (!track) return;
    gsap.fromTo(track, { xPercent: 0 }, {
      xPercent: -33.333,
      ease: 'none',
      scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  }

  function sectionHeads() {
    $$('.sec-head').forEach(function (head) {
      var tl = gsap.timeline({
        defaults: { ease: 'expo.out', duration: 0.9 },
        scrollTrigger: { trigger: head, start: 'top 85%', toggleActions: 'play none none none' }
      });
      var rule = $('.sec-rule', head);
      var num = $('.sec-num', head);
      var label = $('.sec-label', head);
      var kicker = $('h2.kicker', head);
      var sub = $('.sec-sub', head);

      if (rule) tl.from(rule, { scaleX: 0, transformOrigin: '0 50%' }, 0);
      if (num) tl.from(num, { y: 10, autoAlpha: 0, duration: 0.6 }, 0.1);
      if (label && hasSplit) {
        tl.from(splitHeadingChars(label, label.closest('h2')), { yPercent: 110, stagger: 0.03 }, 0.1);
      } else if (label) {
        tl.from(label, { y: 30, autoAlpha: 0 }, 0.1);
      }
      if (kicker) tl.from(kicker, { x: -12, autoAlpha: 0 }, 0.1);
      if (sub) tl.from(sub, { y: 12, autoAlpha: 0, ease: 'power3.out' }, 0.3);
    });
  }

  function wordReveals() {
    ['.about-lead', '.contact-title'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      var st = { trigger: el, start: 'top 85%', toggleActions: 'play none none none' };
      if (hasSplit) {
        var words = SplitText.create(el, { type: 'words', wordsClass: 'split', mask: 'words', aria: 'none' }).words;
        gsap.from(words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.035, scrollTrigger: st });
      } else {
        gsap.from(el, { y: 30, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: st });
      }
    });
    if ($('#contact')) {
      gsap.from(['#contact .kicker', '.contact-sub'], {
        y: 14, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.15,
        scrollTrigger: { trigger: '#contact', start: 'top 80%', toggleActions: 'play none none none' }
      });
    }
    // Detail-page prose: paragraphs rise in as they enter.
    $$('.detail-prose p').forEach(function (p) {
      gsap.from(p, {
        y: 20, autoAlpha: 0, duration: 0.9, ease: 'expo.out',
        scrollTrigger: { trigger: p, start: 'top 88%', toggleActions: 'play none none none' }
      });
    });
  }

  // About portrait: the frame opens upward, the photo settles from a slight zoom, then the caption follows.
  function aboutPhoto() {
    var fig = $('.about-photo');
    if (!fig) return;
    gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 80%', toggleActions: 'play none none none' } })
      .fromTo($('.about-photo-frame', fig),
        { clipPath: 'inset(100% 0% 0% 0% round 8px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
      .from($('img', fig), { scale: 1.3, duration: 1.4, ease: 'expo.out' }, 0)
      .from($$('.about-caption > *', fig), { y: 12, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.8);
  }

  function cards() {
    var targets = $$('.work-grid > li, .skill-card, .degree, .cert, .project-card, .project-row, .contact-card, .feature, .pager-link, .code-window, .flow-step, .chart-card, .findings > li, .sec-body .case-figure, .result-head, .slide-grid figure, .agenda > li').filter(function (el) { return !el.closest('[data-project-archive]'); });
    gsap.set(targets, { y: 48, autoAlpha: 0 });
    ScrollTrigger.batch(targets, {
      start: 'top 90%',
      onEnter: function (batch) {
        gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: 0.1, overwrite: true, clearProps: 'transform' });
      }
    });

    $$('.skill-card').forEach(function (card) {
      gsap.from($$('li', card), {
        x: -10, autoAlpha: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05, delay: 0.25,
        scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' }
      });
    });

    // Big index numbers drift slightly against the scroll.
    if ($('.work-grid')) {
      gsap.fromTo('.work-num', { yPercent: 35 }, {
        yPercent: -35, ease: 'none',
        scrollTrigger: { trigger: '.work-grid', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    // Stacking highlight cards: each card eases back as the next one slides over it
    // (sticky offsets come from style.css: nav height + 32px + 16px per card).
    var stack = $$('.work-grid > li');
    stack.forEach(function (li, i) {
      var next = stack[i + 1];
      if (!next) return;
      gsap.to($('.work-card', li), {
        scale: 0.94,
        transformOrigin: '50% 0%',
        ease: 'none',
        scrollTrigger: {
          trigger: next,
          start: 'top bottom',
          end: function () { return 'top ' + (64 + 32 + (i + 1) * 16) + 'px'; },
          scrub: true
        }
      });
    });
  }

  function entries() {
    $$('.timeline').forEach(function (rail) {
      gsap.fromTo(rail, { '--rail': 0 }, {
        '--rail': 1, ease: 'none',
        scrollTrigger: { trigger: rail, start: 'top 80%', end: 'bottom 70%', scrub: 0.5 }
      });
    });

    $$('.entry').forEach(function (entry) {
      var tl = gsap.timeline({
        defaults: { ease: 'expo.out', duration: 1 },
        scrollTrigger: { trigger: entry, start: 'top 82%', toggleActions: 'play none none none' }
      });
      if (entry.closest('.timeline')) {
        tl.fromTo(entry, { '--dot': 0 }, { '--dot': 1, duration: 0.7, ease: 'back.out(3)' }, 0);
      }
      tl.from($('.entry-side', entry), { x: -28, autoAlpha: 0 }, 0)
        .from($('.entry-main', entry).children, { y: 28, autoAlpha: 0, stagger: 0.07 }, 0.08);
      var bullets = $$('.bullets li', entry);
      if (bullets.length) tl.from(bullets, { x: -14, autoAlpha: 0, stagger: 0.05, duration: 0.7 }, 0.3);
    });

    var activities = $$('.activities li');
    if (activities.length) {
      gsap.from(activities, {
        x: -16, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: '.activities', start: 'top 88%', toggleActions: 'play none none none' }
      });
    }
  }

  // Project card on the main page, plus steps / code window / results wherever they appear.
  function project() {
    var card = $('.project-card');
    if (card) {
      gsap.from('.rank', {
        scale: 0.6, autoAlpha: 0, filter: 'blur(16px)', duration: 1.4, ease: 'expo.out', clearProps: 'filter',
        scrollTrigger: { trigger: card, start: 'top 75%', toggleActions: 'play none none none' }
      });
      // Slow drift of the award panel's gradient.
      gsap.to('.project-side', { backgroundPosition: '100% 100%', duration: 7, ease: 'sine.inOut', repeat: -1, yoyo: true });
    }

    $$('.step').forEach(function (step) {
      gsap.timeline({
        defaults: { ease: 'expo.out', duration: 0.9 },
        scrollTrigger: { trigger: step, start: 'top 82%', toggleActions: 'play none none none' }
      })
        .fromTo(step, { '--dot': 0 }, { '--dot': 1, duration: 0.6, ease: 'back.out(3)' }, 0)
        .fromTo(step, { '--rail': 0 }, { '--rail': 1, duration: 1.2, ease: 'power2.inOut' }, 0.2)
        .from(step.children, { y: 20, autoAlpha: 0, stagger: 0.08 }, 0.05);
    });

    // Code window: wipe each line in, top to bottom.
    var code = $('.code-window code');
    if (code) {
      code.innerHTML = code.innerHTML.split('\n').map(function (line) {
        return '<span class="code-line">' + (line || ' ') + '</span>';
      }).join('');
      gsap.fromTo($$('.code-line', code), { clipPath: 'inset(0% 100% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.out', stagger: 0.12,
        scrollTrigger: { trigger: '.code-window', start: 'top 80%', toggleActions: 'play none none none' }
      });
    }

    if ($('.results')) {
      gsap.from('.results tbody tr', {
        x: 24, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: '.results', start: 'top 85%', toggleActions: 'play none none none' }
      });
    }
  }

  // Pointer-only niceties: magnetic hero buttons, tilt + spotlight on highlight cards.
  function hoverEffects() {
    $$('.hero-cta .btn').forEach(function (btn) {
      var x = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
      var y = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.3);
        y((e.clientY - r.top - r.height / 2) * 0.4);
      });
      btn.addEventListener('pointerleave', function () { x(0); y(0); });
    });

    $$('.work-card').forEach(function (card) {
      gsap.set(card, { transformPerspective: 900 });
      var rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        ry((px - 0.5) * 7);
        rx((0.5 - py) * 7);
      });
      card.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }

  // Wait briefly for web fonts so split text measures the real glyphs, but never block the page.
  var fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(function (resolve) { setTimeout(resolve, 1200); })
  ]);

  fontsReady.then(function () {
    var mm = gsap.matchMedia();
    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      pointer: '(hover: hover) and (pointer: fine)'
    }, function (context) {
      if (!context.conditions.motion) { reveal(); return; }

      var isDetail = !!$('.detail-hero');
      var tl = isDetail ? detailIntro() : intro();
      if (!isDetail) heroParallax();
      navAutoHide();
      marquee();
      sectionHeads();
      wordReveals();
      aboutPhoto();
      cards();
      entries();
      project();
      if (context.conditions.pointer) tl.eventCallback('onComplete', hoverEffects);
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  });
})();

// ---- Visit log (visits.l37837506.workers.dev) ----
// Open any page once with ?owner=1 to stop counting your own visits in that browser
// (?owner=0 turns counting back on).
;(function () {
  var ENDPOINT = 'https://visits.l37837506.workers.dev/hit';
  try {
    if (/[?&]owner=1\b/.test(location.search)) localStorage.setItem('cl-owner', '1');
    if (/[?&]owner=0\b/.test(location.search)) localStorage.removeItem('cl-owner');
    if (localStorage.getItem('cl-owner') === '1') return;
  } catch (e) { /* storage blocked: count the visit anyway */ }

  var data = JSON.stringify({
    page: location.pathname,
    referrer: document.referrer || '',
    lang: navigator.language || '',
    screen: window.screen ? screen.width + 'x' + screen.height : ''
  });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([data], { type: 'text/plain' }));
    } else {
      fetch(ENDPOINT, { method: 'POST', body: data, keepalive: true, mode: 'no-cors' });
    }
  } catch (e) { /* never break the page */ }
})();

// Project archive: keep all links readable when JavaScript is unavailable.
;(function () {
  var archive = document.querySelector('[data-project-archive]');
  var toolbar = document.querySelector('[data-project-toolbar]');
  if (!archive || !toolbar) return;
  var buttons = Array.prototype.slice.call(toolbar.querySelectorAll('[data-filter]'));
  var items = Array.prototype.slice.call(archive.querySelectorAll('[data-category]'));
  var count = toolbar.querySelector('.project-count');
  var ko = document.documentElement.lang === 'ko';
  function select(category) {
    var visible = 0;
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });
    items.forEach(function (item) {
      item.hidden = category !== 'all' && item.dataset.category !== category;
      if (!item.hidden) visible++;
    });
    count.textContent = ko ? visible + '개 프로젝트' : visible + (visible === 1 ? ' project' : ' projects');
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () { select(button.dataset.filter); });
  });
  toolbar.hidden = false;
})();
