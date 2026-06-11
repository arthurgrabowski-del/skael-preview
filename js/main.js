/* ============================================================
   main.js — Re-Authoring der Webflow-Animationen (siehe ANIMATION-SPEC.md)
   Vanilla JS + GSAP/ScrollTrigger + Lenis + Swiper + SplitType
   ============================================================ */
(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ready = (fn) => (document.readyState !== 'loading')
    ? fn() : document.addEventListener('DOMContentLoaded', fn);

  // GSAP-Easing-Äquivalente (ANIMATION-SPEC Mapping)
  const EASE = { outExpo: 'expo.out', outSine: 'sine.out', outBack: 'back.out(1.7)' };

  /* AC Case-Carousel Daten (vor ready(), da deferred-Scripts ready() synchron auslösen) */
  /* Hinweis: Zahlen sind Beispielwerte – werden vor Launch durch echte Case-Daten ersetzt */
  const CASES = [
    { name:'Florian Griebel', cat:'Recruiting', link:'partner.skael.de/kontakt', tags:['Opener-Ads','Leadlisten','CRM-Setup'],
      desc:'Mit Opener-Ads, angereicherten Entscheider-Listen und einem sauberen CRM-Setup verdoppelte sein Team die Anwahlen pro Tag – bei gleichem Aufwand.',
      before:'25 000 €', after:'70 000 €', media:'images/case-solexus.png', portrait:'images/case-solexus.png',
      toplabel:'Recruiting · Personalvermittlung', big:'2×', biglabel:'Anwahlen pro Tag – gleiches Team', sub:'Bewerbungen für unter 2 € via Meta' },
    { name:'BZA Group', cat:'Dienstleistung', link:'bza-group.de', tags:['Positionierung','Ads','Tracking'],
      desc:'Schärfere Positionierung plus sauberes Reporting haben die Kundengewinnung vom Bauchgefühl in messbare Zahlen verwandelt.',
      before:'10 000 €', after:'45 000 €', media:'images/case-bza.png', portrait:'images/case-bza.png',
      toplabel:'Positionierung & Ads · Dienstleistung', big:'4,5×', biglabel:'Monatsumsatz in 8 Monaten', sub:'−44% Cost-per-Lead' },
    { name:'Maloum', cat:'Plattform', link:'maloum.com', tags:['Performance Ads','Funnel','Scaling'],
      desc:'Skalierbare Performance-Kampagnen und ein konsequent getesteter Funnel machen Wachstum planbar statt kampagnenabhängig.',
      before:'40 000 €', after:'160 000 €', media:'images/case-proflow.png', portrait:'images/case-proflow.png',
      toplabel:'Performance · Plattform', big:'4×', biglabel:'Wachstum in 12 Monaten', sub:'−38% Cost-per-Acquisition' },
    { name:'Rezensionsheld', cat:'Reputation', link:'rezensionsheld.de', tags:['Funnel','Automation','CRM'],
      desc:'Ein Pay-on-Success-Funnel mit automatisiertem Nachfassen verwandelt kalten Traffic in zahlende Kunden – ohne manuelles Hinterherlaufen.',
      before:'15 000 €', after:'55 000 €', media:'images/case-novaconsult.png', portrait:'images/case-novaconsult.png',
      toplabel:'Funnel & Automation · Reputation', big:'3,7×', biglabel:'Umsatzwachstum', sub:'80% weniger manuelles Follow-up' },
    { name:'FlexHome.Energy', cat:'Energie', link:'flexhome.energy', tags:['Lead-Flow','Ads','Sales'],
      desc:'Neukundengewinnung für PV-Projekte über planbare Ads und qualifizierte Erstgespräche statt teurer Messe-Leads.',
      before:'30 000 €', after:'110 000 €', media:'images/case-wilmering.png', portrait:'images/case-wilmering.png',
      toplabel:'Lead-System · Energie', big:'3,6×', biglabel:'mehr qualifizierte Erstgespräche', sub:'−51% Cost-per-Lead' },
    { name:'Simply Connect', cat:'B2B Services', link:'simply-connect.de', tags:['Outbound','Leadlisten','CRM'],
      desc:'Cold Outreach auf verifizierte Entscheider-Listen füllt die Pipeline jeden Monat aufs Neue – ohne Abhängigkeit von Empfehlungen.',
      before:'20 000 €', after:'65 000 €', media:'images/case-solexus.png', portrait:'images/case-solexus.png',
      toplabel:'Outbound · B2B Services', big:'30+', biglabel:'Entscheider-Termine pro Monat', sub:'Jeder Kontakt verifiziert' }
  ];

  ready(function () {
    if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    initLenis();
    initNavbar();
    initMarqueeHide();
    initHeroLoad();
    initBlurText();
    initReveals();
    initScrubWords();
    initLoopingWords();
    initClouds();
    initHeroVideoFloat();
    initDragCursor();
    initDecDots();
    initAccordion();
    initCounters();
    initSwipers();
    initTabs();
    initNotifications();
    initBeforeAfter();
    initMultistep();
    initCaseCarousel();
    initTestimonialsAC();
    initServicesScroll();
    initTeamSlider();
    initApiExplorer();
    // Trigger-Positionen neu berechnen, sobald Bilder/Fonts fertig geladen sind.
    if (window.ScrollTrigger) {
      window.addEventListener('load', () => ScrollTrigger.refresh());
    }
  });

  /* ---------- B14→Lenis: Smooth-Scroll (Feel ~0.8s, GSAP-kompatibel) ---------- */
  function initLenis() {
    if (reduce || typeof Lenis === 'undefined') return;
    const lenis = new Lenis({ lerp: 0.16, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    // Lenis genau EINMAL pro Frame treiben: via gsap.ticker wenn GSAP da ist, sonst eigener RAF-Loop.
    if (window.gsap) {
      if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    // Anchor-Links sanft scrollen
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id.length > 1) {
          const t = document.querySelector(id);
          if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); }
        }
      });
    });
  }

  /* ---------- Navbar Burger-Toggle ---------- */
  function initNavbar() {
    const btn = document.querySelector('.menu-button');
    const menu = document.querySelector('.nav-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      menu.classList.toggle('is-open', !open);
    });
  }

  /* ---------- B4: Header-Marquee Hide >100px ---------- */
  function initMarqueeHide() {
    const bar = document.querySelector('.header-marquee-wrapper');
    if (!bar) return;
    const onScroll = () => bar.classList.toggle('header-marquee-hidden', window.scrollY > 100);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- A2: Hero Page-Load (translateY + blur + opacity, gestaffelt) ---------- */
  function initHeroLoad() {
    const els = document.querySelectorAll('[data-hero-load]');
    if (!els.length) return;
    if (reduce || !window.gsap) { els.forEach(e => e.style.opacity = 1); return; }
    gsap.set(els, { y: 20, filter: 'blur(10px)', opacity: 0 });
    gsap.to(els, {
      y: 0, filter: 'blur(0px)', opacity: 1, duration: 0.6,
      ease: EASE.outSine, stagger: 0.2, delay: 0.1
    });
  }

  /* ---------- B1: Hero-Headline Blur-Text (Wort-Stagger 150ms) ---------- */
  function initBlurText() {
    const el = document.querySelector('[data-blur-text]');
    if (!el) return;
    if (reduce) { el.style.opacity = 1; return; }
    // Text in Wort-Spans zerlegen, dabei bestehende <span> (italic-span) erhalten
    const words = [];
    el.querySelectorAll('br').forEach(b => b.replaceWith(' '));
    const frag = document.createDocumentFragment();
    function wrap(node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(tok => {
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); }
          else if (tok.length) {
            const w = document.createElement('span'); w.className = 'blur-word'; w.textContent = tok;
            frag.appendChild(w); words.push(w);
          }
        });
      } else if (node.nodeType === 1) {
        node.classList.add('blur-word'); frag.appendChild(node); words.push(node);
      }
    }
    Array.from(el.childNodes).forEach(wrap);
    el.innerHTML = ''; el.appendChild(frag);
    words.forEach((w, i) => {
      w.style.cssText += ';display:inline-block;filter:blur(10px);opacity:0;transform:translateY(20px);transition:all .6s ease;transition-delay:' + (i * 0.15) + 's';
    });
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          el.style.opacity = 1;
          words.forEach(w => { w.style.filter = 'blur(0px)'; w.style.opacity = 1; w.style.transform = 'translateY(0)'; });
          obs.disconnect();
        }
      });
    }, { threshold: 0.1 });
    setTimeout(() => io.observe(el), 100);
  }

  /* ---------- A1/A3: Scroll-into-view Reveal (opacity + translateY 80px, outExpo) ---------- */
  function initReveals() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (reduce || !window.gsap) { els.forEach(e => e.style.opacity = 1); return; }
    els.forEach(el => {
      gsap.set(el, { opacity: 0, y: 80 });
      ScrollTrigger.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: () => {
          gsap.to(el, { opacity: 1, duration: 0.5 });
          gsap.to(el, { y: 0, duration: 1.2, ease: EASE.outExpo });
        }
      });
    });
  }

  /* ---------- B2: scrub-each-word (GSAP ScrollTrigger scrub) ---------- */
  function initScrubWords() {
    const els = document.querySelectorAll('[data-scrub-words]');
    if (!els.length || !window.gsap || typeof SplitType === 'undefined') {
      els.forEach(e => e.style.opacity = 1); return;
    }
    els.forEach(el => {
      el.style.opacity = 1;
      if (reduce) return;
      const split = new SplitType(el, { types: 'words' });
      gsap.set(el, { opacity: 1 });
      gsap.from(split.words, {
        opacity: 0.2, duration: 0.2, ease: 'power1.out',
        stagger: { each: 0.4 },
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom 40%', scrub: true }
      });
    });
  }

  /* ---------- Looping-Words: Viewfinder-Frame (1:1 aus Export) ---------- */
  function initLoopingWords() {
    const frame = document.querySelector('.frame-text');
    const list = document.querySelector('[data-looping-words-list]');
    if (!frame || !list || !window.gsap) return;
    let index = 0;
    const measurer = document.createElement('div');
    Object.assign(measurer.style, {
      position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', pointerEvents: 'none'
    });
    document.body.appendChild(measurer);
    function measureWidthFor(h2) {
      const cs = getComputedStyle(h2);
      measurer.style.fontFamily = cs.fontFamily;
      measurer.style.fontSize = cs.fontSize;
      measurer.style.fontWeight = cs.fontWeight;
      measurer.style.letterSpacing = cs.letterSpacing;
      measurer.style.fontStyle = cs.fontStyle;
      measurer.style.lineHeight = cs.lineHeight;
      measurer.innerHTML = h2.innerHTML;
      return measurer.getBoundingClientRect().width;
    }
    function framePadding() {
      const cs = getComputedStyle(frame);
      return parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    }
    function updateFrameToCurrentWord() {
      const w = measureWidthFor(list.children[0].querySelector('h2'));
      frame.style.width = (w + framePadding()) + 'px';
    }
    updateFrameToCurrentWord();
    if (reduce) return;
    function move() {
      const currentLi = list.children[0];
      const nextH2 = list.children[1].querySelector('h2');
      gsap.to(currentLi, { opacity: 0, duration: 0.05, ease: 'power1.out' });
      const targetWidth = measureWidthFor(nextH2) + framePadding();
      gsap.to(frame, { width: targetWidth + 'px', duration: 0.45, ease: 'expo.out' });
      gsap.to(list, {
        yPercent: -(index + 1) * (100 / list.children.length),
        duration: 0.45, ease: 'power1.out',
        onComplete() {
          currentLi.style.opacity = 1;
          list.appendChild(currentLi);
          gsap.set(list, { yPercent: -(index * (100 / list.children.length)) });
        }
      });
    }
    setInterval(move, 2000);
  }

  /* ---------- A7/A8: Hero-Clouds Parallax ---------- */
  function initClouds() {
    const l = document.querySelector('.l-cloud-hero');
    const r = document.querySelector('.r-cloud-hero');
    const hero = document.querySelector('.hero-section-white');
    if (!l || !r || !hero || reduce || !window.gsap) return;
    gsap.set(l, { xPercent: -30 }); gsap.set(r, { xPercent: 30 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    tl.to(l, { xPercent: 0, ease: 'none' }, 0)
      .to(r, { xPercent: 0, ease: 'none' }, 0);
  }

  /* ---------- A6: Hero-Video Scale-on-Scroll (Pin-and-Grow) ---------- */
  function initHeroVideoFloat() {
    const v = document.querySelector('[data-hero-video] .hero-video');
    const wrap = document.querySelector('[data-hero-video]');
    if (!v || !wrap || !window.gsap) return;
    if (reduce || window.matchMedia('(max-width:991px)').matches) { gsap.set(v, { scale: 1 }); return; }
    gsap.set(v, { transformOrigin: 'center top' });
    gsap.fromTo(v, { scale: 0.55 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top 85%', end: 'top top', scrub: true }
    });
  }

  /* ---------- A8/A9: Drag-Cursor folgt Maus + Hover-Scale ---------- */
  function initDragCursor() {
    const wrap = document.querySelector('.drag-cursor-wrapper');
    const cursor = document.querySelector('.drag-cursor');
    const zone = document.querySelector('.my-carousel');
    if (!wrap || !cursor) return;
    if (window.matchMedia('(max-width:991px)').matches) return;
    let x = window.innerWidth / 2, y = window.innerHeight / 2, cx = x, cy = y;
    window.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    (function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      wrap.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
    if (zone && window.gsap) {
      zone.addEventListener('mouseenter', () => { wrap.style.opacity = 1; gsap.to(cursor, { scale: 1, duration: 0.5, ease: EASE.outBack }); });
      zone.addEventListener('mouseleave', () => { gsap.to(cursor, { scale: 0, duration: 0.5, ease: EASE.outBack, onComplete: () => wrap.style.opacity = 0 }); });
    }
  }

  /* ---------- B6: dec-dot Random Hover ---------- */
  function initDecDots() {
    const card = document.querySelector('.performance-inner.card-4');
    const dots = document.querySelectorAll('.dec-dot.hov-animate');
    if (!card || !dots.length) return;
    const rand = () => (Math.random() * 16 - 8).toFixed(1) + 'px';
    const scatter = () => dots.forEach(d => d.style.transform = `translate(${rand()},${rand()})`);
    scatter();
    card.addEventListener('mouseenter', () => dots.forEach(d => d.style.transform = 'translate(0,0)'));
    card.addEventListener('mouseleave', scatter);
  }

  /* ---------- B11: FAQ-Accordion ---------- */
  function initAccordion() {
    const items = document.querySelectorAll('[data-accordion-item]');
    if (!items.length) return;
    items.forEach(item => {
      const trigger = item.querySelector('[data-accordion-trigger]');
      const content = item.querySelector('[data-accordion-content]');
      if (!trigger || !content) return;
      trigger.addEventListener('click', () => {
        const open = item.classList.contains('is-open');
        items.forEach(o => { o.classList.remove('is-open'); const c = o.querySelector('[data-accordion-content]'); if (c) c.style.maxHeight = '0px'; const t = o.querySelector('[data-accordion-trigger]'); if (t) t.setAttribute('aria-expanded', 'false'); });
        if (!open) { item.classList.add('is-open'); content.style.maxHeight = content.scrollHeight + 'px'; trigger.setAttribute('aria-expanded', 'true'); }
      });
    });
  }

  /* ---------- B3: Animated Counter (DE-Lokalisierung) ---------- */
  function initCounters() {
    const els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    const fmt = (n, dec) => n.toLocaleString('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduce) { els.forEach(el => { const end = parseFloat(el.getAttribute('data-count')); const dec = (String(el.getAttribute('data-count')).split('.')[1] || '').length; el.textContent = fmt(end, dec); }); return; }
    const run = (el) => {
      const end = parseFloat(el.getAttribute('data-count'));
      const dec = (String(el.getAttribute('data-count')).split('.')[1] || '').length;
      const dur = 1000; const t0 = performance.now();
      (function step(now) {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = fmt(end * p, dec);
        if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(end, dec);
      })(t0);
    };
    const io = new IntersectionObserver((ents, obs) => ents.forEach(e => { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } }), { threshold: 0.4 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- B12: Swiper-Instanzen ---------- */
  function initSwipers() {
    if (typeof Swiper === 'undefined') return;
    if (document.querySelector('.swiper.timeline')) {
      new Swiper('.swiper.timeline', {
        loop: true, centerInsufficientSlides: true, spaceBetween: 16,
        slidesPerView: 1,
        breakpoints: { 768: { slidesPerView: 2, spaceBetween: 16 }, 991: { slidesPerView: 3, spaceBetween: 16 } },
        navigation: { nextEl: '.timeline-next', prevEl: '.timeline-prev' }
      });
    }
    if (document.querySelector('.swiper.testimonials-slider')) {
      new Swiper('.swiper.testimonials-slider', {
        slidesPerView: 1, spaceBetween: 16, loop: false,
        pagination: { el: '.swiper-t-pagination', clickable: true, bulletClass: 'swiper-t-pagination-bullet', bulletActiveClass: 'is-active' }
      });
    }
    if (document.querySelector('.my-carousel__swiper')) {
      const isMobile = window.matchMedia('(max-width:767px)').matches;
      if (isMobile) {
        new Swiper('.my-carousel__swiper', {
          loop: true, effect: 'slide', slidesPerView: 1.15, spaceBetween: 16,
          centeredSlides: true, grabCursor: true,
          navigation: { nextEl: '.my-carousel__control--next', prevEl: '.my-carousel__control--prev' }
        });
      } else {
        new Swiper('.my-carousel__swiper', {
          loop: true, effect: 'creative', slidesPerView: 3,
          centeredSlides: true, centeredSlidesBounds: true, grabCursor: true,
          breakpoints: { 768: { slidesPerView: 2 }, 992: { slidesPerView: 3 } },
          navigation: { nextEl: '.my-carousel__control--next', prevEl: '.my-carousel__control--prev' },
          creativeEffect: {
            perspective: true,
            limitProgress: 3,
            prev: { translate: ['-90%', '20%', -100], rotate: [0, 0, -20], origin: 'bottom' },
            next: { translate: ['90%', '20%', -100], rotate: [0, 0, 20], origin: 'bottom' }
          }
        });
      }
    }
  }

  /* ---------- A10: Notification-Stack (Section "Unser") ---------- */
  function initNotifications() {
    const wrapper = document.querySelector('.notification-wrapper');
    if (!wrapper) return;
    const cards = [...wrapper.querySelectorAll('.notification-card')];
    if (!cards.length) return;
    const delay = 2000;
    const offsetY = window.innerWidth <= 471 ? 3 : 8;
    let hasPlayed = false;
    function reset() {
      cards.forEach(c => { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; c.classList.remove('is-visible', 'is-stacked'); });
    }
    function runOnce() {
      if (hasPlayed) return;
      hasPlayed = true;
      reset();
      let index = 0;
      (function showNext() {
        const current = cards[index];
        if (!current) return;
        current.classList.add('is-visible');
        for (let i = 0; i < index; i++) {
          const prev = cards[i];
          prev.classList.add('is-stacked');
          const depth = index - i;
          prev.style.transform = `translateY(${depth * offsetY}px) scale(${1 - depth * 0.04})`;
          prev.style.zIndex = 10 - depth;
          prev.style.opacity = 1 - depth * 0.1;
        }
        index++;
        if (index < cards.length) setTimeout(showNext, delay);
      })();
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { setTimeout(runOnce, 1000); io.disconnect(); } });
    }, { threshold: 0.3 });
    io.observe(wrapper);
  }

  /* ---------- B13: Tab-Helper (Webflow-Tabs Ersatz) ---------- */
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(group => {
      const links = group.querySelectorAll('[data-tab-link]');
      const panes = group.querySelectorAll('[data-tab-pane]');
      if (!links.length) return;
      const activate = (i, animate) => {
        links.forEach((l, k) => l.classList.toggle('is-active', k === i));
        panes.forEach((p, k) => p.classList.toggle('is-active', k === i));
        if (animate && panes[i] && window.gsap && !reduce) {
          gsap.fromTo(panes[i], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
        }
      };
      links.forEach((l, i) => l.addEventListener('click', () => {
        activate(i, true);
        if (window.matchMedia('(max-width:991px)').matches) {
          setTimeout(() => { const y = l.getBoundingClientRect().top + window.scrollY - 80; (window.__lenis ? window.__lenis.scrollTo(y) : window.scrollTo({ top: y, behavior: 'smooth' })); }, 400);
        }
      }));
      activate(0);
    });
  }

  /* ---------- Before/After Toggle (4-Pillar) ---------- */
  function initBeforeAfter() {
    document.querySelectorAll('[data-ba-toggle]').forEach((root) => {
      const btns = root.querySelectorAll('[data-ba-btn]');
      const cols = root.querySelectorAll('.ac-ba__col');
      if (!btns.length) return;
      const set = (mode) => {
        btns.forEach((b) => b.classList.toggle('is-active', b.dataset.baBtn === mode));
        cols.forEach((c) => {
          const isAfter = c.classList.contains('is-after');
          const show = mode === 'all' || (mode === 'after' ? isAfter : !isAfter);
          c.style.display = show ? '' : 'none';
        });
      };
      btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.baBtn)));
      set('all');
    });
  }

  /* ---------- Multi-Step Buchungsformular ---------- */
  function initMultistep() {
    document.querySelectorAll('[data-multistep]').forEach((form) => {
      const steps = Array.from(form.querySelectorAll('.ac-form__step'));
      const dots = Array.from(form.querySelectorAll('.ac-form__dot'));
      const prevBtn = form.querySelector('[data-ms-prev]');
      const nextBtn = form.querySelector('[data-ms-next]');
      const submitBtn = form.querySelector('[data-ms-submit]');
      if (!steps.length) return;
      let i = 0;

      const render = () => {
        steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
        dots.forEach((d, k) => d.classList.toggle('is-active', k <= i));
        if (prevBtn) prevBtn.style.visibility = i === 0 ? 'hidden' : 'visible';
        const last = i === steps.length - 1;
        if (nextBtn) nextBtn.style.display = last ? 'none' : '';
        if (submitBtn) submitBtn.style.display = last ? '' : 'none';
      };

      // Radio-Karten visuell markieren + auto-advance
      steps.forEach((step) => {
        step.querySelectorAll('.ac-opt').forEach((opt) => {
          const input = opt.querySelector('input');
          opt.addEventListener('click', () => {
            if (input) input.checked = true;
            step.querySelectorAll('.ac-opt').forEach((o) => o.classList.toggle('is-checked', o === opt));
            if (i < steps.length - 1) setTimeout(() => { i++; render(); }, 220);
          });
        });
      });

      if (nextBtn) nextBtn.addEventListener('click', () => { if (i < steps.length - 1) { i++; render(); } });
      if (prevBtn) prevBtn.addEventListener('click', () => { if (i > 0) { i--; render(); } });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        window.location.href = 'https://partner.skael.de/kontakt';
      });
      render();
    });
  }

  /* ---------- AC Case-Carousel (Media + Center-Card + Spine-Tabs) ---------- */
  function initCaseCarousel() {
    const root = document.querySelector('[data-cs-carousel]');
    if (!root) return;
    const sec = root.closest('section');
    const q = (s) => root.querySelector(s) || sec.querySelector(s);
    const media = q('[data-cs-media]'), bar = q('[data-cs-bar]'), name = q('[data-cs-name]');
    const cat = q('[data-cs-cat]'), linktxt = q('[data-cs-linktxt]'), desc = q('[data-cs-desc]');
    const tags = q('[data-cs-tags]'), before = q('[data-cs-before]'), after = q('[data-cs-after]');
    const spines = q('[data-cs-spines]'), idxEl = q('[data-cs-idx]'), totalEl = q('[data-cs-total]');
    const nextBtn = q('[data-cs-next]');
    const toplabel = q('[data-cs-toplabel]'), big = q('[data-cs-big]'), biglabel = q('[data-cs-biglabel]'), subm = q('[data-cs-sub]');
    const N = CASES.length;
    let active = 0;
    if (totalEl) totalEl.textContent = N;

    const renderMain = () => {
      const c = CASES[active];
      if (media) { media.src = c.media; media.alt = c.name; }
      if (toplabel) toplabel.textContent = c.toplabel || '';
      if (big) big.textContent = c.big || '';
      if (biglabel) biglabel.textContent = c.biglabel || '';
      if (subm) subm.textContent = c.sub || '';
      if (name) name.textContent = c.name;
      if (cat) cat.textContent = c.cat;
      if (linktxt) linktxt.textContent = c.link;
      if (desc) desc.textContent = c.desc;
      if (before) before.textContent = c.before;
      if (after) after.textContent = c.after;
      if (idxEl) idxEl.textContent = active + 1;
      if (bar) bar.style.width = ((active + 1) / N * 100) + '%';
      if (tags) tags.innerHTML = c.tags.map((t) => '<span>' + t + '</span>').join('');
      if (window.gsap && !reduce) {
        gsap.fromTo(q('.ac-cs__card'), { opacity: 0.4, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
      }
    };
    const renderSpines = () => {
      if (!spines) return;
      spines.innerHTML = '';
      for (let k = 1; k < N; k++) {
        const i = (active + k) % N;
        const c = CASES[i];
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'ac-cs__spine';
        el.innerHTML = '<img src="' + c.portrait + '" alt=""><span>' + c.name + '</span>';
        el.addEventListener('click', () => { active = i; renderMain(); renderSpines(); });
        spines.appendChild(el);
      }
    };
    if (nextBtn) nextBtn.addEventListener('click', () => { active = (active + 1) % N; renderMain(); renderSpines(); });
    renderMain();
    renderSpines();
  }

  /* ---------- AC Kundenstimmen (Swiper + Fraction-Counter + Arrows) ---------- */
  function initTestimonialsAC() {
    const el = document.querySelector('.ac-ts__swiper');
    if (!el || typeof Swiper === 'undefined') return;
    const countCur = document.querySelector('[data-ts-cur]');
    const total = el.querySelectorAll('.swiper-slide').length;
    const totEl = document.querySelector('[data-ts-total]');
    if (totEl) totEl.textContent = String(total).padStart(2, '0');
    const sw = new Swiper(el, {
      slidesPerView: 1.1, spaceBetween: 16, grabCursor: true,
      breakpoints: { 600: { slidesPerView: 2.2 }, 992: { slidesPerView: 3.2 } },
      navigation: { nextEl: '[data-ts-next]', prevEl: '[data-ts-prev]' }
    });
    const upd = () => { if (countCur) countCur.textContent = String(sw.realIndex + 1).padStart(2, '0'); };
    sw.on('slideChange', upd); upd();
  }

  /* ---------- AC Dienstleistungen (pinned scroll progression) ---------- */
  function initServicesScroll() {
    const sec = document.querySelector('[data-dl]');
    if (!sec) return;
    const items = sec.querySelectorAll('[data-dl-item]');
    const bar = sec.querySelector('[data-dl-bar]');
    const count = sec.querySelector('[data-dl-count]');
    const count2 = sec.querySelector('[data-dl-count2]');
    const vizzes = sec.querySelectorAll('[data-dl-viz]');
    const n = items.length;
    if (!n) return;
    let cur = -1;
    const setActive = (idx) => {
      idx = Math.max(0, Math.min(n - 1, idx));
      if (idx === cur) return;
      cur = idx;
      items.forEach((it, k) => it.classList.toggle('is-active', k === idx));
      vizzes.forEach((v, k) => v.classList.toggle('is-active', k === idx));
      const label = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      if (count) count.textContent = label;
      if (count2) count2.textContent = label;
      if (bar) bar.style.width = ((idx + 1) / n * 100) + '%';
    };
    if (reduce || !window.gsap || !window.ScrollTrigger || window.matchMedia('(max-width:991px)').matches) {
      setActive(0);
      // Klick-Fallback ohne Scroll-Pin
      items.forEach((it, k) => it.addEventListener('click', () => setActive(k)));
      return;
    }
    setActive(0);
    // Kein GSAP-Pin mehr: Die Sektion ist 520vh hoch, der Inhalt klebt via CSS-Sticky.
    // ScrollTrigger liest nur noch den Fortschritt und schaltet die Schritte.
    ScrollTrigger.create({
      trigger: sec,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => { setActive(Math.min(n - 1, Math.floor(self.progress * n))); }
    });
  }

  /* ---------- Team-Slider ---------- */
  function initTeamSlider() {
    const el = document.querySelector('.ac-team__swiper');
    if (!el || typeof Swiper === 'undefined') return;
    const sw = new Swiper(el, {
      slidesPerView: 1.08,
      spaceBetween: 16,
      grabCursor: true,
      breakpoints: {
        600: { slidesPerView: 2, spaceBetween: 20 },
        992: { slidesPerView: 3, spaceBetween: 24 }
      }
    });
    const cur = document.querySelector('[data-team-cur]');
    const prev = document.querySelector('[data-team-prev]');
    const next = document.querySelector('[data-team-next]');
    const upd = () => { if (cur) cur.textContent = String(sw.activeIndex + 1).padStart(2, '0'); };
    if (prev) prev.addEventListener('click', () => sw.slidePrev());
    if (next) next.addEventListener('click', () => sw.slideNext());
    sw.on('slideChange', upd);
    upd();
  }


  /* ---------- API-Seite: Endpoint-Explorer-Tabs ---------- */
  function initApiExplorer() {
    const root = document.querySelector('[data-api-ex]');
    if (!root) return;
    const tabs = root.querySelectorAll('[data-ex-tab]');
    const panes = root.querySelectorAll('[data-ex-pane]');
    tabs.forEach(t => t.addEventListener('click', () => {
      const key = t.getAttribute('data-ex-tab');
      tabs.forEach(x => x.classList.toggle('is-active', x === t));
      panes.forEach(p => p.classList.toggle('is-active', p.getAttribute('data-ex-pane') === key));
    }));
  }

})();