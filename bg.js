/* vaked.dev — living capability-graph background
   Drifting node constellation + slow aurora blobs, rendered on a fixed canvas.
   DPR-aware, pauses when tab hidden, honors prefers-reduced-motion,
   subtle parallax toward the pointer. Pure vanilla, no deps. */

(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: true });

  // brand node palette (violet / indigo, rare orange apex)
  const PALETTE = ['#7c3aed', '#6366f1', '#8b5cf6', '#4f46e5', '#a78bfa'];
  const APEX = '#f97316';

  let W = 0, H = 0, DPR = 1;
  let nodes = [];
  let raf = 0, running = false;
  const pointer = { x: -9999, y: -9999, px: 0, py: 0 };

  // slow-drifting aurora blobs
  const BLOBS = [
    { hue: '124, 58, 237', x: 0.20, y: 0.25, r: 0.42, ax: 0.00007, ay: 0.00005, p: 0 },
    { hue: '99, 102, 241',  x: 0.78, y: 0.65, r: 0.50, ax: 0.00005, ay: 0.00008, p: 2 },
    { hue: '249, 115, 22',  x: 0.55, y: 0.10, r: 0.30, ax: 0.00009, ay: 0.00004, p: 4 },
  ];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
  }

  function seed() {
    // density scales with viewport area, capped for perf
    const target = Math.min(120, Math.round((W * H) / 16000));
    nodes = [];
    for (let i = 0; i < target; i++) {
      const apex = Math.random() < 0.06;
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: apex ? 2.6 + Math.random() * 1.2 : 1 + Math.random() * 1.6,
        c: apex ? APEX : PALETTE[(Math.random() * PALETTE.length) | 0],
        apex,
      });
    }
  }

  const LINK_DIST = 132;
  const LINK_DIST_SQ = LINK_DIST * LINK_DIST;

  function drawAurora(t) {
    for (const b of BLOBS) {
      const cx = (b.x + Math.sin(t * b.ax + b.p) * 0.07) * W;
      const cy = (b.y + Math.cos(t * b.ay + b.p) * 0.07) * H;
      const rad = b.r * Math.max(W, H);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(${b.hue}, 0.10)`);
      g.addColorStop(1, `rgba(${b.hue}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function step(t) {
    // pointer parallax easing
    pointer.px += (pointer.x - pointer.px) * 0.05;
    pointer.py += (pointer.y - pointer.py) * 0.05;

    ctx.clearRect(0, 0, W, H);
    drawAurora(t);

    // advance + wrap
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
    }

    // links
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK_DIST_SQ) {
          const alpha = (1 - d2 / LINK_DIST_SQ) * 0.22;
          ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // nodes (+ pointer link glow)
    for (const n of nodes) {
      const pdx = n.x - pointer.px, pdy = n.y - pointer.py;
      const near = pdx * pdx + pdy * pdy < 26000;
      if (near) {
        const a = (1 - (pdx * pdx + pdy * pdy) / 26000) * 0.5;
        ctx.strokeStyle = `rgba(165, 180, 252, ${a})`;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(pointer.px, pointer.py);
        ctx.stroke();
      }
      if (n.apex) {
        ctx.shadowColor = n.c; ctx.shadowBlur = 10;
      }
      ctx.fillStyle = n.c;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function loop(now) {
    step(now);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduce) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function init() {
    document.body.prepend(canvas);
    resize();
    if (reduce) { step(0); return; }   // single static frame
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.x = -9999; pointer.y = -9999; }, { passive: true });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
