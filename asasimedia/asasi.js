/* ═══════════════════════════════════════════
   ASASI MEDIA — Scripts
   ═══════════════════════════════════════════ */

/* ─── NAV SCROLL ────────────────────────── */
(function () {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });
})();

/* ─── MOBILE MENU ───────────────────────── */
(function () {
  const btn  = document.getElementById('nav-hamburger');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    // Animate spans
    const spans = btn.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
})();

/* ─── HERO CANVAS ───────────────────────── */
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const LABELS = ['المحتوى', 'الإعلانات', 'CRM', 'المبيعات', 'الأتمتة'];
  let W, H, cx, cy, nodes = [], t = 0, animId;

  function orbitR() { return Math.min(W, H) * 0.26; }

  function buildNodes() {
    nodes = [{ x: cx, y: cy, label: 'ATHATHI', isCenter: true }];
    LABELS.forEach((label, i) => {
      const angle = (i / LABELS.length) * Math.PI * 2 - Math.PI / 2;
      nodes.push({ x: 0, y: 0, label, isCenter: false, angle, flow: i / LABELS.length });
    });
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    cx = W / 2; cy = H / 2;
    buildNodes();
  }

  function update() {
    t += 0.006;
    const r = orbitR();
    nodes.slice(1).forEach(n => {
      n.angle += 0.0025;
      n.x = cx + Math.cos(n.angle) * r;
      n.y = cy + Math.sin(n.angle) * r;
      n.flow = (n.flow + 0.004) % 1;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(216,195,165,0.055)';
    ctx.lineWidth = 1;
    const g = 70;
    for (let x = 0; x <= W; x += g) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += g) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const center = nodes[0];

    // Connection lines
    nodes.slice(1).forEach(n => {
      const grad = ctx.createLinearGradient(n.x, n.y, center.x, center.y);
      grad.addColorStop(0, 'rgba(216,195,165,0.05)');
      grad.addColorStop(1, 'rgba(216,195,165,0.35)');
      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(center.x, center.y);
      ctx.stroke();

      // Flowing particle
      const fx = n.x + (center.x - n.x) * n.flow;
      const fy = n.y + (center.y - n.y) * n.flow;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(216,195,165,0.85)';
      ctx.fill();
    });

    // Center glow
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 110);
    grd.addColorStop(0, 'rgba(216,195,165,0.1)');
    grd.addColorStop(1, 'rgba(216,195,165,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2); ctx.fill();

    // Pulse rings
    const pulse = (Math.sin(t * 1.8) + 1) / 2;
    [38, 56, 78].forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r + pulse * 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(216,195,165,${0.14 - i * 0.04})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Center node
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(216,195,165,0.12)'; ctx.fill();
    ctx.strokeStyle = 'rgba(216,195,165,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();

    // Center label
    ctx.fillStyle = 'rgba(216,195,165,0.9)';
    ctx.font = 'bold 8px Cairo, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('أثاثي', cx, cy - 5);
    ctx.fillText('Media', cx, cy + 6);

    // Outer nodes
    nodes.slice(1).forEach(n => {
      ctx.beginPath(); ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(216,195,165,0.7)'; ctx.fill();
      ctx.strokeStyle = 'rgba(216,195,165,0.3)'; ctx.lineWidth = 1.5; ctx.stroke();

      // Label pushed outward
      const ang = Math.atan2(n.y - cy, n.x - cx);
      const lx = n.x + Math.cos(ang) * 38;
      const ly = n.y + Math.sin(ang) * 26;

      ctx.fillStyle = 'rgba(248,246,242,0.65)';
      ctx.font = '13px Cairo, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.label, lx, ly);
    });
  }

  function loop() {
    update(); draw();
    animId = requestAnimationFrame(loop);
  }

  // Init
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  loop();
})();

/* ─── SCROLL REVEAL ─────────────────────── */
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
})();

/* ─── COUNTER ANIMATION ─────────────────── */
(function () {
  const statEls = document.querySelectorAll('[data-count]');
  if (!statEls.length) return;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCount(el) {
    const target   = parseFloat(el.dataset.count);
    const prefix   = el.dataset.prefix || '';
    const suffix   = el.dataset.suffix || '';
    const unit     = el.dataset.unit   || '';
    const dur      = 2200;
    const start    = performance.now();

    function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const v = easeOut(p) * target;
      const display = target >= 10 ? Math.round(v) : v.toFixed(0);
      el.textContent = prefix + display + unit + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCount(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  statEls.forEach(el => obs.observe(el));
})();

/* ─── FAQ ACCORDION ─────────────────────── */
(function () {
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;

    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item.open').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-a').style.maxHeight = '0';
      });
      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
})();

/* ─── IMAGE LIGHTBOX ────────────────────── */
(function () {
  const lb      = document.getElementById('lightbox');
  const lbImg   = document.getElementById('lightbox-img');
  const lbClose = document.getElementById('lightbox-close');
  if (!lb || !lbImg) return;

  function open(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('img.zoomable').forEach(img => {
    img.addEventListener('click', () => open(img.src, img.alt));
  });

  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target === lbClose) close();
  });
  lbClose.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lb.classList.contains('open')) close();
  });
})();
