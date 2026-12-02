(function () {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Mobile Navigation Dropdown
  const menuBtn = document.getElementById('menuBtn');
  const dropdown = document.getElementById('mobileDropdown');
  if (menuBtn && dropdown) {
    function toggle(open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      dropdown.classList.toggle('open', open);
      dropdown.inert = !open;
    }
    menuBtn.addEventListener('click', () => toggle(menuBtn.getAttribute('aria-expanded') === 'false'));
    toggle(false);
    document.addEventListener('click', e => { if (!e.target.closest('.brandbar')) toggle(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  }

  // 2. Reading Progress Bar & Sticky Nav Elevation
  const nav = document.querySelector('.site-nav');
  let prog = document.querySelector('.reading-progress');
  if (!prog && nav) {
    prog = document.createElement('div');
    prog.className = 'reading-progress';
    prog.setAttribute('aria-hidden', 'true');
    document.body.prepend(prog);
  }
  function syncScrollChrome() {
    const sy = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', sy > 18);
    if (prog) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      prog.style.width = ((sy / maxS) * 100).toFixed(2) + '%';
    }
  }
  addEventListener('scroll', syncScrollChrome, { passive: true });
  addEventListener('resize', syncScrollChrome, { passive: true });
  syncScrollChrome();

  // 3. Password Show/Hide Toggle Enhancement on Public Auth Forms
  document.querySelectorAll('body.site-mode .auth-panel input[type="password"]').forEach(pw => {
    if (pw.closest('.pw-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'pw-wrap';
    pw.parentNode.insertBefore(wrap, pw);
    wrap.appendChild(pw);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pw-toggle';
    btn.textContent = 'Show';
    btn.setAttribute('aria-label', 'Show password');
    btn.addEventListener('click', () => {
      const show = pw.type === 'password';
      pw.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
    wrap.appendChild(btn);
  });

  // 4. Cursor-Tracking Subtle Sheen on Dimensional Cards
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('body.site-mode .panel').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
      }, { passive: true });
    });
  }

  // 5. Staggered Scroll Reveals on Public Subpages
  const revealTargets = [...document.querySelectorAll('body.site-mode .panel, body.site-mode .ordered-steps li, body.site-mode .dark-band, body.site-mode .investor-handshake, body.site-mode details.faq-box')];
  if (!reduced.matches && 'IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.style.transitionDelay = ((idx % 4) * 45) + 'ms';
    });
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealTargets.forEach(el => revObs.observe(el));
  }

  // 6. Subtle Monochrome Particle Field inside Dark Editorial Bands
  if (!reduced.matches) {
    document.querySelectorAll('body.site-mode .dark-band').forEach(band => {
      const canvas = document.createElement('canvas');
      canvas.className = 'band-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      band.prepend(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let w = 0, h = 0, raf = 0, visible = false;
      let mx = -999, my = -999;
      const pts = [];

      function resize() {
        const r = band.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(1, r.width);
        h = Math.max(1, r.height);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        pts.length = 0;
        const count = Math.min(32, Math.max(16, Math.round((w * h) / 14500)));
        for (let i = 0; i < count; i++) {
          pts.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.34,
            vy: (Math.random() - 0.5) * 0.28,
            r: 1.0 + Math.random() * 1.4,
            bright: Math.random() > 0.45
          });
        }
      }

      band.addEventListener('pointermove', e => {
        const r = band.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
      }, { passive: true });
      band.addEventListener('pointerleave', () => { mx = -999; my = -999; });

      function step() {
        raf = 0;
        if (!visible || document.hidden) return;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const dx = p.x - mx;
          const dy = p.y - my;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16000 && d2 > 1) {
            const dist = Math.sqrt(d2);
            const f = (1 - dist / 126) * 0.45;
            p.vx += (dx / dist) * f * 0.08;
            p.vy += (dy / dist) * f * 0.08;
          }
          p.vx *= 0.99;
          p.vy *= 0.99;
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;

          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j];
            const lx = p.x - q.x;
            const ly = p.y - q.y;
            const ld = lx * lx + ly * ly;
            if (ld < 12500) {
              const alpha = (1 - Math.sqrt(ld) / 112) * 0.16;
              ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = p.bright ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.24)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        raf = requestAnimationFrame(step);
      }

      resize();
      addEventListener('resize', resize, { passive: true });
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(step);
      }).observe(band);
    });
  }
})();
