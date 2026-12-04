/* student: — landing page interactions (vanilla, no dependencies) */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Sign-up configuration
     endpoint  Empty = preview mode: nothing is sent or stored, and the
               confirmation says so. Set it to the address that receives
               the form (fields EMAIL, ROLLE, VIRKSOMHET, SAMTYKKE, KILDE;
               in form mode they are also sent as Brevo ROLE, COMPANY, SOURCE).
     mode      'form'  posts the fields to a hosted e-mail-platform form
                       (for example a Brevo form address). The answer
                       cannot be read from another domain, so a sent
                       request counts as success.
               'api'   posts to your own endpoint and expects HTTP 2xx.
     doubleOptIn  true shows "check your e-mail" after sign-up.
     ------------------------------------------------------------------ */
  const CONFIG = {
    endpoint: 'https://8dedc6ea.sibforms.com/serve/MUIFAEFANQrWtmhuZeVT-dB2KGkaKDDu89Vcr7c0w9TFBml_NMdoTYuLWqEVRv0vGrDq-G02k342Z4Xb1AVFOijzGousF6gbdf-9elvfCwOm6-b4vN5EanhoQaAngV45l5Q80nuf3t8OslSw8a1OtjCN1lXPfg4Ipu2XCFcnxxQ_6E6Z_OxsWwOx7d5QBPg53_6dJcsI_hiX8lytDQ==',
    mode: 'form',
    doubleOptIn: true,
  };

  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let sy = window.scrollY;

  /* ---------------- in-view reveals ---------------- */
  const revealEls = $$('[data-reveal], [data-lines], [data-inview], [data-free]');
  if (RM || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------- journey artwork ---------------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const gx = (c) => 32 + c * 32;
  const gy = (r) => 36 + r * 32;
  const el = (name, attrs = {}) => {
    const n = document.createElementNS(SVGNS, name);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    return n;
  };
  const buildArt = (kind) => {
    const svg = el('svg', { viewBox: '0 0 320 200', preserveAspectRatio: 'xMidYMid meet' });
    const hot = {
      explore: [[2, 1], [5, 3], [7, 1]],
      connect: [[1, 3], [3, 1], [4, 3], [6, 2], [7, 4], [6, 0]],
      settle: [],
    }[kind];
    const movers = kind === 'settle' ? [[4, 2], [3, 1], [5, 1], [2, 2], [6, 2], [3, 3], [5, 3]] : [];
    const isIn = (list, c, r) => list.findIndex((p) => p[0] === c && p[1] === r);

    if (kind === 'settle') {
      svg.appendChild(el('circle', { class: 'art-ring', cx: 160, cy: 100, r: 52 }));
    }
    if (kind === 'explore') {
      const pts = [[0, 3], [2, 3], [2, 1], [5, 1], [5, 3], [7, 3], [7, 1]];
      svg.appendChild(
        el('path', {
          class: 'art-line',
          pathLength: 1,
          style: '--len:1',
          d: 'M' + pts.map((p) => gx(p[0]) + ' ' + gy(p[1])).join(' L'),
        })
      );
    }
    if (kind === 'connect') {
      const seg = (a, b) => 'M' + gx(a[0]) + ' ' + gy(a[1]) + ' L' + gx(b[0]) + ' ' + gy(b[1]);
      const d = [
        seg([1, 3], [3, 1]),
        seg([3, 1], [4, 3]),
        seg([4, 3], [6, 2]),
        seg([6, 2], [7, 4]),
        seg([6, 2], [6, 0]),
        seg([3, 1], [6, 0]),
      ].join(' ');
      svg.appendChild(el('path', { class: 'art-line', pathLength: 1, style: '--len:1', d }));
    }

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        const h = isIn(hot, c, r);
        const m = isIn(movers, c, r);
        const dot = el('circle', { cx: gx(c), cy: gy(r), r: 4.2 });
        if (h > -1) {
          dot.setAttribute('class', 'art-hot');
          dot.style.setProperty('--n', h);
        } else if (m > -1) {
          dot.setAttribute('class', 'art-move');
          dot.setAttribute('r', 6);
          dot.style.setProperty('--n', m);
          if (m > 0) {
            const ang = ((m - 1) / 6) * Math.PI * 2 - Math.PI / 2;
            const tx = 160 + Math.cos(ang) * 26 - gx(c);
            const ty = 100 + Math.sin(ang) * 26 - gy(r);
            dot.style.setProperty('--tx', tx.toFixed(1) + 'px');
            dot.style.setProperty('--ty', ty.toFixed(1) + 'px');
          }
        } else {
          dot.setAttribute('class', 'art-dot');
        }
        svg.appendChild(dot);
      }
    }
    return svg;
  };
  $$('[data-step]').forEach((step) => {
    const holder = $('.step__art', step);
    if (holder) holder.appendChild(buildArt(step.dataset.art));
  });

  /* ---------------- layout cache ---------------- */
  const portal = $('[data-portal]');
  const portalStage = portal && $('.portal__stage', portal);
  const portalFill = portal && $('[data-portal-fill]', portal);
  const portalDot = portal && $('[data-portal-colon] i:last-child', portal);
  const countEl = $('[data-count]');

  const features = $('[data-features]');
  const feats = $$('[data-feat]');
  const screens = $$('[data-screens] img');
  const ticks = $$('.features__ticks i');
  const featCount = $('[data-feat-count]');
  const featDevice = $('.features__device');

  const journey = $('[data-journey]');
  const steps = $$('[data-step]');
  const rules = $$('[data-rule]');
  const free = $('[data-free]');
  const freeWord = free && $('.free__word', free);
  const nav = $('[data-nav]');
  const navLinks = $$('.nav__links a');
  const sections = navLinks
    .map((a) => ({ a, el: document.getElementById(a.getAttribute('href').slice(1)) }))
    .filter((s) => s.el);

  const L = {};
  const pageTop = (node) => node.getBoundingClientRect().top + window.scrollY;
  const measure = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    if (portal) L.portal = { top: pageTop(portal), h: portal.offsetHeight };
    if (features) {
      L.features = { top: pageTop(features), h: features.offsetHeight };
      // stacked (mobile) layout: how far the phone must travel to reveal its lower half
      const phone = featDevice && $('.phone', featDevice);
      const stacked = featDevice && getComputedStyle(featDevice).clipPath !== 'none';
      L.featTravel = stacked && phone ? Math.max(0, phone.offsetHeight + 46 - featDevice.clientHeight) : 0;
    }
    if (journey) {
      L.journey = { top: pageTop(journey), h: journey.offsetHeight };
      L.journeyVertical = getComputedStyle(journey).gridTemplateColumns.split(' ').length === 1;
      L.steps = steps.map((s) => s.offsetTop);
    }
    if (free) L.free = { top: pageTop(free), h: free.offsetHeight };
    L.rules = rules.map((r) => ({ top: pageTop(r), h: r.offsetHeight }));
    L.sections = sections.map((s) => pageTop(s.el));
  };

  /* ---------------- count up ---------------- */
  let counted = false;
  const countUp = () => {
    if (counted || !countEl) return;
    counted = true;
    const target = parseInt(countEl.dataset.count, 10);
    if (RM) {
      countEl.textContent = target;
      return;
    }
    const t0 = performance.now();
    const dur = 1700;
    const step = (now) => {
      const t = clamp((now - t0) / dur);
      countEl.textContent = Math.round(easeOut(t) * target);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------------- features state ---------------- */
  let featIdx = -1;
  const setFeat = (i) => {
    if (i === featIdx) return;
    const prev = featIdx;
    featIdx = i;
    feats.forEach((f, n) => {
      f.classList.toggle('is-active', n === i);
      const btn = $('[data-feat-btn]', f);
      if (btn) btn.setAttribute('aria-expanded', n === i ? 'true' : 'false');
    });
    screens.forEach((img, n) => {
      img.classList.toggle('is-active', n === i);
      img.classList.toggle('is-prev', n === prev);
    });
    if (featCount) featCount.textContent = '0' + (i + 1);
    if (featDevice) featDevice.style.setProperty('--idx', i);
  };
  setFeat(0);
  $$('[data-feat-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.featBtn, 10);
      if (RM || !L.features) {
        setFeat(i);
        return;
      }
      const dist = L.features.h - vh;
      window.scrollTo({ top: L.features.top + ((i + 0.5) / feats.length) * dist, behavior: 'smooth' });
    });
  });

  /* ---------------- dot field (hero) ---------------- */
  const field = $('[data-field]');
  const hero = $('[data-hero]');
  const F = { dots: [], w: 0, h: 0, dpr: 1, ctx: null, visible: true, px: -999, py: -999, tx: -999, ty: -999, real: 0 };
  const GAP = 30;
  const setupField = () => {
    if (!field || !hero) return;
    const r = hero.getBoundingClientRect();
    F.w = Math.ceil(r.width);
    F.h = Math.ceil(r.height);
    F.dpr = Math.min(window.devicePixelRatio || 1, 2);
    field.width = F.w * F.dpr;
    field.height = F.h * F.dpr;
    F.ctx = field.getContext('2d');
    F.ctx.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
    F.cols = Math.ceil(F.w / GAP) + 1;
    F.rows = Math.ceil(F.h / GAP) + 1;
    F.ox = (F.w - (F.cols - 1) * GAP) / 2;
    F.oy = (F.h - (F.rows - 1) * GAP) / 2;
    F.inf = new Float32Array(F.cols * F.rows);
  };
  const drawField = (time) => {
    const c = F.ctx;
    if (!c) return;
    const R = vw < 700 ? 130 : 190;
    // autopilot point keeps the field alive without a cursor
    const ax = F.w * (0.5 + 0.34 * Math.sin(time * 0.00023));
    const ay = F.h * (0.46 + 0.3 * Math.sin(time * 0.00031 + 1.3));
    F.real = lerp(F.real, F.hasPointer ? 1 : 0, 0.06);
    const targetX = lerp(ax, F.tx, F.real);
    const targetY = lerp(ay, F.ty, F.real);
    if (F.px < -900) {
      F.px = targetX;
      F.py = targetY;
    }
    F.px = lerp(F.px, targetX, 0.12);
    F.py = lerp(F.py, targetY, 0.12);
    const strength = lerp(0.62, 1, F.real);

    c.clearRect(0, 0, F.w, F.h);
    // base dots
    c.fillStyle = 'rgba(17,18,20,0.13)';
    c.beginPath();
    const active = [];
    for (let r = 0; r < F.rows; r++) {
      for (let col = 0; col < F.cols; col++) {
        const x = F.ox + col * GAP;
        const y = F.oy + r * GAP;
        const dx = x - F.px;
        const dy = y - F.py;
        const d = Math.sqrt(dx * dx + dy * dy);
        const k = r * F.cols + col;
        if (d < R) {
          const q = 1 - d / R;
          const inf = q * q * strength;
          F.inf[k] = inf;
          active.push(x, y, dx, dy, d, inf, col, r);
        } else {
          F.inf[k] = 0;
          c.moveTo(x + 1.5, y);
          c.arc(x, y, 1.5, 0, 6.2832);
        }
      }
    }
    c.fill();
    // links between lit neighbours
    c.lineWidth = 1;
    for (let i = 0; i < active.length; i += 8) {
      const inf = active[i + 5];
      if (inf < 0.34) continue;
      const col = active[i + 6];
      const r = active[i + 7];
      const x = active[i];
      const y = active[i + 1];
      if (col + 1 < F.cols) {
        const n = F.inf[r * F.cols + col + 1];
        if (n > 0.34) {
          c.strokeStyle = 'rgba(91,46,255,' + (Math.min(inf, n) * 0.34).toFixed(3) + ')';
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + GAP, y);
          c.stroke();
        }
      }
      if (r + 1 < F.rows) {
        const n = F.inf[(r + 1) * F.cols + col];
        if (n > 0.34) {
          c.strokeStyle = 'rgba(91,46,255,' + (Math.min(inf, n) * 0.34).toFixed(3) + ')';
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + GAP);
          c.stroke();
        }
      }
    }
    // lit dots
    for (let i = 0; i < active.length; i += 8) {
      const inf = active[i + 5];
      const x = active[i];
      const y = active[i + 1];
      const rad = 1.5 + inf * 3.6;
      const a = 0.13 + inf * 0.87;
      const rr = Math.round(lerp(17, 91, inf));
      const gg = Math.round(lerp(18, 46, inf));
      const bb = Math.round(lerp(20, 255, inf));
      c.fillStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',' + a.toFixed(3) + ')';
      c.beginPath();
      c.arc(x, y, rad, 0, 6.2832);
      c.fill();
    }
  };
  const drawFieldStatic = () => {
    const c = F.ctx;
    if (!c) return;
    c.clearRect(0, 0, F.w, F.h);
    c.fillStyle = 'rgba(17,18,20,0.13)';
    c.beginPath();
    for (let r = 0; r < F.rows; r++) {
      for (let col = 0; col < F.cols; col++) {
        const x = F.ox + col * GAP;
        const y = F.oy + r * GAP;
        c.moveTo(x + 1.5, y);
        c.arc(x, y, 1.5, 0, 6.2832);
      }
    }
    c.fill();
  };

  /* ---------------- hero pointer / rig ---------------- */
  const rig = $('[data-rig]');
  const P = { tx: 0, ty: 0, x: 0, y: 0 };
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      F.tx = e.clientX - r.left;
      F.ty = e.clientY - r.top;
      F.hasPointer = true;
      P.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      P.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    });
    hero.addEventListener('pointerleave', () => {
      F.hasPointer = false;
      P.tx = 0;
      P.ty = 0;
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => {
        F.visible = en[0].isIntersecting;
      }).observe(hero);
    }
  }
  if (rig) {
    rig.addEventListener('animationend', (e) => {
      if (e.target === rig) rig.style.animation = 'none';
    });
  }

  /* ---------------- marquee ---------------- */
  const marquee = $('[data-marquee]');
  const track = marquee && $('.marquee__track', marquee);
  const M = { x: 0, w: 0, v: 0, dir: 1, visible: false };
  const measureMarquee = () => {
    if (!track) return;
    const g = track.firstElementChild;
    M.w = g ? g.getBoundingClientRect().width : 0;
  };
  if (marquee && 'IntersectionObserver' in window) {
    new IntersectionObserver((en) => {
      M.visible = en[0].isIntersecting;
    }).observe(marquee);
  }

  /* ---------------- main loop ---------------- */
  const S = { portal: 0, features: 0, journey: 0, free: 0 };
  let lastSy = sy;
  let lastT = performance.now();
  let portalOpen = false;

  const applyPortal = (p) => {
    if (!portal || RM) return;
    const t = easeIO(clamp((p - 0.05) / 0.55));
    if (t <= 0.0005) {
      portalFill.style.clipPath = 'circle(0px at 50% 50%)';
    } else if (t >= 0.9995) {
      portalFill.style.clipPath = 'none';
    } else {
      const sr = portalStage.getBoundingClientRect();
      const dr = portalDot.getBoundingClientRect();
      const ox = dr.left + dr.width / 2 - sr.left;
      const oy = dr.top + dr.height / 2 - sr.top;
      const r0 = dr.width / 2;
      const far = Math.hypot(Math.max(ox, sr.width - ox), Math.max(oy, sr.height - oy)) + 4;
      const r = r0 + (far - r0) * t;
      portalFill.style.clipPath = 'circle(' + r.toFixed(1) + 'px at ' + ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px)';
    }
    const open = p > 0.36;
    if (open !== portalOpen) {
      portalOpen = open;
      portal.classList.toggle('is-open', open);
      if (open) countUp();
    }
  };

  const applyFeatures = (p) => {
    if (!features || RM) return;
    const n = feats.length;
    const f = clamp(p, 0, 0.9999) * n;
    const i = Math.floor(f);
    const ip = f - i;
    setFeat(i);
    feats[i].style.setProperty('--ip', ip.toFixed(4));
    ticks.forEach((tk, k) => tk.style.setProperty('--tp', k < i ? 1 : k === i ? ip.toFixed(4) : 0));
    if (featDevice) {
      const t = L.featTravel ? easeIO(clamp((ip - 0.22) / 0.62)) * L.featTravel : 0;
      featDevice.style.setProperty('--ty', t.toFixed(1));
    }
  };

  const applyJourney = () => {
    if (!journey || !L.journey) return;
    let jp;
    if (L.journeyVertical) {
      jp = clamp((sy + vh * 0.62 - L.journey.top) / L.journey.h);
    } else {
      jp = clamp((sy + vh * 0.86 - L.journey.top) / (vh * 0.5));
    }
    S.journey = RM ? jp : lerp(S.journey, jp, 0.12);
    journey.style.setProperty('--jp', S.journey.toFixed(4));
    steps.forEach((s, k) => {
      const at = L.journeyVertical ? L.steps[k] / L.journey.h : k / 3;
      s.classList.toggle('is-on', S.journey > at + 0.015 || RM);
    });
  };

  const applyRules = () => {
    if (!rules.length || RM) return;
    const focusLine = sy + vh * 0.52;
    let best = -1;
    let bestD = Infinity;
    L.rules.forEach((r, k) => {
      const d = Math.abs(r.top + r.h / 2 - focusLine);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    });
    rules.forEach((r, k) => r.classList.toggle('is-focus', k === best));
  };

  const applyNav = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', sy > 40);
    let cur = -1;
    L.sections.forEach((top, k) => {
      if (sy + vh * 0.4 >= top) cur = k;
    });
    // closing section clears the active state
    const closing = document.getElementById('pamelding');
    if (closing && sy + vh * 0.5 >= pageTopCache.closing) cur = -1;
    sections.forEach((s, k) => {
      if (k === cur) s.a.setAttribute('aria-current', 'true');
      else s.a.removeAttribute('aria-current');
    });
  };
  const pageTopCache = { closing: Infinity };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    sy = window.scrollY;
    const vel = (sy - lastSy) / Math.max(dt, 0.001);
    lastSy = sy;

    if (L.portal) {
      const p = clamp((sy - L.portal.top) / Math.max(1, L.portal.h - vh));
      S.portal = lerp(S.portal, p, 0.16);
      if (Math.abs(S.portal - p) < 0.0004) S.portal = p;
      applyPortal(S.portal);
    }
    if (L.features) {
      const p = clamp((sy - L.features.top) / Math.max(1, L.features.h - vh));
      S.features = lerp(S.features, p, 0.2);
      applyFeatures(S.features);
    }
    applyJourney();
    applyRules();
    applyNav();

    if (L.free && freeWord && !RM) {
      const p = clamp((sy + vh - L.free.top) / (vh + L.free.h));
      S.free = lerp(S.free, p, 0.12);
      freeWord.style.setProperty('--fp', S.free.toFixed(4));
    }

    if (track && M.visible && !RM && M.w > 0) {
      if (Math.abs(vel) > 4) M.dir = vel > 0 ? 1 : -1;
      M.v = lerp(M.v, vel, 0.1);
      M.x -= (64 + Math.min(1400, Math.abs(M.v)) * 0.55) * M.dir * dt;
      if (M.x <= -M.w) M.x += M.w;
      if (M.x > 0) M.x -= M.w;
      const skew = clamp(M.v * -0.0035, -7, 7);
      track.style.transform = 'translate3d(' + M.x.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    }

    if (F.visible && !RM && FINE) drawField(now);

    if (rig && FINE && !RM) {
      P.x = lerp(P.x, P.tx, 0.08);
      P.y = lerp(P.y, P.ty, 0.08);
      rig.style.setProperty('--rx', (-9 + P.x * 10).toFixed(3));
      rig.style.setProperty('--ry', (3 - P.y * 7).toFixed(3));
      rig.style.setProperty('--cx', P.x.toFixed(3));
      rig.style.setProperty('--cy', P.y.toFixed(3));
      rig.style.setProperty('--gl', ((P.x + 1) / 2).toFixed(3));
    }

    requestAnimationFrame(frame);
  };

  const onResize = () => {
    measure();
    const closing = document.getElementById('pamelding');
    pageTopCache.closing = closing ? pageTop(closing) : Infinity;
    measureMarquee();
    setupField();
    if (RM || !FINE) drawFieldStatic(); // touch screens get the calm, static grid
  };

  onResize();
  window.addEventListener('resize', onResize);
  window.addEventListener('load', onResize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
  if ('ResizeObserver' in window) {
    let roT;
    new ResizeObserver(() => {
      clearTimeout(roT);
      roT = setTimeout(measure, 120);
    }).observe(document.body);
  }
  if (RM) {
    steps.forEach((s) => s.classList.add('is-on'));
    if (portal) portal.classList.add('is-open');
    countUp();
  }
  requestAnimationFrame(frame);

  /* ---------------- how it works: steps + phone ---------------- */
  const how = $('[data-how]');
  if (how) {
    const stepEls = $$('[data-step]', how);
    const shots = $$('[data-shots] img', how);
    const DUR = 5200;
    let cur = 0;
    let timer = 0;
    let auto = !RM;
    let visible = false;
    how.style.setProperty('--dur', DUR + 'ms');
    const show = (i) => {
      cur = (i + stepEls.length) % stepEls.length;
      stepEls.forEach((el, k) => {
        el.classList.toggle('is-active', k === cur);
        $('[data-step-btn]', el).setAttribute('aria-expanded', k === cur ? 'true' : 'false');
      });
      shots.forEach((img, k) => img.classList.toggle('is-active', k === cur));
    };
    const stop = () => {
      clearTimeout(timer);
      timer = 0;
    };
    const tick = () => {
      stop();
      how.classList.toggle('is-auto', auto && visible);
      if (!auto || !visible) return;
      timer = setTimeout(() => {
        show(cur + 1);
        tick();
      }, DUR);
    };
    $$('[data-step-btn]', how).forEach((btn) => {
      btn.addEventListener('click', () => {
        auto = false; // the visitor took over
        show(Number(btn.dataset.stepBtn));
        tick();
      });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
          tick();
        },
        { threshold: 0.35 }
      ).observe($('.how__stage', how));
    }
    document.addEventListener('visibilitychange', () => {
      visible = visible && !document.hidden;
      tick();
    });
  }

  /* ---------------- film ----------------
     Inline: a light, silent version starts by itself when the card is in
     view and pauses when it is not. It is skipped for reduced motion and
     data saver, and nothing is fetched before the card is on screen.
     Click: the full film opens in a dialog with sound, from the same spot.
     Without script (or without <dialog>) the link opens the video file. */
  const filmBox = $('[data-filmbox]');
  const filmVideo = filmBox && $('[data-film-video]', filmBox);
  const filmInline = $('[data-film-inline]');
  const filmCard = filmInline && filmInline.closest('.film');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const canDialog = !!(filmBox && filmVideo && typeof filmBox.showModal === 'function');
  let filmInView = false;
  const syncInline = () => {
    if (!filmInline) return;
    const run = filmInView && !document.hidden && !(canDialog && filmBox.open);
    if (!run) {
      filmInline.pause();
      return;
    }
    if (!filmInline.getAttribute('src')) filmInline.src = filmInline.dataset.src;
    const playing = filmInline.play();
    if (playing && playing.catch) playing.catch(() => {});
  };
  const seekWhenReady = (video, t) => {
    if (!(t > 0)) return;
    if (video.readyState >= 1) video.currentTime = t;
    else video.addEventListener('loadedmetadata', () => (video.currentTime = t), { once: true });
  };
  if (filmInline && filmCard && !RM && !saveData && 'IntersectionObserver' in window) {
    filmInline.muted = true;
    filmInline.addEventListener('playing', () => filmCard.classList.add('is-playing'));
    new IntersectionObserver(
      (entries) => {
        filmInView = entries[entries.length - 1].isIntersecting;
        syncInline();
      },
      { threshold: 0.5 }
    ).observe(filmCard);
    document.addEventListener('visibilitychange', syncInline);
  }
  if (canDialog) {
    $$('[data-film]').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        if (!filmVideo.getAttribute('src')) {
          filmVideo.poster = filmVideo.dataset.poster;
          filmVideo.src = link.getAttribute('href');
        }
        /* carry on from where the silent version was, unless it is at the end card */
        const at = filmInline ? filmInline.currentTime : 0;
        seekWhenReady(filmVideo, at > 1 && at < 76 ? at : 0);
        if (!(at > 1 && at < 76) && filmVideo.readyState >= 1) filmVideo.currentTime = 0;
        filmBox.showModal();
        syncInline();
        const playing = filmVideo.play();
        if (playing && playing.catch) playing.catch(() => {});
      });
    });
    filmBox.addEventListener('click', (e) => {
      if (e.target === filmBox || e.target.closest('[data-film-close]')) filmBox.close();
    });
    filmBox.addEventListener('close', () => {
      filmVideo.pause();
      if (filmInline && filmInline.getAttribute('src') && !filmVideo.ended) seekWhenReady(filmInline, filmVideo.currentTime);
      syncInline();
    });
  }

  /* ---------------- sign-up ---------------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const pickRole = (box, value) => {
    const radio = $('input[name="ROLLE"][value="' + value + '"]', box);
    if (!radio) return;
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
  };
  $$('[data-signup]').forEach((box) => {
    const form = $('form', box);
    const input = $('.signup__input', box);
    const fieldEl = $('.signup__field', box);
    const btn = $('.signup__btn', box);
    const msg = $('.signup__msg', box);
    const done = $('.signup__done', box);
    const doneTitle = $('[data-done-title]', box);
    const doneText = $('[data-done-text]', box);
    const age = $('input[name="ALDER16"]', box);
    const consent = $('input[name="SAMTYKKE"]', box);

    const fail = (text, where) => {
      msg.textContent = text;
      if (where) {
        where.closest('.consent').classList.add('is-error');
        where.setAttribute('aria-invalid', 'true');
      } else {
        fieldEl.classList.add('is-error');
        input.setAttribute('aria-invalid', 'true');
      }
    };
    const clear = () => {
      msg.textContent = '';
      fieldEl.classList.remove('is-error');
      [age, consent].forEach((c) => {
        c.closest('.consent').classList.remove('is-error');
        c.removeAttribute('aria-invalid');
      });
      input.removeAttribute('aria-invalid');
    };
    input.addEventListener('input', clear);
    age.addEventListener('change', clear);
    consent.addEventListener('change', clear);
    form.addEventListener('change', (e) => {
      if (e.target.name === 'ROLLE') box.classList.toggle('is-partner', e.target.value === 'partner');
    });

    const succeed = (preview) => {
      if (preview) {
        doneTitle.textContent = 'Forhåndsvisning.';
        doneText.textContent = 'Skjemaet er ikke koblet til påmeldingen ennå, så ingenting er lagret.';
      } else if (CONFIG.doubleOptIn) {
        doneTitle.textContent = 'Nesten ferdig.';
        doneText.textContent = 'Vi har sendt deg en e-post. Du står ikke på listen før du har trykket på lenken i den. Finner du den ikke innen 5 minutter, sjekk søppelpost eller spam.';
      }
      box.classList.add('is-done');
      done.focus({ preventScroll: true });
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clear();
      const email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        fail(email ? 'Skriv inn en gyldig e-postadresse.' : 'Skriv inn e-postadressen din.');
        input.focus();
        return;
      }
      if (!age.checked) {
        fail('Du må være 16 år eller eldre for å melde deg på.', age);
        age.focus();
        return;
      }
      if (!consent.checked) {
        fail('Kryss av for at du vil ha e-post fra oss.', consent);
        consent.focus();
        return;
      }
      const data = new FormData(form);
      if (data.get('nettsted')) {
        // honeypot filled: silently drop
        succeed(!CONFIG.endpoint);
        return;
      }
      data.delete('nettsted');
      data.set('EMAIL', email);
      btn.setAttribute('aria-busy', 'true');
      try {
        if (!CONFIG.endpoint) {
          await new Promise((r) => setTimeout(r, 650));
          succeed(true);
        } else if (CONFIG.mode === 'api') {
          const res = await fetch(CONFIG.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          succeed(false);
        } else {
          // Brevo form: needs its own consent field, honeypot and locale
          data.set('OPT_IN', '1');
          data.set('email_address_check', '');
          data.set('locale', 'en');
          // our field names → the Brevo attributes ROLE, COMPANY, SOURCE
          data.set('ROLE', data.get('ROLLE') || '');
          data.set('COMPANY', data.get('VIRKSOMHET') || '');
          data.set('SOURCE', data.get('KILDE') || '');
          await fetch(CONFIG.endpoint, { method: 'POST', body: data, mode: 'no-cors' });
          succeed(false);
        }
      } catch (err) {
        fail('Noe gikk galt. Prøv igjen om litt.');
      } finally {
        btn.removeAttribute('aria-busy');
      }
    });
  });

  /* ---------------- survey ----------------
     Sent to the same Brevo form as the sign-up. That form only has the
     fields EMAIL, ROLE, COMPANY and SOURCE, so the answers are packed:
       ROLE     question 1 (vg3, vg12, st1, st2, ann)
       SOURCE   "us2;by=…;fl=…;si=…;va=…;br=…;me=…;mi=…;hi=…;ka=…;pr=…"
                (short codes, see value="" in index.html; multi = a+b)
       COMPANY  "historie: …" the free-text story (max 200 chars)
     The SV_* fields are sent as well, so they are stored on their own as
     soon as matching attributes are added to the Brevo form.
     Option order is shuffled per visitor (except data-fixed options such
     as "Annet" and "Vet ikke") to avoid order bias.
     ------------------------------------------------------------------ */
  const survey = $('[data-survey]');
  if (survey) {
    const form = $('form', survey);
    const stepEls = $$('[data-sv-step]', survey);
    const bar = $('[data-sv-bar]', survey);
    const count = $('[data-sv-count]', survey);
    const msg = $('[data-sv-msg]', survey);
    const back = $('[data-sv-back]', survey);
    const next = $('[data-sv-next]', survey);
    const nextLabel = $('[data-sv-next-label]', survey);
    const email = $('#sv-email', survey);
    const age = $('#sv-age', survey);
    const consent = $('#sv-ok', survey);
    const talk = $('#sv-talk', survey);
    const done = $('.survey__done', survey);
    let cur = 0;

    // shuffle options, keep data-fixed ones last
    const shuffle = (list) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    };
    $$('[data-shuffle]', survey).forEach((box) => {
      const kids = Array.from(box.children);
      const fixed = kids.filter((k) => k.hasAttribute('data-fixed'));
      shuffle(kids.filter((k) => !k.hasAttribute('data-fixed'))).concat(fixed).forEach((k) => box.appendChild(k));
    });
    const md = $('.md', survey);
    if (md) shuffle(Array.from(md.children)).forEach((k) => md.appendChild(k));

    const values = (name) => $$('input[name="' + name + '"]:checked', form).map((i) => i.value);
    const clear = () => {
      msg.textContent = '';
      $$('.is-error', survey).forEach((n) => n.classList.remove('is-error'));
      $$('[aria-invalid]', survey).forEach((n) => n.removeAttribute('aria-invalid'));
    };
    const show = (i, focus) => {
      cur = i;
      stepEls.forEach((s, k) => s.classList.toggle('is-active', k === i));
      const n = stepEls.length;
      count.textContent = i + 1 + ' av ' + n;
      bar.style.setProperty('--p', ((i + 1) / n).toFixed(3));
      back.hidden = i === 0;
      nextLabel.textContent = i === n - 1 ? 'Send svarene' : 'Neste';
      if (focus) {
        const q = $('.sv-q', stepEls[i]);
        q.setAttribute('tabindex', '-1');
        q.focus({ preventScroll: true });
        const top = survey.getBoundingClientRect().top;
        if (top < 70) window.scrollBy({ top: top - 100, behavior: RM ? 'auto' : 'smooth' });
      }
    };
    const advanceSoon = (s) => {
      if (RM) return;
      setTimeout(() => {
        if (stepEls[cur] === s && cur < stepEls.length - 1 && validStep(true)) show(cur + 1, true);
      }, 340);
    };

    stepEls.forEach((s) => {
      const name = s.dataset.name;
      const max = parseInt(s.dataset.max || '0', 10);
      s.addEventListener('change', (e) => {
        clear();
        const inp = e.target;
        if (s.hasAttribute('data-maxdiff')) {
          // the same item cannot be both most and least useful
          const other = inp.name === 'SV_MEST' ? 'SV_MINST' : 'SV_MEST';
          $$('input[name="' + other + '"]', s).forEach((b) => {
            b.disabled = b.value === inp.value;
            if (b.disabled) b.checked = false;
          });
          if (values('SV_MEST').length && values('SV_MINST').length) advanceSoon(s);
          return;
        }
        if (!name) return;
        if (inp.type === 'checkbox') {
          const box = inp.closest('.sv-opt');
          // an exclusive choice ("Ingen av disse", "Vet ikke") clears the rest, and the other way round
          if (inp.checked && box.hasAttribute('data-fixed') && /^(ing|vet)$/.test(inp.value)) {
            $$('input', s).forEach((b) => {
              if (b !== inp) b.checked = false;
            });
          } else if (inp.checked) {
            $$('.sv-opt[data-fixed] input', s).forEach((b) => {
              if (/^(ing|vet)$/.test(b.value)) b.checked = false;
            });
          }
          if (max) {
            const full = values(name).length >= max;
            $$('input', s).forEach((b) => {
              b.disabled = full && !b.checked;
            });
          }
        } else if (inp.type === 'radio') {
          advanceSoon(s);
        }
      });
    });

    const validStep = (quiet) => {
      const s = stepEls[cur];
      if (s.hasAttribute('data-final')) return true;
      if (s.hasAttribute('data-maxdiff')) {
        if (values('SV_MEST').length && values('SV_MINST').length) return true;
        if (!quiet) msg.textContent = 'Velg én «Mest» og én «Minst».';
        return false;
      }
      const min = parseInt(s.dataset.min || '0', 10);
      if (values(s.dataset.name).length >= min) return true;
      if (!quiet) msg.textContent = 'Velg et svar for å gå videre.';
      return false;
    };

    const pack = () => {
      const f = (n) => values(n).join('+');
      return [
        'us2',
        'by=' + f('SV_BY'),
        'fl=' + f('SV_FLYTT'),
        'si=' + f('SV_SIST'),
        'va=' + f('SV_VANSKELIG'),
        'br=' + f('SV_BRUKT'),
        'me=' + f('SV_MEST'),
        'mi=' + f('SV_MINST'),
        'hi=' + f('SV_HINDER'),
        'ka=' + f('SV_KANAL'),
        'pr=' + (talk.checked ? 'ja' : 'nei'),
      ].join(';').slice(0, 200);
    };

    const fail = (text, node) => {
      msg.textContent = text;
      if (node === email) email.closest('.signup__field').classList.add('is-error');
      else node.closest('.consent').classList.add('is-error');
      node.setAttribute('aria-invalid', 'true');
      node.focus();
    };

    back.addEventListener('click', () => {
      clear();
      if (cur > 0) show(cur - 1, true);
    });
    [email, age, consent].forEach((n) => n.addEventListener('input', clear));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clear();
      if (!stepEls[cur].hasAttribute('data-final')) {
        if (validStep()) show(cur + 1, true);
        return;
      }
      const addr = email.value.trim();
      if (!EMAIL_RE.test(addr)) return fail(addr ? 'Skriv inn en gyldig e-postadresse.' : 'Skriv inn e-postadressen din.', email);
      if (!age.checked) return fail('Du må være 16 år eller eldre for å svare.', age);
      if (!consent.checked) return fail('Kryss av for at du vil ha e-post fra oss, ellers kan vi ikke lagre svarene.', consent);

      const story = ($('#sv-story', survey).value || '').trim();
      const data = new FormData();
      data.set('EMAIL', addr);
      data.set('ROLE', values('SV_ROLLE')[0] || '');
      data.set('SOURCE', pack());
      data.set('COMPANY', story ? ('historie: ' + story).slice(0, 200) : '');
      ['SV_ROLLE', 'SV_BY', 'SV_FLYTT', 'SV_SIST', 'SV_VANSKELIG', 'SV_BRUKT', 'SV_MEST', 'SV_MINST', 'SV_HINDER', 'SV_KANAL'].forEach((n) =>
        data.set(n, values(n).join(', '))
      );
      data.set('SV_HISTORIE', story);
      data.set('SV_PRAT', talk.checked ? 'ja' : 'nei');
      const hp = $('input[name="nettsted"]', form).value;

      next.setAttribute('aria-busy', 'true');
      try {
        if (hp) {
          // honeypot filled: silently drop
        } else if (!CONFIG.endpoint) {
          await new Promise((r) => setTimeout(r, 650));
          $('[data-sv-done-text]', survey).textContent = 'Forhåndsvisning: skjemaet er ikke koblet til, så ingenting er lagret.';
        } else if (CONFIG.mode === 'api') {
          const res = await fetch(CONFIG.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
        } else {
          data.set('OPT_IN', '1');
          data.set('email_address_check', '');
          data.set('locale', 'en');
          await fetch(CONFIG.endpoint, { method: 'POST', body: data, mode: 'no-cors' });
        }
        survey.classList.add('is-done');
        done.focus({ preventScroll: true });
      } catch (err) {
        msg.textContent = 'Noe gikk galt. Prøv igjen om litt.';
      } finally {
        next.removeAttribute('aria-busy');
      }
    });

    show(0, false);
  }

  /* ---------------- ambassador application ----------------
     Sent to the same Brevo form as the sign-up. That form only has the
     fields EMAIL, ROLE, COMPANY and SOURCE, so the application is packed:
       ROLE     "ambassador"
       COMPANY  "ambassadør: <navn> · <skole/studiested> · <VGS | universitet/høyskole>" (max 200 chars)
       SOURCE   "amb1: <hvorfor>" (max 200 chars)
     The AMB_* fields are sent as well, so they are stored on their own as
     soon as matching attributes are added to the Brevo form.
     ------------------------------------------------------------------ */
  const amb = $('[data-amb]');
  if (amb) {
    const form = $('form', amb);
    const msg = $('[data-amb-msg]', amb);
    const btn = $('.amb__submit', amb);
    const done = $('.amb__done', amb);
    const name = $('#amb-name', amb);
    const school = $('#amb-school', amb);
    const email = $('#amb-email', amb);
    const why = $('#amb-why', amb);
    const student = $('#amb-student', amb);
    const consent = $('#amb-ok', amb);
    const levels = $$('input[name="AMB_NIVA"]', amb);
    const all = [...levels, name, school, email, why, student, consent];
    const holder = (n) => n.closest('.amb__field') || n.closest('.amb__level') || n.closest('.consent');
    const SCHOOL_HINT = { vgs: 'F.eks. Elvebakken vgs', uni: 'F.eks. UiO, NTNU eller BI' };
    levels.forEach((n) => n.addEventListener('change', () => {
      school.placeholder = SCHOOL_HINT[n.value];
    }));

    const clear = () => {
      msg.textContent = '';
      all.forEach((n) => {
        holder(n).classList.remove('is-error');
        n.removeAttribute('aria-invalid');
      });
    };
    const fail = (text, node) => {
      msg.textContent = text;
      holder(node).classList.add('is-error');
      node.setAttribute('aria-invalid', 'true');
      node.focus();
    };
    all.forEach((n) => n.addEventListener('input', clear));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clear();
      const who = name.value.trim();
      const where = school.value.trim();
      const addr = email.value.trim();
      const text = why.value.trim();
      const level = (levels.find((n) => n.checked) || {}).value;
      if (!level) return fail('Velg om du går på videregående eller studerer.', levels[0]);
      if (!who) return fail('Skriv inn navnet ditt.', name);
      if (!where) return fail(level === 'vgs' ? 'Skriv inn hvilken skole du går på.' : 'Skriv inn hvor du studerer.', school);
      if (!EMAIL_RE.test(addr)) return fail(addr ? 'Skriv inn en gyldig e-postadresse.' : 'Skriv inn e-postadressen din.', email);
      if (!text) return fail('Skriv kort hvorfor du vil bli ambassadør.', why);
      if (!student.checked) return fail('Du må være 16 år eller eldre for å søke.', student);
      if (!consent.checked) return fail('Kryss av for at du vil ha e-post fra oss, ellers kan vi ikke svare på søknaden.', consent);

      const data = new FormData();
      data.set('EMAIL', addr);
      data.set('ROLE', 'ambassador');
      data.set('COMPANY', ('ambassadør: ' + who + ' · ' + where + ' · ' + (level === 'vgs' ? 'VGS' : 'universitet/høyskole')).slice(0, 200));
      data.set('SOURCE', ('amb1: ' + text).slice(0, 200));
      data.set('AMB_NAVN', who);
      data.set('AMB_STUDIESTED', where);
      data.set('AMB_NIVA', level);
      data.set('AMB_HVORFOR', text);
      const hp = $('input[name="nettsted"]', form).value;

      btn.setAttribute('aria-busy', 'true');
      try {
        if (hp) {
          // honeypot filled: silently drop
        } else if (!CONFIG.endpoint) {
          await new Promise((r) => setTimeout(r, 650));
          $('[data-amb-done-title]', amb).textContent = 'Forhåndsvisning.';
          $('[data-amb-done-text]', amb).textContent = 'Skjemaet er ikke koblet til, så ingenting er lagret.';
        } else if (CONFIG.mode === 'api') {
          const res = await fetch(CONFIG.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          $('[data-amb-done-title]', amb).textContent = 'Takk for søknaden.';
          $('[data-amb-done-text]', amb).textContent = 'Vi tar kontakt på e-post.';
        } else {
          data.set('OPT_IN', '1');
          data.set('email_address_check', '');
          data.set('locale', 'en');
          await fetch(CONFIG.endpoint, { method: 'POST', body: data, mode: 'no-cors' });
        }
        amb.classList.add('is-done');
        done.focus({ preventScroll: true });
      } catch (err) {
        msg.textContent = 'Noe gikk galt. Prøv igjen om litt.';
      } finally {
        btn.removeAttribute('aria-busy');
      }
    });
  }

  /* "Bli partner": preselect the role in the closing form */
  $$('[data-pick-role]').forEach((a) => {
    a.addEventListener('click', () => {
      const box = $('#pamelding [data-signup]');
      if (!box) return;
      pickRole(box, a.dataset.pickRole);
      setTimeout(() => {
        const field = $('.signup__input', box);
        if (field) field.focus({ preventScroll: true });
      }, 700);
    });
  });
})();
/* A single accessible list is usable without script or motion. */
(() => {
  const section = document.querySelector('.study__schools');
  if (!section) return;
  const list = section.querySelector('.study__logos');
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  list.after(copy);
  section.classList.add('is-ready');
  const button = section.querySelector('.study__pause');
  button.hidden = false;
  button.addEventListener('click', () => {
    const paused = section.classList.toggle('is-paused');
    button.textContent = paused ? 'Fortsett' : 'Pause';
    button.setAttribute('aria-label', paused ? 'Fortsett å rulle logobanneret' : 'Sett logobanneret på pause');
  });
})();
