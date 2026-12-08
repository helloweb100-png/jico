/* =========================================================
   JICO · «La forja digital» — script.js
   Única fuente del número de WhatsApp: la constante de abajo.
   Todo el movimiento es una mejora: sin JS (o con error) la página se ve completa.
   ========================================================= */
const WHATSAPP_NUMBER = '522491124601';

(() => {
  'use strict';

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const safe = (name, fn) => { try { fn(); } catch (e) { console.warn('[JICO]', name, e); } };
  const waUrl = t => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t)}`;

  let lenis = null;
  const scenes = [];
  const scene = (el, fn, sticky = false) => { if (el) scenes.push({ el, fn, sticky, last: -1 }); };
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  /* ---------- WhatsApp ---------- */
  function initWA() {
    const els = $$('[data-wa]');
    if (!WHATSAPP_NUMBER) { els.forEach(e => { e.hidden = true; }); return; }
    els.forEach(el => {
      el.href = waUrl(el.dataset.wa);
      el.target = '_blank';
      el.rel = 'noopener';
    });
  }

  /* ---------- cargador ---------- */
  function initLoader() {
    const l = $('#loader');
    if (!l) return;
    root.classList.add('lock');
    setTimeout(() => root.classList.remove('lock'), 2500);
    const count = $('.ld-count', l), txt = $('.ld-text', l);
    const msgs = ['CALIBRANDO SOPLETE…', 'CARGANDO PLANOS…', 'ARCO ENCENDIDO'];
    const t0 = performance.now(), DUR = 1900;
    let closed = false;
    if (window.anime) {
      try { window.anime({ targets: '.ld-plate', scale: [0.6, 1], opacity: [0, 1], duration: 700, easing: 'easeOutExpo' }); } catch (e) { /* opcional */ }
    }
    const close = () => {
      if (closed) return;
      closed = true;
      if (count) count.textContent = '100';
      if (txt) txt.textContent = msgs[2];
      l.classList.add('out');
      root.classList.remove('lock');
      root.classList.add('go');
      setTimeout(() => { l.style.display = 'none'; }, 850);
    };
    const tick = now => {
      if (closed) return;
      const e = now - t0, p = clamp(e / DUR);
      if (count) count.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (txt) txt.textContent = msgs[p < .4 ? 0 : p < .8 ? 1 : 2];
      if (e >= DUR) close(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(close, DUR + 60);
  }

  /* ---------- scroll suave (opcional) ---------- */
  function initLenis() {
    if (!window.Lenis || reduced) return;
    lenis = new window.Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on('scroll', onScroll);
  }
  function initAnchors() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        const target = $(id);
        if (!target) return;
        if (!a.hasAttribute('data-wa') || !WHATSAPP_NUMBER) {
          e.preventDefault();
          closeMenu();
          if (lenis) lenis.scrollTo(target, { offset: -60 });
          else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ---------- header y menú ---------- */
  const menu = $('#menu'), burger = $('#burger');
  function openMenu() {
    if (!menu || !burger) return;
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('open'));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Cerrar menú');
    root.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
    root.style.overflow = '';
    if (lenis) lenis.start();
    setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 380);
  }
  function initMenu() {
    if (!burger) return;
    burger.addEventListener('click', () => (burger.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu()));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));
    window.addEventListener('resize', () => { if (innerWidth >= 1024) closeMenu(); });
  }

  /* ---------- revelado a prueba de fallos ---------- */
  let revealEls = [];
  const showEl = el => el.classList.add('in');
  function revealVisible() {
    const vh = innerHeight;
    revealEls = revealEls.filter(el => {
      if (el.classList.contains('in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0 && r.left < innerWidth && r.right > 0) { showEl(el); return false; }
      return true;
    });
  }
  function initReveal() {
    const els = $$('.rv, [data-io]');
    if (reduced || !('IntersectionObserver' in window)) { els.forEach(showEl); return; }
    revealEls = els.slice();
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
    setTimeout(revealVisible, 2000);
    setTimeout(() => { $$('.rv, [data-io]').forEach(showEl); }, 6000);
  }

  /* ---------- bucle principal de scroll ---------- */
  const sections = [];
  let progressEl, weldEl, hdr, weldLabel, curLabel = '';
  function frame() {
    ticking = false;
    const vh = innerHeight;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      const sticky = typeof s.sticky === 'function' ? s.sticky() : s.sticky;
      const p = sticky ? clamp(-r.top / Math.max(1, r.height - vh)) : clamp((vh - r.top) / (vh + r.height));
      if (Math.abs(p - s.last) < 0.0002 && !s.always) continue;
      s.last = p;
      safe('escena', () => s.fn(p, r, vh));
    }
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const y = window.scrollY || window.pageYOffset;
    const pr = clamp(y / max);
    if (progressEl) progressEl.style.setProperty('--p', pr.toFixed(4));
    if (weldEl) weldEl.style.setProperty('--p', pr.toFixed(4));
    if (hdr) hdr.classList.toggle('solid', y > 30);
    let label = '';
    for (const s of sections) { if (s.getBoundingClientRect().top <= vh * 0.4) label = s.dataset.label; }
    if (label && label !== curLabel && weldLabel) { curLabel = label; weldLabel.textContent = label; }
    revealVisible();
  }

  /* ---------- hero ---------- */
  function splitH1() {
    const h = $('#h1vis');
    if (!h) return;
    let i = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            Array.from(tok).forEach(c => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.style.setProperty('--i', i++);
              s.textContent = c;
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(h);
  }

  function initRot() {
    const w = $('#rotW');
    if (!w || reduced) return;
    const words = ['pérgolas', 'portones', 'naves industriales', 'muebles industriales', 'pérgolas retráctiles'];
    let i = 0;
    w.style.position = 'relative';
    setInterval(() => {
      if (document.hidden) return;
      const old = w.lastElementChild;
      i = (i + 1) % words.length;
      const nb = document.createElement('b');
      nb.textContent = words[i];
      nb.style.visibility = 'hidden';
      w.appendChild(nb);
      const width = nb.offsetWidth;
      nb.style.visibility = '';
      w.style.width = width + 'px';
      if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 460); }
    }, 2600);
  }

  function initForja() {
    const cv = $('#forja'), hero = $('#inicio');
    if (!cv || !hero || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, ex = 0, ey = 0, visible = true, running = false, last = 0, flash = 1, flashT = 0;
    const sparks = [], embers = [];
    let mouse = null;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const desk = innerWidth >= 1024;
      ex = W * (desk ? 0.7 : 0.5); ey = H * (desk ? 0.58 : 0.62);
    };
    const spawn = (x, y, n, spread) => {
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2 * (spread * Math.PI / 180);
        const sp = 2 + Math.random() * 6;
        sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: 0.6 + Math.random() * 1.0, floor: y + 40 + Math.random() * 60, b: false });
      }
      if (sparks.length > 420) sparks.splice(0, sparks.length - 420);
    };
    for (let i = 0; i < 40; i++) embers.push({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 1.6, v: 0.02 + Math.random() * 0.06, o: Math.random() * 6 });
    const step = (dt, emit) => {
      const k = dt / 16.67;
      if (emit) spawn(ex, ey, 3, 65);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt / 1000;
        if (s.life > s.max) { sparks.splice(i, 1); continue; }
        s.vy += 0.14 * k;
        s.x += s.vx * k; s.y += s.vy * k;
        if (s.y > s.floor && s.vy > 0 && !s.b) { s.vy *= -0.35; s.vx *= 0.7; s.b = true; }
      }
    };
    const draw = t => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (t - flashT > 80) { flash = 0.55 + Math.random() * 0.45; flashT = t; }
      const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 110);
      g.addColorStop(0, `rgba(220,235,255,${0.85 * flash})`);
      g.addColorStop(0.25, `rgba(59,140,255,${0.45 * flash})`);
      g.addColorStop(1, 'rgba(59,140,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(ex - 120, ey - 120, 240, 240);
      ctx.lineCap = 'round';
      for (const s of sparks) {
        const f = s.life / s.max;
        const a = 1 - f;
        ctx.strokeStyle = `rgba(255,${Math.round(227 - f * 110)},${Math.round(176 - f * 150)},${a.toFixed(2)})`;
        ctx.lineWidth = 1.7 - f * 0.9;
        ctx.beginPath();
        ctx.moveTo(s.x - s.vx * 2.6, s.y - s.vy * 2.6);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      for (const e of embers) {
        const x = (e.x + Math.sin(t / 1800 + e.o) * 0.02) * W;
        const y = ((e.y - t / 1000 * e.v) % 1 + 1) % 1 * H;
        ctx.fillStyle = `rgba(255,${150 + Math.round(e.s * 30)},60,${0.25 + Math.sin(t / 500 + e.o) * 0.15})`;
        ctx.beginPath(); ctx.arc(x, y, e.s, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    const loop = t => {
      if (!running) return;
      const dt = Math.min(50, t - (last || t));
      last = t;
      step(dt, true);
      if (mouse && t - mouse.t < 120) spawn(mouse.x, mouse.y, 2, 80);
      draw(t);
      requestAnimationFrame(loop);
    };
    const start = () => { if (running || reduced) return; running = true; last = 0; requestAnimationFrame(loop); };
    const stop = () => { running = false; };
    resize();
    window.addEventListener('resize', () => { resize(); if (reduced) { for (let i = 0; i < 25; i++) step(16.67, true); draw(performance.now()); } });
    if (reduced) { for (let i = 0; i < 25; i++) step(16.67, true); draw(performance.now()); return; }
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; (visible && !document.hidden) ? start() : stop(); }).observe(hero);
    } else start();
    document.addEventListener('visibilitychange', () => { (!document.hidden && visible) ? start() : stop(); });
    start();
  }

  function initHeroTilt() {
    const hero = $('#inicio'), tilt = $('#plateTilt'), grid = $('#heroGrid');
    if (!hero || reduced || !finePointer) return;
    hero.addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      if (tilt) { tilt.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-ny * 16).toFixed(2) + 'deg'); }
      if (grid) { grid.style.setProperty('--gx', (-nx * 24).toFixed(1) + 'px'); grid.style.setProperty('--gy', (-ny * 24).toFixed(1) + 'px'); }
    });
    hero.addEventListener('pointerleave', () => {
      if (tilt) { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); }
      if (grid) { grid.style.setProperty('--gx', '0px'); grid.style.setProperty('--gy', '0px'); }
    });
  }

  /* ---------- cursor «antorcha» y botones magnéticos ---------- */
  function initTorch() {
    const t = $('#torch');
    if (!t || !finePointer || reduced) return;
    let mx = innerWidth / 2, my = innerHeight / 2, x = mx, y = my;
    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      t.classList.add('on');
      const big = !!(e.target.closest && e.target.closest('a,button,summary,label,[role="slider"],.cmp__handle'));
      t.classList.toggle('big', big);
      if (Math.random() < 0.22) {
        const s = document.createElement('div');
        s.className = 'cspark';
        s.style.left = mx + 'px'; s.style.top = my + 'px';
        document.body.appendChild(s);
        const dx = (Math.random() - 0.5) * 36, dy = 14 + Math.random() * 26;
        const an = s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 0 }], { duration: 520, easing: 'ease-out' });
        an.onfinish = () => s.remove();
      }
    }, { passive: true });
    document.addEventListener('pointerleave', () => t.classList.remove('on'));
    const loop = () => { x += (mx - x) * 0.18; y += (my - y) * 0.18; t.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); };
    loop();
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', clamp((e.clientX - (r.left + r.width / 2)) * 0.25, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--ty', clamp((e.clientY - (r.top + r.height / 2)) * 0.25, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ---------- 4.2 manifiesto ---------- */
  function initManifiesto() {
    const sec = $('#manifiesto'), txt = $('#manifTxt');
    if (!sec || !txt || reduced) return;
    const words = [];
    (function walk(node, hl) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'mw' + (hl ? ' hl' : '');
            s.textContent = tok;
            words.push(s);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n, hl || n.tagName === 'STRONG');
      });
    })(txt, false);
    sec.classList.add('sc');
    const paths = $$('.mf', sec), word = $('#manifWord');
    scene(sec, p => {
      const k = clamp(p / 0.85) * words.length;
      words.forEach((w, i) => w.classList.toggle('on', i < k));
      paths.forEach((pa, i) => { pa.style.strokeDashoffset = (1 - clamp((p - i * 0.04) / 0.45)).toFixed(3); });
      if (word) word.style.setProperty('--wy', ((0.5 - p) * 140).toFixed(1) + 'px');
    }, true);
  }

  /* ---------- 4.3 tarjetas apiladas ---------- */
  function initStack() {
    const stack = $('#svcStack');
    if (!stack) return;
    const cards = $$('.card', stack);
    const s = { el: stack, fn: () => {
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        const rc = c.getBoundingClientRect(), rn = cards[i + 1].getBoundingClientRect();
        const d = rn.top - rc.top;
        const p = clamp(1 - (d - 14) / (rc.height * 0.9));
        c.style.setProperty('--s', (1 - 0.06 * p).toFixed(4));
        c.style.setProperty('--dim', (0.55 * p).toFixed(3));
      });
    }, sticky: false, last: -1, always: true };
    if (!reduced) scenes.push(s);
  }

  /* ---------- 4.4 pérgola 3D ---------- */
  function initPergola() {
    const sec = $('#pergola'), stage = $('.perg__stage', sec || document);
    if (!sec || !stage || reduced) return;
    const lamas = $$('#perg3d .lama');
    const state = $('#pergState'), pct = $('#pergPct');
    scene(sec, p => {
      lamas.forEach((l, i) => {
        const t = ease(clamp(p * 1.25 - i * 0.04));
        l.style.setProperty('--a', lerp(0, 78, t).toFixed(1) + 'deg');
      });
      stage.style.setProperty('--pp', p.toFixed(3));
      stage.style.setProperty('--sy', lerp(70, 30, p).toFixed(1));
      if (state) state.textContent = p < 0.33 ? 'CERRADA' : p < 0.66 ? 'ABRIENDO' : 'ABIERTA';
      if (pct) pct.textContent = Math.round(p * 100) + ' %';
    }, true);
  }

  /* ---------- ayudante: ejecutar mientras un elemento está a la vista ---------- */
  function whileVisible(el, cb) {
    let vis = true, on = false;
    const loop = t => { if (!on) return; cb(t); requestAnimationFrame(loop); };
    const go = () => { if (on || reduced) return; on = true; requestAnimationFrame(loop); };
    const halt = () => { on = false; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? go() : halt(); }).observe(el);
    } else go();
  }

  /* ---------- 4.5 celosía ---------- */
  function initCelosia() {
    const panel = $('#celPanel');
    if (!panel) return;
    const chips = $$('#celChips button'), plates = $$('.cel__plate', panel), cta = $('#celCta');
    let lastInt = -1e9, cur = 'lineas', idx = 0;
    const order = chips.map(c => c.dataset.p);
    const setPattern = (name, byUser) => {
      cur = name; idx = order.indexOf(name);
      plates.forEach(p => p.classList.toggle('is-on', p.dataset.p === name));
      chips.forEach(c => c.setAttribute('aria-checked', c.dataset.p === name ? 'true' : 'false'));
      const chip = chips.find(c => c.dataset.p === name);
      if (cta && chip) {
        const msg = `Hola JICO, me gusta el diseño de celosía “${chip.dataset.n}”. Quiero cotizarlo.`;
        cta.dataset.wa = msg;
        if (WHATSAPP_NUMBER) cta.href = waUrl(msg);
      }
      if (byUser) lastInt = performance.now();
    };
    chips.forEach(c => {
      c.addEventListener('click', () => setPattern(c.dataset.p, true));
      c.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = chips[(idx + (e.key === 'ArrowRight' ? 1 : chips.length - 1)) % chips.length];
        n.focus(); setPattern(n.dataset.p, true);
      });
    });
    panel.addEventListener('pointermove', e => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      panel.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      lastInt = performance.now();
    });
    let lastSwap = performance.now();
    whileVisible(panel, t => {
      const idle = t - lastInt > 8000;
      if (idle) {
        const r = panel.getBoundingClientRect();
        const s = t / 1000;
        panel.style.setProperty('--mx', (r.width * (0.5 + 0.36 * Math.sin(s * 0.5))).toFixed(0) + 'px');
        panel.style.setProperty('--my', (r.height * (0.5 + 0.34 * Math.sin(s * 0.73 + 1))).toFixed(0) + 'px');
        if (t - lastSwap > 5000) { lastSwap = t; setPattern(order[(idx + 1) % order.length], false); }
      } else lastSwap = t;
    });
  }

  /* ---------- 4.6 plano de la nave ---------- */
  function initNaves() {
    const sec = $('#naves');
    if (!sec || reduced) return;
    const paths = $$('#bp .bp'), dot = $('#bpDot'), txt = $('#bp .bp-t');
    const lens = paths.map(p => { try { return p.getTotalLength(); } catch (e) { return 0; } });
    scene(sec, p => {
      const pp = clamp(p * 1.05);
      let active = -1, ap = 0;
      paths.forEach((pa, i) => {
        const s = parseFloat(pa.dataset.s), d = parseFloat(pa.dataset.d);
        const pr = clamp((pp - s) / d);
        pa.style.strokeDashoffset = (1 - pr).toFixed(3);
        if (pr > 0) { active = i; ap = pr; }
      });
      if (txt) txt.style.opacity = clamp((pp - 0.8) / 0.15).toFixed(2);
      if (dot) {
        if (active < 0 || pp >= 0.995) dot.style.opacity = active < 0 ? '1' : '0';
        else {
          dot.style.opacity = '1';
          try { const pt = paths[active].getPointAtLength(lens[active] * ap); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); } catch (e) { /* sin punto */ }
        }
      }
    }, true);
  }

  /* ---------- 4.7 la imagen se abre ---------- */
  function initExpand() {
    const sec = $('#trabajo'), frame = $('#expFrame');
    if (!sec || !frame || reduced) return;
    scene(sec, p => {
      const e = ease(clamp(p / 0.7));
      frame.style.setProperty('--iy', lerp(18, 0, e).toFixed(2) + '%');
      frame.style.setProperty('--ix', lerp(22, 0, e).toFixed(2) + '%');
      frame.style.setProperty('--r', lerp(28, 0, e).toFixed(1) + 'px');
      frame.style.setProperty('--sc', lerp(1.3, 1, e).toFixed(3));
      frame.style.setProperty('--ho', clamp((p - 0.6) / 0.15).toFixed(2));
      frame.style.setProperty('--co', clamp((p - 0.55) / 0.2).toFixed(2));
    }, true);
  }

  /* ---------- 4.8 comparador interior / exterior ---------- */
  function initComparador() {
    const cmp = $('#cmp'), handle = $('#cmpHandle');
    if (!cmp || !handle) return;
    let pos = 50, dragging = false, lastInt = -1e9;
    const set = v => { pos = clamp(v, 0, 100); cmp.style.setProperty('--pos', pos.toFixed(2) + '%'); handle.setAttribute('aria-valuenow', String(Math.round(pos))); };
    const fromEvent = e => { const r = cmp.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    cmp.addEventListener('pointerdown', e => {
      dragging = true; lastInt = performance.now(); fromEvent(e);
      try { cmp.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    });
    cmp.addEventListener('pointermove', e => { if (dragging) { lastInt = performance.now(); fromEvent(e); } });
    const end = () => { dragging = false; lastInt = performance.now(); };
    cmp.addEventListener('pointerup', end);
    cmp.addEventListener('pointercancel', end);
    handle.addEventListener('keydown', e => {
      let v = null;
      if (e.key === 'ArrowLeft') v = pos - 5; else if (e.key === 'ArrowRight') v = pos + 5;
      else if (e.key === 'Home') v = 0; else if (e.key === 'End') v = 100;
      if (v !== null) { e.preventDefault(); lastInt = performance.now(); set(v); }
    });
    whileVisible(cmp, t => {
      if (!dragging && t - lastInt > 4000) set(50 + 14 * Math.sin((t / 6000) * Math.PI * 2));
    });
  }

  /* ---------- 4.9 proceso ---------- */
  function initProceso() {
    const proc = $('#proceso'), track = $('#procTrack'), cord = $('.proc__cord', proc || document);
    if (!proc || !track || !cord) return;
    let hs = false, dist = 0;
    const setup = () => {
      hs = innerWidth >= 1024 && !reduced;
      if (hs) {
        proc.classList.add('hs');
        dist = Math.max(0, track.scrollWidth - innerWidth);
        proc.style.setProperty('--ph', (innerHeight + dist) + 'px');
      } else {
        proc.classList.remove('hs');
        proc.style.removeProperty('--ph');
        track.style.removeProperty('--tx');
      }
      const s = scenes.find(x => x.el === proc);
      if (s) s.last = -1;
      onScroll();
    };
    scene(proc, (p) => {
      if (hs) track.style.setProperty('--tx', (-p * dist).toFixed(1) + 'px');
      cord.style.setProperty('--cp', (hs ? p * 100 : clamp(p * 1.4) * 100).toFixed(1));
    }, () => hs);
    setup();
    window.addEventListener('resize', setup);
    window.addEventListener('load', setup);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  }

  /* ---------- 4.10 disciplinas ---------- */
  function initBento() {
    const tiles = $$('#bento .tile');
    tiles.forEach(t => t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    }));
    if (reduced || !tiles.length) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      tiles.forEach(t => t.classList.remove('scan'));
      tiles[i % tiles.length].classList.add('scan');
      i++;
    }, 1800);
  }

  /* ---------- 4.11 FAQ ---------- */
  function initFaq() {
    $$('.acc details').forEach(d => {
      const s = $('summary', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.open && d.classList.contains('is-open')) {
          d.classList.remove('is-open');
          setTimeout(() => { d.open = false; }, reduced ? 0 : 460);
        } else {
          d.open = true;
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
        }
      });
    });
  }

  /* ---------- 4.13 cotizador ---------- */
  function initForm() {
    const form = $('#qForm');
    if (!form) return;
    const steps = $$('.qs', form), bar = $('#qfBar'), err = $('#qErr');
    const back = $('#qBack'), next = $('#qNext'), send = $('#qSend'), note = $('#qNote');
    if (!WHATSAPP_NUMBER) {
      $$('fieldset, .qbtns, .qerr', form).forEach(e => { e.hidden = true; });
      if (note) note.hidden = false;
      return;
    }
    const last = steps.length - 1;
    let cur = 0;
    const val = n => (form.elements[n] ? String(form.elements[n].value || '').trim() : '');
    const show = (i, focus) => {
      cur = i;
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      back.hidden = i === 0; next.hidden = i === last; send.hidden = i !== last;
      if (bar) bar.style.width = ((i + 1) / steps.length * 100) + '%';
      err.textContent = '';
      if (focus) { const f = $('input, textarea', steps[i]); if (f) f.focus({ preventScroll: true }); }
    };
    const validate = i => {
      const msgs = ['Elige qué necesitas para continuar.', 'Dinos si será en interior, exterior o industria u obra.', 'Escribe tu nombre para poder saludarte.'];
      const ok = i === 0 ? !!val('servicio') : i === 1 ? !!val('ubicacion') : !!val('nombre');
      err.textContent = ok ? '' : msgs[i];
      return ok;
    };
    next.addEventListener('click', () => { if (validate(cur)) show(cur + 1, true); });
    back.addEventListener('click', () => show(cur - 1, false));
    form.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'radio') {
        e.preventDefault();
        if (cur < last) { if (validate(cur)) show(cur + 1, true); } else form.requestSubmit();
      }
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      for (let i = 0; i <= last; i++) { if (!validate(i)) { show(i, false); return; } }
      const col = val('colonia'), det = val('detalles');
      const msg = `Hola JICO, soy ${val('nombre')}. Me interesa: ${val('servicio')}. Será en ${val('ubicacion')}${col ? ', ' + col : ''}.${det ? ' Detalles: ' + det + '.' : ''} Vi su página web.`;
      window.open(waUrl(msg), '_blank', 'noopener');
    });
    show(0, false);
  }

  /* ---------- 4.14 footer ---------- */
  function initFooter() {
    const ftr = $('.ftr'), w = $('#ftrWord');
    if (!ftr || !w || reduced) return;
    scenes.push({ el: ftr, sticky: false, last: -1, always: true, fn: (p, r, vh) => {
      w.style.setProperty('--fill', (clamp((vh - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + '%');
    } });
  }

  /* ---------- botón flotante ---------- */
  function initFloat() {
    const f = $('#waFloat');
    if (!f || !WHATSAPP_NUMBER) return;
    setTimeout(() => f.classList.add('tag-on'), 6000);
    setTimeout(() => f.classList.remove('tag-on'), 10000);
  }

  /* ---------- arranque ---------- */
  function boot() {
    progressEl = $('#progress'); weldEl = $('#weld'); hdr = $('#hdr'); weldLabel = $('#weldLabel');
    $$('[data-label]').forEach(s => sections.push(s));
    safe('wa', initWA);
    safe('loader', initLoader);
    safe('lenis', initLenis);
    safe('anchors', initAnchors);
    safe('menu', initMenu);
    safe('h1', splitH1);
    safe('rot', initRot);
    safe('forja', initForja);
    safe('tilt', initHeroTilt);
    safe('torch', initTorch);
    safe('manifiesto', initManifiesto);
    safe('stack', initStack);
    safe('pergola', initPergola);
    safe('celosia', initCelosia);
    safe('naves', initNaves);
    safe('expand', initExpand);
    safe('comparador', initComparador);
    safe('proceso', initProceso);
    safe('bento', initBento);
    safe('faq', initFaq);
    safe('form', initForm);
    safe('footer', initFooter);
    safe('float', initFloat);
    safe('reveal', initReveal);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { scenes.forEach(s => { s.last = -1; }); onScroll(); });
    window.addEventListener('load', () => { scenes.forEach(s => { s.last = -1; }); onScroll(); });
    frame();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
