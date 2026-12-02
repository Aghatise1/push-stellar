(function () {
  'use strict';

  const root = document.querySelector('.push-landing');
  if (!root) return;

  const $ = s => root.querySelector(s);
  const $$ = s => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const smooth = t => t * t * (3 - 2 * t);
  const windowBand = (p, a, b, c, d) => {
    if (p <= a || p >= d) return 0;
    if (p < b) return smooth((p - a) / Math.max(0.0001, b - a));
    if (p > c) return 1 - smooth((p - c) / Math.max(0.0001, d - c));
    return 1;
  };

  // 1. Hero circuit traces
  const wires = $('.wires');
  const chips = $('.chips');
  if (wires) {
    const paths = [
      'M0 262H124Q140 262 140 278V428Q140 444 156 444H296',
      'M0 318H280Q296 318 296 334V860',
      'M0 500H70Q86 500 86 484V468Q86 452 102 452H1136',
      'M0 556H98Q114 556 114 540V526Q114 510 130 510H1284Q1300 510 1300 526V548Q1300 564 1316 564H1432',
      'M0 618H120',
      'M140 606V572Q140 556 156 556H1264Q1280 556 1280 572V606Q1280 622 1296 622H1432',
      'M1432 262H1306Q1290 262 1290 278V428Q1290 444 1274 444H1136',
      'M1432 318H1152Q1136 318 1136 334V860',
      'M1340 452V484Q1340 500 1356 500H1432'
    ];
    paths.forEach((d, i) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      for (const [k, v] of Object.entries({ d, fill: 'none', stroke: '#dce2ee', 'stroke-width': 1.4, 'stroke-linecap': 'round' })) {
        path.setAttribute(k, v);
      }
      wires.append(path);
      if (i < 4) {
        const pulse = path.cloneNode();
        pulse.setAttribute('stroke', '#1c222d');
        pulse.setAttribute('stroke-width', '1.8');
        pulse.setAttribute('opacity', '.42');
        pulse.classList.add('pulse');
        pulse.style.setProperty('--duration', [7, 8, 9, 11][i] + 's');
        pulse.style.setProperty('--delay', (-i * 2) + 's');
        wires.append(pulse);
      }
    });
  }
  if (chips) {
    [
      [-45, 35, 28, 28], [-43, 49, 24, 42], [-24, 51, 52, 24],
      [20, 51, 46, 24], [40, 51, 56, 24], [-44, 70, 52, 26],
      [42, 35, 28, 28], [40, 70, 32, 32]
    ].forEach(([xPct, yPct, w, h], i) => {
      const el = document.createElement('span');
      el.className = 'chip';
      el.style.cssText = 'left:calc(50% + ' + xPct + 'vw);top:' + yPct + '%;width:' + w + 'px;height:' + h + 'px';
      if (i === 6) el.style.borderRadius = '50%';
      el.textContent = '···';
      chips.append(el);
    });
  }

  // 2. Toast & Copy to Clipboard
  let toastTimer = 0;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.copy;
      const done = () => showToast('Copied: ' + val);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(done);
      } else {
        done();
      }
    });
  });

  // 3. Statement word illumination
  const statementEl = $('#statement');
  const words = [];
  if (statementEl) {
    'Clear briefs, protected USDC escrow, and direct wallet payouts in one shared freelance record.'
      .split(' ')
      .forEach((word, i, arr) => {
        const span = document.createElement('span');
        span.className = 'word';
        span.textContent = word;
        statementEl.append(span, i < arr.length - 1 ? ' ' : '');
        words.push(span);
      });
  }

  // 4. 6-Beat Straight Coin Drop Journey
  const journeyTrack = $('#handover');
  const journeySticky = $('#journeySticky');
  const topHandClosedBack = $('#topHandClosedBack');
  const topHandClosedThumb = $('#topHandClosedThumb');
  const topHandOpen = $('#topHandOpen');
  const dropCoinWrap = $('#dropCoinWrap');
  const dropCoinSheen = $('#dropCoinSheen');
  const walletBack = $('#walletBack');
  const walletFront = $('#walletFront');
  const walletToast = $('#walletToast');
  const hsLeft = $('#hsLeft');
  const hsRight = $('#hsRight');
  const hsClasp = $('#hsClasp');
  const trustCaption = $('#trustCaption');
  const beatRelease = $('#beatRelease');
  const beatAgree = $('#beatAgree');
  const beatTrust = $('#beatTrust');
  const beatProtect = $('#beatProtect');
  const beatMove = $('#beatMove');
  const beatWalletCopy = $('#beatWalletCopy');

  function updateJourney() {
    if (!journeyTrack || !journeySticky) return;
    const rect = journeyTrack.getBoundingClientRect();
    const scrollable = Math.max(1, journeyTrack.offsetHeight - window.innerHeight);
    const p = reduced.matches ? 0.42 : clamp(-rect.top / scrollable);

    const vh = journeySticky.offsetHeight || window.innerHeight;
    const coinSize = dropCoinWrap.offsetWidth || 110;
    const topHandH = topHandClosedBack.offsetHeight || 260;
    const walletH = walletBack.offsetHeight || 340;

    const openMix = smooth(clamp((p - 0.005) / 0.05));
    const topExit = smooth(clamp((p - 0.05) / 0.11));
    const topFade = 1 - smooth(clamp((p - 0.11) / 0.05));

    journeySticky.style.setProperty('--top-hand-y', (-topExit * 130).toFixed(2) + '%');
    topHandClosedBack.style.opacity = ((1 - openMix) * topFade).toFixed(3);
    topHandClosedThumb.style.opacity = ((1 - openMix) * topFade).toFixed(3);
    topHandOpen.style.opacity = (openMix * topFade).toFixed(3);

    const relOp = windowBand(p, -0.05, 0.0, 0.08, 0.14);
    beatRelease.style.opacity = relOp.toFixed(3);
    beatRelease.style.transform = 'translateY(' + ((1 - relOp) * 20).toFixed(1) + 'px)';

    const agreeOp = windowBand(p, 0.12, 0.16, 0.26, 0.31);
    const agreeDir = p < 0.21 ? (1 - agreeOp) * 26 : -(1 - agreeOp) * 26;
    beatAgree.style.opacity = agreeOp.toFixed(3);
    beatAgree.style.transform = 'translateY(' + agreeDir.toFixed(1) + 'px) scale(' + (0.97 + agreeOp * 0.03).toFixed(3) + ')';

    const trustOp = windowBand(p, 0.29, 0.33, 0.47, 0.51);
    beatTrust.style.opacity = trustOp.toFixed(3);
    const ht = clamp((p - 0.30) / 0.20);
    const approach = smooth(clamp(ht / 0.32));
    const reachShift = (1 - approach) * 44;
    const claspIn = smooth(clamp((ht - 0.28) / 0.11));
    const claspOut = smooth(clamp((ht - 0.78) / 0.18));
    const openHandsOp = (1 - claspIn) * (1 - claspOut);
    const claspOp = claspIn * (1 - claspOut);
    const shakePhase = clamp((ht - 0.39) / 0.37) * Math.PI * 3.0;
    const shakeY = (ht > 0.39 && ht < 0.78) ? Math.sin(shakePhase) * 11 : 0;

    hsLeft.style.opacity = openHandsOp.toFixed(3);
    hsLeft.style.transform = 'translate3d(' + (-reachShift).toFixed(2) + '%, -50%, 0)';
    hsRight.style.opacity = openHandsOp.toFixed(3);
    hsRight.style.transform = 'translate3d(' + reachShift.toFixed(2) + '%, -50%, 0)';
    hsClasp.style.opacity = claspOp.toFixed(3);
    hsClasp.style.transform = 'translate3d(-50%, calc(-50% + ' + shakeY.toFixed(1) + 'px), 0) scale(' + (0.98 + claspIn * 0.02).toFixed(3) + ')';

    const capIn = smooth(clamp((ht - 0.10) / 0.16)) * (1 - claspOut);
    trustCaption.style.opacity = capIn.toFixed(3);
    trustCaption.style.transform = 'translateY(' + ((1 - capIn) * 18).toFixed(1) + 'px)';

    const protOp = windowBand(p, 0.49, 0.53, 0.62, 0.67);
    const protDir = p < 0.58 ? (1 - protOp) * 26 : -(1 - protOp) * 26;
    beatProtect.style.opacity = protOp.toFixed(3);
    beatProtect.style.transform = 'translateY(' + protDir.toFixed(1) + 'px) scale(' + (0.97 + protOp * 0.03).toFixed(3) + ')';

    const moveOp = windowBand(p, 0.65, 0.69, 0.78, 0.83);
    const moveDir = p < 0.74 ? (1 - moveOp) * 26 : -(1 - moveOp) * 26;
    beatMove.style.opacity = moveOp.toFixed(3);
    beatMove.style.transform = 'translateY(' + moveDir.toFixed(1) + 'px) scale(' + (0.97 + moveOp * 0.03).toFixed(3) + ')';

    const walletRise = smooth(clamp((p - 0.80) / 0.10));
    const catchDip = p > 0.91 ? Math.sin(clamp((p - 0.91) / 0.08) * Math.PI) * 9 : 0;
    const walletOffsetPx = (1 - walletRise) * (walletH * 1.15) + catchDip;
    journeySticky.style.setProperty('--wallet-y', walletOffsetPx.toFixed(1) + 'px');
    const wOp = clamp(walletRise * 1.6).toFixed(3);
    walletBack.style.opacity = wOp;
    walletFront.style.opacity = wOp;

    const walletCopyOp = smooth(clamp((p - 0.82) / 0.07));
    beatWalletCopy.style.opacity = walletCopyOp.toFixed(3);
    beatWalletCopy.style.transform = 'translateX(-50%) translateY(' + ((1 - walletCopyOp) * 16).toFixed(1) + 'px)';

    const heldY = topHandH * 0.74 - coinSize * 0.48;
    const midFloatY = vh * 0.45 - coinSize * 0.5;
    const walletTopInStage = vh - walletH + walletH * 0.03;
    const slotY = walletTopInStage + walletH * 0.275 - coinSize * 0.44;
    const pocketDeepY = slotY + coinSize * 0.82;

    let coinY = heldY, coinScale = 0.88, coinOp = 1;
    if (p < 0.02) {
      coinY = heldY;
      coinScale = 0.88;
    } else if (p < 0.14) {
      const u = smooth((p - 0.02) / 0.12);
      coinY = heldY + (midFloatY - heldY) * u;
      coinScale = 0.88 + u * 0.14;
    } else if (p < 0.82) {
      const u = (p - 0.14) / (0.82 - 0.14);
      coinY = midFloatY + u * (vh * 0.05);
      const hsLift = windowBand(p, 0.30, 0.35, 0.46, 0.50);
      coinY -= hsLift * (vh * 0.22);
      coinScale = 1.02 - hsLift * 0.15;
    } else if (p < 0.91) {
      const u = smooth((p - 0.82) / 0.09);
      const fromY = midFloatY + vh * 0.05;
      coinY = fromY + (slotY - fromY) * u;
      coinScale = 1.02 - u * 0.08;
    } else {
      const u = smooth((p - 0.91) / 0.09);
      coinY = slotY + (pocketDeepY - slotY) * u;
      coinScale = 0.94 - u * 0.06;
      coinOp = 1 - clamp((u - 0.78) / 0.22);
    }

    dropCoinWrap.style.transform = 'translate3d(0,' + coinY.toFixed(1) + 'px,0) scale(' + coinScale.toFixed(3) + ')';
    dropCoinWrap.style.opacity = coinOp.toFixed(3);
    dropCoinSheen.style.setProperty('--coin-light-y', (12 + p * 78).toFixed(1) + '%');
    walletToast.classList.toggle('show', p >= 0.92);
  }

  function onScrollUpdate() {
    updateJourney();
    if (statementEl && words.length) {
      const stRect = statementEl.getBoundingClientRect();
      const t = clamp((window.innerHeight * 0.94 - stRect.top) / (window.innerHeight * 0.65));
      words.forEach((w, i) => w.classList.toggle('lit', reduced.matches || i < t * words.length));
    }
  }
  addEventListener('scroll', onScrollUpdate, { passive: true });
  addEventListener('resize', onScrollUpdate, { passive: true });
  onScrollUpdate();

  // 5. Counting Stats & Chapter Reveals
  const statEls = $$('#numbers strong[data-count]');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const statObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        statObs.unobserve(el);
        const target = Number(el.dataset.count);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        function step(now) {
          const p = Math.min(1, (now - start) / 850);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.2 });
    statEls.forEach(el => statObs.observe(el));

    const chapObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          chapObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    $$('.chapter').forEach(ch => chapObs.observe(ch));
  } else {
    $$('.chapter').forEach(ch => ch.classList.add('in-view'));
  }

  // 6. Hero Hand + Coin Pointer-Controlled Wrist Turn
  const hero = $('.hero');
  const handStage = $('#handStage');
  const handImg = $('#handImg');
  const coinGlint = $('#coinGlint');
  if (hero && handStage && handImg) {
    const layers = [['.wires', -0.32], ['.headline', 0.22], ['.info', 0.38], ['.chips', 0.65], ['.node', 1.65]]
      .map(([sel, depth]) => [$(sel), depth]);
    const cards = $$('.card');
    let targetX = 0.5, targetY = 0.5, x = 0.5, y = 0.5;
    let lastMove = -Infinity, prevTime = 0, rafId = 0, heroVisible = true;

    function applyHeroTransforms(cx, cy) {
      const dx = cx - 0.5, dy = cy - 0.5;
      handStage.style.transform =
        'translate3d(' + (dx * 11).toFixed(2) + 'px,' + (dy * 5.5).toFixed(2) + 'px,0) ' +
        'rotateY(' + (dx * 15).toFixed(2) + 'deg) rotateX(' + (-dy * 8).toFixed(2) + 'deg) rotateZ(' + (dx * 5).toFixed(2) + 'deg)';
      handImg.style.filter = 'drop-shadow(' + (-dx * 16).toFixed(1) + 'px ' + (14 - dy * 8).toFixed(1) + 'px 24px rgba(14, 17, 22, 0.22))';
      if (coinGlint) {
        coinGlint.style.setProperty('--glint-x', (50 - dx * 75).toFixed(1) + '%');
        coinGlint.style.setProperty('--glint-y', (50 - dy * 65).toFixed(1) + '%');
      }
      layers.forEach(([el, z]) => {
        if (!el) return;
        el.style.transform = 'translate(' + (-dx * z * 14).toFixed(2) + 'px,' + (-dy * z * 10).toFixed(2) + 'px)';
      });
      cards.forEach(card => {
        const r = card.getBoundingClientRect();
        const ox = cx - (r.left + r.width / 2) / Math.max(1, window.innerWidth);
        const oy = cy - (r.top + r.height / 2) / Math.max(1, window.innerHeight);
        card.style.transform = 'translate(' + (dx * 10).toFixed(2) + 'px,' + (dy * 10).toFixed(2) + 'px) rotateY(' + (ox * 14).toFixed(2) + 'deg) rotateX(' + (-oy * 12).toFixed(2) + 'deg)';
        card.style.setProperty('--gx', (cx * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (cy * 100).toFixed(1) + '%');
      });
    }

    function tick(now) {
      rafId = 0;
      if (reduced.matches || document.hidden || !heroVisible) return;
      const dt = prevTime ? Math.min(0.12, (now - prevTime) / 1000) : 0;
      prevTime = now;
      const idle = (now - lastMove) > 4000;
      const tx = idle ? 0.5 + 0.22 * Math.sin(now * 0.00065) : targetX;
      const ty = idle ? 0.5 + 0.14 * Math.sin(now * 0.00045) : targetY;
      const alpha = 1 - Math.exp(-dt * (idle ? 2.2 : 8.5));
      x += (tx - x) * alpha;
      y += (ty - y) * alpha;
      applyHeroTransforms(x, y);
      rafId = requestAnimationFrame(tick);
    }

    function syncHeroMotion() {
      cancelAnimationFrame(rafId);
      prevTime = 0;
      if (reduced.matches) {
        handStage.style.removeProperty('transform');
        handImg.style.removeProperty('filter');
        [...layers.map(l => l[0]), ...cards].forEach(el => el && el.style.removeProperty('transform'));
      } else if (heroVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
      onScrollUpdate();
    }

    hero.addEventListener('pointermove', e => {
      targetX = clamp(e.clientX / Math.max(1, window.innerWidth));
      targetY = clamp(e.clientY / Math.max(1, window.innerHeight));
      lastMove = performance.now();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { lastMove = -Infinity; });

    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; syncHeroMotion(); }).observe(hero);
    document.addEventListener('visibilitychange', syncHeroMotion);
    reduced.addEventListener('change', syncHeroMotion);
    syncHeroMotion();
  }

  // 7. Interactive Monochrome Kinetic Particle Field in Hero
  (function initHeroParticles() {
    const canvas = $('#heroParticles');
    if (!canvas || !hero || reduced.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, raf = 0, inView = true, mx = -999, my = -999;
    const ripples = [], pts = [];

    function resize() {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts.length = 0;
      const count = Math.min(64, Math.max(22, Math.round((w * h) / 19500)));
      for (let i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.34,
          r: 1.0 + Math.random() * 1.4,
          soft: Math.random() > 0.5
        });
      }
    }

    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mx = -999; my = -999; });
    hero.addEventListener('pointerdown', e => {
      if (e.target.closest('a, button')) return;
      const r = hero.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, rad: 4, alpha: 0.42 });
      if (ripples.length > 5) ripples.shift();
    }, { passive: true });

    function frame() {
      raf = 0;
      if (!inView || document.hidden || reduced.matches) return;
      ctx.clearRect(0, 0, w, h);

      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k];
        rp.rad += 4.2;
        rp.alpha *= 0.94;
        if (rp.alpha < 0.015) { ripples.splice(k, 1); continue; }
        ctx.strokeStyle = 'rgba(14, 17, 22, ' + (rp.alpha * 0.36).toFixed(3) + ')';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 24000 && d2 > 1) {
          const dist = Math.sqrt(d2);
          const f = (1 - dist / 155) * 0.55;
          p.vx += (dx / dist) * f * 0.075;
          p.vy += (dy / dist) * f * 0.075;
        }
        p.vx *= 0.986; p.vy *= 0.986;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const ld2 = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
          if (ld2 < 14400) {
            const nearPtr = d2 < 32000;
            const a = (1 - Math.sqrt(ld2) / 120) * (nearPtr ? 0.24 : 0.09);
            ctx.strokeStyle = 'rgba(14, 17, 22, ' + a.toFixed(3) + ')';
            ctx.lineWidth = nearPtr ? 1.05 : 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        const near = d2 < 26000;
        ctx.fillStyle = near ? 'rgba(14, 17, 22, 0.62)' : (p.soft ? 'rgba(92, 114, 145, 0.34)' : 'rgba(14, 17, 22, 0.22)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, near ? p.r * 1.3 : p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    addEventListener('resize', resize, { passive: true });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !raf) raf = requestAnimationFrame(frame);
    }).observe(hero);
    raf = requestAnimationFrame(frame);
  })();

  // 8. Moving Blue & Sky-Blue Fluid Aurora in Closing CTA Box
  (function initFooterBlueFlow() {
    const canvas = $('#footerBlueFlow');
    const invite = $('.invite');
    if (!canvas || !invite || reduced.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, raf = 0, inView = false, t = 0;
    const motes = [];

    function resize() {
      const r = invite.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes.length = 0;
      for (let i = 0; i < 36; i++) {
        motes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: 0.25 + Math.random() * 0.45, vy: (Math.random() - 0.5) * 0.24,
          r: 1.1 + Math.random() * 1.9, a: 0.22 + Math.random() * 0.55
        });
      }
    }

    function drawWave(yBase, amp, freq, phase, speed, colorA, colorB) {
      const grad = ctx.createLinearGradient(0, yBase - amp * 2.4, w, yBase + amp * 2.4);
      grad.addColorStop(0, colorA);
      grad.addColorStop(0.5, colorB);
      grad.addColorStop(1, colorA);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 24; x += 24) {
        const y = yBase + Math.sin(x * freq + t * speed + phase) * amp + Math.cos(x * (freq * 0.55) - t * (speed * 0.7) + phase) * (amp * 0.55);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }

    function tickFlow() {
      raf = 0;
      if (!inView || document.hidden || reduced.matches) return;
      t += 0.014;
      ctx.clearRect(0, 0, w, h);

      const g1x = w * (0.25 + 0.14 * Math.sin(t * 0.6));
      const g1y = h * (0.35 + 0.12 * Math.cos(t * 0.5));
      const rad1 = ctx.createRadialGradient(g1x, g1y, 10, g1x, g1y, Math.max(w, h) * 0.55);
      rad1.addColorStop(0, 'rgba(94, 178, 255, 0.34)');
      rad1.addColorStop(0.55, 'rgba(46, 134, 222, 0.14)');
      rad1.addColorStop(1, 'rgba(10, 18, 34, 0)');
      ctx.fillStyle = rad1;
      ctx.fillRect(0, 0, w, h);

      const g2x = w * (0.76 + 0.12 * Math.cos(t * 0.45));
      const g2y = h * (0.68 + 0.12 * Math.sin(t * 0.55));
      const rad2 = ctx.createRadialGradient(g2x, g2y, 10, g2x, g2y, Math.max(w, h) * 0.52);
      rad2.addColorStop(0, 'rgba(130, 208, 255, 0.32)');
      rad2.addColorStop(0.55, 'rgba(46, 134, 222, 0.16)');
      rad2.addColorStop(1, 'rgba(10, 18, 34, 0)');
      ctx.fillStyle = rad2;
      ctx.fillRect(0, 0, w, h);

      drawWave(h * 0.56, 36, 0.0042, 0.4, 1.0, 'rgba(46, 134, 222, 0.14)', 'rgba(94, 178, 255, 0.26)');
      drawWave(h * 0.68, 28, 0.0056, 2.1, -0.85, 'rgba(94, 178, 255, 0.12)', 'rgba(148, 214, 255, 0.24)');
      drawWave(h * 0.80, 22, 0.0068, 4.0, 0.72, 'rgba(32, 114, 204, 0.18)', 'rgba(108, 192, 255, 0.28)');

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy + Math.sin(t + i) * 0.12;
        if (m.x > w + 10) m.x = -10;
        if (m.y < -10) m.y = h + 10;
        if (m.y > h + 10) m.y = -10;
        ctx.fillStyle = 'rgba(164, 222, 255, ' + m.a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tickFlow);
    }

    resize();
    addEventListener('resize', resize, { passive: true });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !raf) raf = requestAnimationFrame(tickFlow);
    }).observe(invite);
  })();
})();
