// ============================================================================
//  PERFORMANCE-OPTIMIZED PARTICLE & CONFETTI SYSTEM + FLOATING ORNAMENTS
//  - Uses devicePixelRatio capped at 1.75
//  - Automatically stops requestAnimationFrame when browser tab is hidden
//  - Caps ambient particles for smooth 60 FPS on mobile & desktop
// ============================================================================
window.StoryAnimations = (() => {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("particle-canvas");
  const decorLayer = document.getElementById("bd-decor-layer");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const PALETTE = [
    "239, 175, 197", // Soft Pink #EFAFC5
    "217, 130, 165", // Dusty Rose #D982A5
    "220, 211, 242", // Lavender #DCD3F2
    "247, 212, 197", // Soft Peach #F7D4C5
    "255, 252, 248", // Warm White #FFFCF8
  ];

  let w = 0, h = 0, dpr = 1;
  let raf = 0, last = 0;
  let ambient = [];
  let bursts = [];

  function initAmbient() {
    const isMobile = w < 640;
    const count = isMobile ? 22 : 38;
    ambient = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 3.2 + 1.8,
      vy: -(Math.random() * 0.16 + 0.05),
      vx: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.002 + 0.0008,
      shape: Math.random() < 0.45 ? "star" : Math.random() < 0.75 ? "heart" : "dot",
      alpha: Math.random() * 0.4 + 0.35,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    }));
  }

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initAmbient();
    if (reduced) drawFrame(0, 0);
  }

  function drawStar(x, y, s, a, rgb) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(${rgb}, ${a})`;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
    ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
    ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
    ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(x, y, s, a, rgb) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(${rgb}, ${a})`;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.45);
    ctx.bezierCurveTo(0, 0, -s, -s * 0.45, -s, -s * 0.9);
    ctx.bezierCurveTo(-s, -s * 1.5, -s * 0.3, -s * 1.5, 0, -s * 0.95);
    ctx.bezierCurveTo(s * 0.3, -s * 1.5, s, -s * 1.5, s, -s * 0.9);
    ctx.bezierCurveTo(s, -s * 0.45, 0, 0, 0, s * 0.45);
    ctx.fill();
    ctx.restore();
  }

  function drawFrame(ts, dt) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < ambient.length; i++) {
      const p = ambient[i];
      if (!reduced) {
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        if (p.y < -14) { p.y = h + 14; p.x = Math.random() * w; }
        if (p.x < -14) p.x = w + 14;
        if (p.x > w + 14) p.x = -14;
      }
      const twinkle = 0.6 + 0.4 * Math.sin(ts * p.speed * 4 + p.phase);
      const a = p.alpha * twinkle;
      if (p.shape === "star") {
        drawStar(p.x, p.y, p.r * 2.1, a, p.color);
      } else if (p.shape === "heart") {
        drawHeart(p.x, p.y, p.r * 1.4, a * 0.85, p.color);
      } else {
        ctx.fillStyle = `rgba(${p.color}, ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      b.vy += 0.00055 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.992;
      b.rot += b.vrot * dt;
      const k = b.life / b.max;
      if (b.kind === "star") {
        drawStar(b.x, b.y, b.r * 2.4, k * 0.95, b.color);
      } else if (b.kind === "heart") {
        drawHeart(b.x, b.y, b.r * 1.6, k * 0.95, b.color);
      } else {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = `rgba(${b.color}, ${k * 0.92})`;
        ctx.fillRect(-b.r * 1.4, -b.r * 0.7, b.r * 2.8, b.r * 1.4);
        ctx.restore();
      }
    }
  }

  function loop(ts) {
    if (document.hidden) {
      raf = 0;
      return;
    }
    const dt = Math.min(48, ts - (last || ts));
    last = ts;
    drawFrame(ts, dt);
    raf = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (reduced || raf || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  }

  function burst(x, y, count = 48) {
    if (reduced) return;
    const capped = Math.min(count, 85);
    const kinds = ["star", "heart", "ribbon"];
    for (let i = 0; i < capped; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.34 + 0.07;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.16,
        r: Math.random() * 2.4 + 1.6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.008,
        life: 1400 + Math.random() * 1300,
        max: 2700,
        kind: kinds[i % kinds.length],
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      });
    }
    if (!raf) startLoop();
  }

  // Create lightweight floating storybook blossoms & stars in CSS layer
  function populateDecor() {
    if (!decorLayer) return;
    const items = [
      { sym: "✦", x: "8%", y: "14%", s: "16px", d: "0s", dur: "7s" },
      { sym: "✿", x: "88%", y: "18%", s: "18px", d: "1.4s", dur: "8.2s" },
      { sym: "♡", x: "12%", y: "74%", s: "15px", d: "2.1s", dur: "7.5s" },
      { sym: "✦", x: "84%", y: "76%", s: "14px", d: "0.8s", dur: "6.8s" },
      { sym: "✿", x: "50%", y: "8%", s: "14px", d: "3s", dur: "9s" },
    ];
    decorLayer.innerHTML = items
      .map(
        (it) =>
          `<span class="float-orn" style="left:${it.x};top:${it.y};font-size:${it.s};animation-delay:${it.d};animation-duration:${it.dur}">${it.sym}</span>`
      )
      .join("");
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) startLoop();
  });

  window.addEventListener("resize", resize, { passive: true });
  populateDecor();
  resize();
  startLoop();

  return { burst };
})();
