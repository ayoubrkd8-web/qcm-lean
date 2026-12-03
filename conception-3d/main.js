/* =========================================================
   REKA3D — interactions & motion design
   ========================================================= */
(function () {
  'use strict';

  /* ---------- CONFIGURATION (à personnaliser) ---------- */
  var CONTACT_EMAIL = 'contact@votre-domaine.fr';
  // Prix de départ HT (€) — à ajuster. Les prix "par pièce" sont multipliés par la complexité.
  var PRICING = {
    part: 15,                                   // modélisation 3D d'une pièce simple
    perPart: { plan: 10, dxf: 8, render: 15, fao: 25, tools: 10 },
    flat: { calc: 25, sim: 35 },                // une fois par projet (x complexité)
    complexity: { 1: 'simple', 1.8: 'moyenne', 3: 'complexe' },
    priority: 1.25,                             // option prioritaire
    quoteAbove: 400                             // au-delà : mention "sur devis"
  };

  /* Textes et prix propres à chaque page (pays / langue), injectés par site-src/build.py */
  var SITE = window.SITE || {};
  if (SITE.pricing) { PRICING.part = SITE.pricing.part; PRICING.perPart = SITE.pricing.perPart; PRICING.flat = SITE.pricing.flat; PRICING.quoteAbove = SITE.pricing.quoteAbove; }
  var T = SITE.t || {};
  T.steps = T.steps || ['ESQUISSE COTÉE', 'MODÈLE PARAMÉTRIQUE', 'RENDU PHOTORÉALISTE', 'SIMULATION'];
  T.estBig = T.estBig || 'Projet important : tarif dégressif sur devis';
  T.estDays = T.estDays || 'Délai précisé dans votre devis';
  T.cx = T.cx || PRICING.complexity;
  T.estLine = T.estLine || 'Estimation : {n} pièce(s), complexité {cx}';
  T.offer = T.offer || 'Offre : ';
  T.tax = T.tax || 'HT';
  T.svc = T.svc || { model: 'Modélisation 3D', plan: 'Mise en plan', dxf: 'DXF', render: 'Rendus', fao: 'Programmation FAO', calc: 'Calcul / simulation' };
  T.opt = T.opt || { plan: 'mise en plan', dxf: 'DXF', render: 'rendu', fao: 'programme FAO', tools: 'choix des outils', calc: 'note de calcul', sim: 'simulation', prio: 'prioritaire' };
  T.mail = T.mail || { subject: 'Demande de devis', name: 'Nom', email: 'E-mail', company: 'Société', services: 'Prestations', delay: 'Délai', tbd: 'à définir', attach: '(Pensez à joindre vos plans, photos ou fichiers 3D.)' };
  var RTL = document.documentElement.dir === 'rtl';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var hasGsap = !!(G && ST);
  var motion = hasGsap && !reduced;
  if (hasGsap) G.registerPlugin(ST);

  $('#year').textContent = new Date().getFullYear();
  $$('#contactMail').forEach(function (a) { a.href = 'mailto:' + CONTACT_EMAIL; a.textContent = CONTACT_EMAIL; });

  /* =========================================================
     3D
     ========================================================= */
  var hero = null, pipe = null;
  var hudRot = $('#hudRot'), hudTick = 0;
  if (window.Scene3D) {
    try {
      hero = Scene3D.initHero($('#hero3d'), {
        reduced: reduced,
        onFrame: function (deg) { if (++hudTick % 6 === 0) hudRot.textContent = deg.toFixed(1) + '°'; }
      });
      $('#heroVisual').classList.add('webgl-ok');
    } catch (e) { console.warn('Hero 3D indisponible', e); }
    try { pipe = Scene3D.initPipeline($('#pipe3d'), { reduced: reduced }); } catch (e) { console.warn('Pipeline 3D indisponible', e); }
  }
  // Captures de rendu pour les cartes "Livrables"
  setTimeout(function () {
    try {
      if (hero) { var u = hero.snapshot(); if (u) { var i = $('#snapRender'); i.src = u; i.hidden = false; } }
      if (pipe) { var f = pipe.snapshotFea(); if (f) { var j = $('#snapFea'); j.src = f; j.hidden = false; } }
    } catch (e) { console.warn(e); }
  }, 400);

  /* =========================================================
     Découpage des titres en mots
     ========================================================= */
  function splitWords(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var o = document.createElement('span'); o.className = 'split-word';
          var i = document.createElement('span'); i.textContent = part;
          o.appendChild(i); frag.appendChild(o);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) splitWords(node);
    });
  }
  $$('[data-split]').forEach(splitWords);

  /* =========================================================
     Révélations au scroll (IntersectionObserver + GSAP)
     ========================================================= */
  function onView(els, cb, opts) {
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { cb(els); return; }
    var io = new IntersectionObserver(function (entries) {
      var batch = [];
      entries.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) { batch.push(e.target); io.unobserve(e.target); }
      });
      if (batch.length) cb(batch);
    }, opts || { rootMargin: '0px 0px -12% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  if (motion) {
    var words = $$('[data-split]');
    words.forEach(function (h) { G.set($$('.split-word > span', h), { yPercent: 115, rotate: 5 }); });
    onView(words, function (b) {
      b.forEach(function (h) {
        G.to($$('.split-word > span', h), { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.05, ease: 'expo.out' });
      });
    });

    [['.reveal', 40, 0.08], ['.reveal-card', 70, 0.1], ['.reveal-extra', 30, 0.06], ['.reveal-price', 60, 0.12], ['.reveal-faq', 24, 0.06]].forEach(function (cfg) {
      var els = $$(cfg[0]);
      G.set(els, { y: cfg[1], opacity: 0 });
      onView(els, function (b) {
        G.to(b, { y: 0, opacity: 1, duration: 1.1, stagger: cfg[2], ease: 'power3.out', clearProps: 'transform' });
      });
    });
  }

  /* ---------- Tracés SVG animés ---------- */
  function prepDraw(svg) {
    var items = [];
    $$('path, circle, rect, line, polyline', svg).forEach(function (el) {
      if (el.getAttribute('stroke') === 'none' || el.closest('[stroke="none"]')) return;
      if (el.getAttribute('fill') && el.getAttribute('fill') !== 'none' && !el.getAttribute('stroke')) return;
      if (el.hasAttribute('stroke-dasharray') || (el.parentNode.getAttribute && el.parentNode.getAttribute('stroke-dasharray'))) { items.push({ el: el, fade: true }); return; }
      var len = 0;
      try { len = el.getTotalLength(); } catch (e) {}
      if (!len) return;
      el.style.strokeDasharray = len; el.style.strokeDashoffset = len;
      items.push({ el: el, len: len });
    });
    var texts = $$('text', svg);
    items.forEach(function (it) { if (it.fade) it.el.style.opacity = 0; });
    texts.forEach(function (t) { t.style.opacity = 0; });
    var lines = items.filter(function (i) { return !i.fade; }).map(function (i) { return i.el; });
    var fades = items.filter(function (i) { return i.fade; }).map(function (i) { return i.el; });
    return function play() {
      if (lines.length) G.to(lines, { strokeDashoffset: 0, duration: 1.6, stagger: 0.04, ease: 'power2.inOut' });
      if (fades.length) G.to(fades, { opacity: 1, duration: 1, delay: 0.6 });
      if (texts.length) G.to(texts, { opacity: 1, duration: 0.6, stagger: 0.05, delay: 1.1 });
    };
  }
  if (motion) {
    var drawSvgs = $$('svg.draw');
    var players = new Map();
    drawSvgs.forEach(function (s) { players.set(s, prepDraw(s)); });
    onView(drawSvgs, function (b) { b.forEach(function (s) { players.get(s)(); }); });
    // arbre de construction
    var treeRows = $$('#tree > div');
    G.set(treeRows, { opacity: 0, x: -14 });
    onView([$('#tree')], function () { G.to(treeRows, { opacity: 1, x: 0, stagger: 0.12, duration: 0.6, ease: 'power2.out' }); });
  }

  /* =========================================================
     Loader + intro du hero
     ========================================================= */
  var loader = $('#loader');
  function runCounters() {
    $$('[data-count]').forEach(function (el) {
      var target = +el.getAttribute('data-count');
      if (!motion) { el.textContent = target; return; }
      var o = { v: 0 };
      G.to(o, { v: target, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
    });
  }

  if (!motion) {
    root.classList.add('no-loader');
    runCounters();
  } else {
    var heroLines = $$('.hero-title .line > span');
    G.set(heroLines, { yPercent: 115 });
    G.set('.hero-fade', { opacity: 0, y: 30 });
    G.set('#heroVisual', { opacity: 0, scale: 0.86 });
    $$('[data-count]').forEach(function (el) { el.textContent = '0'; });

    var ring = $('#loaderRing'), pct = $('#loaderPct'), lp = { v: 0 };
    var CIRC = 2 * Math.PI * 54;
    ring.style.strokeDasharray = CIRC; ring.style.strokeDashoffset = CIRC;
    G.timeline()
      .to(lp, {
        v: 100, duration: window.innerWidth <= 760 ? 1 : 1.5, ease: 'power2.inOut',
        onUpdate: function () { pct.textContent = Math.round(lp.v); ring.style.strokeDashoffset = CIRC * (1 - lp.v / 100); }
      })
      .to('.loader svg', { rotate: 90, scale: 0.6, opacity: 0, duration: 0.6, ease: 'power3.in' })
      .to('.loader-txt', { opacity: 0, y: -10, duration: 0.4 }, '<')
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.15')
      .add(function () { loader.style.display = 'none'; })
      .to(heroLines, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out' }, '-=0.55')
      .to('#heroVisual', { opacity: 1, scale: 1, duration: 1.6, ease: 'expo.out' }, '<0.1')
      .to('.hero-fade', { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }, '<0.2')
      .add(runCounters, '<0.3');

    if (hero) {
      hero.speedBoost = 7;
      G.to(hero, { speedBoost: 1, duration: 3.2, delay: 1.9, ease: 'power3.out' });
      G.from(hero.assembly.rotation, { y: -1.3, z: -0.6, duration: 2.6, delay: 1.9, ease: 'expo.out' });
    }
  }

  /* =========================================================
     Scroll : barre de progression, nav, hero, marquee
     ========================================================= */
  var nav = $('#nav');
  if (hasGsap) {
    G.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    ST.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        if (root.classList.contains('menu-open')) return;
        nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 400);
      }
    });
  }

  if (motion) {
    // sortie du hero
    ST.create({
      trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: function (s) {
        if (hero) { hero.camera.position.z = 12.5 + s.progress * 5; }
      }
    });
    G.to('.hero-left', { y: -90, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // footer
    G.fromTo('#footerBig', { xPercent: 10 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  // Marquee (vitesse liée au scroll)
  var track = $('#marqueeTrack');
  track.appendChild(track.firstElementChild.cloneNode(true));
  if (motion) {
    var mq = G.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    var dir = 1;
    ST.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var v = self.getVelocity();
        dir = self.direction;
        G.to(mq, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 7)), duration: 0.2, overwrite: true });
        G.to(mq, { timeScale: dir, duration: 1.2, delay: 0.2, ease: 'power2.out' });
      }
    });
  } else if (!reduced) {
    track.style.animation = 'marq 38s linear infinite';
  }

  /* =========================================================
     Section pipeline : changement de mode 3D au scroll
     ========================================================= */
  var STEP_NAMES = T.steps;
  var steps = $$('.pipe-step'), ind = $$('#pipeInd i');
  function activateStep(i) {
    steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    ind.forEach(function (d, k) { d.classList.toggle('on', k <= i); });
    $('#pipeStepNum').textContent = '0' + (i + 1);
    $('#pipeStepName').textContent = STEP_NAMES[i];
    $('#feaLegend').classList.toggle('on', i === 3);
    $('#feaResult').classList.toggle('on', i === 3);
    if (pipe) pipe.setMode(i);
  }
  activateStep(0);
  if ('IntersectionObserver' in window) {
    var stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) activateStep(+e.target.getAttribute('data-step')); });
    }, { rootMargin: window.innerWidth <= 760 ? '-70% 0px -28% 0px' : '-48% 0px -48% 0px' });
    steps.forEach(function (s) { stepIO.observe(s); });
  }
  if (hasGsap && pipe) {
    ST.create({ trigger: '.pipeline', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { pipe.setScroll(s.progress); } });
  }

  /* =========================================================
     Galerie horizontale épinglée
     ========================================================= */
  var hs = $('#hscroll'), hsTrack = $('#hsTrack'), hsBar = $('#hsBar');
  function hsDist() { return Math.max(0, hsTrack.scrollWidth - window.innerWidth); }
  if (motion) {
    var mm = G.matchMedia();
    mm.add('(min-width: 761px)', function () {
      G.to(hsTrack, {
        x: function () { return -hsDist(); },
        ease: 'none',
        scrollTrigger: {
          trigger: '#hsPin', start: 'center center', end: function () { return '+=' + hsDist(); },
          pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (s) { hsBar.style.transform = 'scaleX(' + s.progress + ')'; }
        }
      });
    });
    mm.add('(max-width: 760px)', function () {
      hs.classList.add('is-native');
      return function () { hs.classList.remove('is-native'); };
    });
  } else {
    hs.classList.add('is-native');
    hs.style.overflowX = 'auto';
  }
  hs.addEventListener('scroll', function () {
    var max = hs.scrollWidth - hs.clientWidth;
    if (max > 0) hsBar.style.transform = 'scaleX(' + (hs.scrollLeft / max) + ')';
  }, { passive: true });

  /* =========================================================
     Processus : ligne de progression
     ========================================================= */
  var psteps = $$('.pstep');
  if (hasGsap && !reduced) {
    G.to('#processLine', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#process', start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } });
    psteps.forEach(function (p) {
      ST.create({ trigger: p, start: 'top 62%', onEnter: function () { p.classList.add('is-on'); }, onLeaveBack: function () { p.classList.remove('is-on'); } });
    });
  } else {
    $('#processLine').style.transform = 'scaleY(1)';
    psteps.forEach(function (p) { p.classList.add('is-on'); });
  }

  /* =========================================================
     Micro-interactions : curseur, cartes 3D, boutons magnétiques
     ========================================================= */
  if (fine) {
    root.classList.add('has-cursor');
    var cur = $('#cursor'), coord = $('#cursorCoord');
    var pos = { x: -100, y: -100 }, cpos = { x: -100, y: -100 };
    window.addEventListener('pointermove', function (e) {
      pos.x = e.clientX; pos.y = e.clientY;
      coord.textContent = 'X ' + ((e.clientX - window.innerWidth / 2) / 4).toFixed(2) + ' · Y ' + ((window.innerHeight / 2 - e.clientY) / 4).toFixed(2);
    }, { passive: true });
    (function tick() {
      cpos.x += (pos.x - cpos.x) * 0.35; cpos.y += (pos.y - cpos.y) * 0.35;
      cur.style.transform = 'translate3d(' + cpos.x + 'px,' + cpos.y + 'px,0)';
      requestAnimationFrame(tick);
    })();
    document.addEventListener('pointerover', function (e) {
      cur.classList.toggle('is-hover', !!e.target.closest('a, button, .chip, input[type=range], .faq-q'));
    });
    document.addEventListener('pointerleave', function () { cur.style.opacity = 0; });
    document.addEventListener('pointerenter', function () { cur.style.opacity = 1; });
  }

  if (fine && motion) {
    $$('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
        G.to(card, { rotateY: (px - 0.5) * 7, rotateX: -(py - 0.5) * 7, transformPerspective: 1000, duration: 0.6, ease: 'power2.out' });
      });
      card.addEventListener('pointerleave', function () { G.to(card, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' }); });
    });
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        G.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: 'power3.out' });
      });
      b.addEventListener('pointerleave', function () { G.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }); });
    });
  }

  /* =========================================================
     Menu mobile
     ========================================================= */
  var burger = $('#burger');
  burger.addEventListener('click', function () {
    var open = root.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    nav.classList.remove('is-hidden');
    if (open && motion) G.fromTo('#mobileMenu a', { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.8, delay: 0.2, ease: 'expo.out' });
  });
  $$('#mobileMenu a').forEach(function (a) { a.addEventListener('click', function () { root.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }); });

  /* =========================================================
     Estimateur de prix
     ========================================================= */
  var estParts = $('#estParts'), estCx = $('#estCx'), estOpts = $('#estOpts');
  var cx = 1, shown = { lo: 0, hi: 0 };
  var CUR = document.body.getAttribute('data-currency') || '€', RATE = +document.body.getAttribute('data-rate') || 1;
  function fmt(n) { return Math.round(n).toLocaleString(SITE.locale || 'fr-FR'); }
  function estimate() {
    var n = +estParts.value;
    $('#estPartsVal').textContent = n;
    estParts.style.setProperty('--p', ((n - 1) / (estParts.max - 1) * 100) + '%');
    var unit = PRICING.part, flat = 0, prio = false;
    $$('input', estOpts).forEach(function (c) {
      if (!c.checked) return;
      if (c.value === 'prio') prio = true;
      else if (PRICING.perPart[c.value]) unit += PRICING.perPart[c.value];
      else if (PRICING.flat[c.value]) flat += PRICING.flat[c.value];
    });
    var total = unit * cx * Math.pow(n, 0.85) + flat * cx;   // dégressif avec le nombre de pièces
    if (prio) total *= PRICING.priority;
    total *= RATE;                                        // conversion dans la devise de la page
    var step = SITE.step || 5 * RATE, lo = Math.max(step, Math.round(total * 0.9 / step) * step), hi = Math.max(lo + step, Math.round(total * 1.2 / step) * step);
    $('#estDays').textContent = hi > PRICING.quoteAbove * RATE ? T.estBig : T.estDays;
    if (motion) {
      G.to(shown, { lo: lo, hi: hi, duration: 0.6, ease: 'power3.out', overwrite: true, onUpdate: function () { $('#estLow').textContent = fmt(shown.lo); $('#estHigh').textContent = fmt(shown.hi); } });
    } else { $('#estLow').textContent = fmt(lo); $('#estHigh').textContent = fmt(hi); }
    return { n: n, lo: lo, hi: hi };
  }
  estParts.addEventListener('input', estimate);
  estOpts.addEventListener('change', estimate);
  $$('button', estCx).forEach(function (b, i) {
    b.addEventListener('click', function () {
      cx = +b.getAttribute('data-v');
      $$('button', estCx).forEach(function (o) { o.classList.toggle('on', o === b); o.setAttribute('aria-checked', o === b); });
      $('.pill', estCx).style.transform = 'translateX(' + (RTL ? -i * 100 : i * 100) + '%)';
      estimate();
    });
  });
  estimate();

  // Pré-remplissage du formulaire depuis l'estimateur ou les offres
  var fMsg = $('#fMsg');
  function prefill(text, services) {
    if (!fMsg.value.trim()) fMsg.value = text; else if (fMsg.value.indexOf(text) < 0) fMsg.value = text + '\n\n' + fMsg.value;
    (services || []).forEach(function (s) { var c = $('#fServices input[value="' + s + '"]'); if (c) c.checked = true; });
  }
  $('#estCta').addEventListener('click', function () {
    var r = estimate(), opts = [], sv = [T.svc.model];
    var map = { plan: T.svc.plan, dxf: T.svc.dxf, render: T.svc.render, fao: T.svc.fao, calc: T.svc.calc, sim: T.svc.calc };
    var label = T.opt;
    $$('input:checked', estOpts).forEach(function (c) { opts.push(label[c.value]); if (map[c.value] && sv.indexOf(map[c.value]) < 0) sv.push(map[c.value]); });
    prefill(T.estLine.replace('{n}', r.n).replace('{cx}', T.cx[cx]) + (opts.length ? ', ' + opts.join(', ') : '') + ' → ' + fmt(r.lo) + '–' + fmt(r.hi) + ' ' + CUR + ' ' + T.tax + '.', sv);
  });
  $$('[data-offer]').forEach(function (b) {
    b.addEventListener('click', function () { prefill(T.offer + b.getAttribute('data-offer') + ' — '); });
  });

  /* =========================================================
     FAQ accordéon
     ========================================================= */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item), a = $('.faq-a', item);
    a.addEventListener('transitionend', function () { if (item.classList.contains('open')) a.style.height = 'auto'; });
    q.addEventListener('click', function () {
      var willOpen = !item.classList.contains('open');
      $$('.faq-item.open').forEach(function (o) {
        if (o === item) return;
        var oa = $('.faq-a', o); oa.style.height = oa.scrollHeight + 'px'; oa.offsetHeight; oa.style.height = '0px';
        o.classList.remove('open'); $('.faq-q', o).setAttribute('aria-expanded', false);
      });
      if (willOpen) { a.style.height = a.scrollHeight + 'px'; item.classList.add('open'); }
      else { a.style.height = a.scrollHeight + 'px'; a.offsetHeight; a.style.height = '0px'; item.classList.remove('open'); }
      q.setAttribute('aria-expanded', willOpen);
    });
  });

  /* =========================================================
     Formulaire de contact (mailto, sans serveur)
     ========================================================= */
  var form = $('#contactForm'), success = $('#formSuccess');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#fName'), mail = $('#fMail'), msg = $('#fMsg'), ok = true;
    [name, mail, msg].forEach(function (f) {
      var valid = f.value.trim() && (f !== mail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.style.borderColor = valid ? '' : '#ff4d4d';
      if (!valid) ok = false;
    });
    if (!ok) {
      if (motion) G.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
      return;
    }
    var services = $$('#fServices input:checked').map(function (c) { return c.value; });
    var M = T.mail, sep = SITE.lang === 'fr' || !SITE.lang ? ' : ' : ': ';
    var subject = M.subject + (services.length ? ' — ' + services.join(', ') : '');
    var body = [
      M.name + sep + name.value.trim(),
      M.email + sep + mail.value.trim(),
      $('#fCompany').value.trim() ? M.company + sep + $('#fCompany').value.trim() : null,
      M.services + sep + (services.join(', ') || M.tbd),
      M.delay + sep + $('#fDelay').value,
      '',
      msg.value.trim(),
      '',
      M.attach
    ].filter(function (l) { return l !== null; }).join('\n');
    window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    success.classList.add('on');
  });
  $('#formReset').addEventListener('click', function () { form.reset(); success.classList.remove('on'); });

  /* ---------- Recalcul après chargement des polices ---------- */
  if (hasGsap) {
    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }
})();
