// ============================================================================
//  STORYBOOK INTERACTIVE ENGINES
//  1. Photo Frame Loader + Placeholder
//  2. Photo Lightbox Viewer
//  3. Flappy Heart Collector Game (60Hz fixed timestep, pastel storybook theme)
//  4. Memory Match 3D Flip Card Game
//  5. Interactive 3D Wax-Sealed Envelope & Letter (Page 11)
//  6. Interactive Birthday Cake & Individual Candles (Page 12)
// ============================================================================
window.StoryInteractions = (() => {
  const data = window.StoryData;
  const { icons, motifs, motifNames, sealSvg } = window.StoryIcons;
  const audio = window.StoryAudio;
  const anim = window.StoryAnimations;

  const reducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const fileName = (url) => (url || "").split("/").pop();

  // --------------------------------------------------------------------------
  // 1. PHOTO HELPER (1:1 square with graceful placeholder)
  // --------------------------------------------------------------------------
  function photoHtml(src, alt = "", position = "50% 50%", priority = false) {
    const fname = fileName(src);
    return `
      <div class="square" data-state="loading">
        <img
          src="${src}"
          alt="${alt.replace(/"/g, "&quot;")}"
          draggable="false"
          decoding="async"
          loading="${priority ? "eager" : "lazy"}"
          style="object-position:${position}"
          onload="this.parentElement.dataset.state='ok'"
          onerror="this.parentElement.dataset.state='bad'"
        />
        <div class="ph" aria-hidden="true">
          ${icons.picture(30)}
          <span>${fname}</span>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 2. LIGHTBOX MODAL
  // --------------------------------------------------------------------------
  const Lightbox = (() => {
    const el = document.getElementById("lightbox");
    const closeBtn = document.getElementById("lb-close");
    const prevBtn = document.getElementById("lb-prev");
    const nextBtn = document.getElementById("lb-next");
    const photoWrap = document.getElementById("lb-photo-wrap");
    const captionEl = document.getElementById("lb-caption");

    closeBtn.innerHTML = icons.close(20);
    prevBtn.innerHTML = icons.chevronLeft(24);
    nextBtn.innerHTML = icons.chevronRight(24);

    let items = [];
    let index = 0;
    let lastFocus = null;

    function render() {
      const it = items[index];
      if (!it) return;
      photoWrap.innerHTML = photoHtml(it.src, it.caption, it.position, true);
      captionEl.textContent = it.caption || "";
    }

    function open(list, startIndex = 0) {
      items = list;
      index = startIndex;
      lastFocus = document.activeElement;
      document.body.dataset.lock = "1";
      render();
      el.hidden = false;
      closeBtn.focus();
    }

    function close() {
      el.hidden = true;
      delete document.body.dataset.lock;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function step(dir) {
      if (!items.length) return;
      audio.sfx("click");
      index = (index + dir + items.length) % items.length;
      render();
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", (e) => { e.stopPropagation(); step(-1); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); step(1); });
    el.addEventListener("click", (e) => { if (e.target === el) close(); });

    window.addEventListener("keydown", (e) => {
      if (el.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });

    return { open, close };
  })();

  // --------------------------------------------------------------------------
  // 3. FLAPPY HEART COLLECTOR GAME ENGINE (Preserved 1:1 mechanics, pastel style)
  // --------------------------------------------------------------------------
  function createFlappyGame({ canvas, container, hooks = {} }) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is unavailable");

    const TARGET_HEARTS = 3;
    const STEP_MS = 1000 / 60;
    const BEST_KEY = "flappyHighScore";
    const call = (name, ...args) => {
      try { if (hooks[name]) hooks[name](...args); } catch (e) { console.error(e); }
    };

    const readBest = () => {
      try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch { return 0; }
    };
    const writeBest = (v) => {
      try { localStorage.setItem(BEST_KEY, String(v)); } catch {}
    };

    let W = 0, H = 0, dpr = 1;
    let stars = [];
    let frames = 0;
    let score = 0;
    let heartsCollected = 0;
    let highScore = readBest();

    const gameSpeed = 3.5;
    const cfg = {
      bird: { radius: 12 },
      pipes: { w: 52, gap: 130 },
      heart: { w: 24, h: 24 },
      fg: { h: 108 },
    };
    const state = { current: 0, getReady: 0, game: 1, over: 2, won: 3 };

    const C = {
      skyTop: "#FCE4EC",
      skyMid: "#EDE4FA",
      skyBot: "#FFF5E9",
      cityFar: "#E8D7F1",
      cityNear: "#F5C6D8",
      cloud: "rgba(255, 252, 248, 0.85)",
      groundTop: "#EFAFC5",
      groundLine: "#87536C",
      ground: "#F7D4C5",
      groundStripe: "rgba(217, 130, 165, 0.25)",
      pipe: "#EFAFC5",
      pipeHighlight: "rgba(255, 252, 248, 0.45)",
      pipeStroke: "#87536C",
      heart: "#E84378",
      heartStroke: "#FFFCF8",
    };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, container.clientWidth);
      H = Math.max(1, container.clientHeight);
      cfg.fg.h = Math.min(108, Math.max(56, Math.round(H * 0.22)));
      fg.h = cfg.fg.h;
      cfg.pipes.gap = Math.min(130, Math.max(94, Math.round((H - cfg.fg.h) * 0.34)));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 28 }, () => ({
        x: Math.random() * W,
        y: Math.random() * Math.max(10, H - cfg.fg.h - 40),
        r: Math.random() * 2 + 1.2,
        p: Math.random() * 6.28,
      }));
    }

    const bird = {
      x: 50,
      y: 150,
      width: 34,
      height: 24,
      speed: 0,
      gravity: 0.25,
      jump: -4.6,
      rotation: 0,

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (state.current === state.getReady) {
          this.rotation = 0;
        } else if (state.current === state.game || state.current === state.over) {
          const rot = this.speed * 0.1;
          this.rotation = Math.min(Math.PI / 2, Math.max(-Math.PI / 4, rot));
          if (state.current === state.over && this.y >= H - cfg.fg.h - 12) {
            this.rotation = -Math.PI / 2;
          }
        }
        ctx.rotate(this.rotation);

        // Cute pastel golden-cream storybook bird
        ctx.fillStyle = "#FFE08A";
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#87536C";
        ctx.stroke();

        // Eye
        ctx.fillStyle = "#FFFCF8";
        ctx.beginPath();
        ctx.arc(8, -5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#5E3449";
        ctx.beginPath();
        ctx.arc(10, -5, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Rosy blush cheek
        ctx.fillStyle = "rgba(232, 67, 120, 0.45)";
        ctx.beginPath();
        ctx.ellipse(6, 3, 4, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wing
        ctx.fillStyle = "#EFAFC5";
        ctx.beginPath();
        ctx.ellipse(-6, 2, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Beak
        ctx.fillStyle = "#FF9E7D";
        ctx.beginPath();
        ctx.moveTo(11, 1);
        ctx.lineTo(23, 5);
        ctx.lineTo(11, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      },

      update() {
        if (state.current === state.getReady) {
          this.y = 150 - 5 * Math.cos(frames / 25);
          this.speed = 0;
          this.rotation = 0;
        } else if (state.current === state.game || state.current === state.over) {
          this.speed += this.gravity;
          this.y += this.speed;
          if (this.y + 12 >= H - cfg.fg.h) {
            this.y = H - cfg.fg.h - 12;
            if (state.current === state.game) crash();
          }
        }
      },

      flap() {
        this.speed = this.jump;
      },

      reset() {
        this.y = 150;
        this.speed = 0;
        this.rotation = 0;
        this.x = 50;
      },
    };

    const bg = {
      draw() {
        const fgH = cfg.fg.h;
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, C.skyTop);
        g.addColorStop(0.55, C.skyMid);
        g.addColorStop(1, C.skyBot);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Sparkle stars
        for (const s of stars) {
          const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(frames * 0.04 + s.p));
          ctx.fillStyle = `rgba(217, 130, 165, ${a})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Storybook castle / town silhouettes
        ctx.fillStyle = C.cityFar;
        const cityW = 60;
        const numBuilds = Math.ceil(W / cityW) + 2;
        for (let i = 0; i < numBuilds; i++) {
          const hBuild = 76 + Math.sin(i * 32) * 18;
          const xPos = i * cityW - ((frames * 0.2) % cityW);
          ctx.fillRect(xPos, H - fgH - hBuild + 18, cityW + 1, hBuild);
        }
        ctx.fillStyle = C.cityNear;
        for (let i = 0; i < numBuilds; i++) {
          const hBuild = 54 + Math.cos(i * 12) * 24;
          const xPos = i * (cityW / 1.5) - ((frames * 0.5) % (cityW / 1.5));
          ctx.fillRect(xPos, H - fgH - hBuild, cityW / 1.5 + 1, hBuild);
        }

        // Fluffy clouds
        ctx.fillStyle = C.cloud;
        const cloudSize = 56;
        const numClouds = Math.ceil(W / 280) + 1;
        for (let i = 0; i < numClouds + 2; i++) {
          let x = ((i * 280) - frames * 0.45) % (W + 380);
          if (x < -100) x += W + 380;
          const y = H - fgH - 96 - (i % 2) * 46;
          ctx.beginPath();
          ctx.arc(x, y, cloudSize / 2, 0, Math.PI * 2);
          ctx.arc(x + 24, y - 9, cloudSize / 1.5, 0, Math.PI * 2);
          ctx.arc(x + 48, y, cloudSize / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    };

    const fg = {
      h: cfg.fg.h,
      draw() {
        ctx.fillStyle = C.ground;
        ctx.fillRect(0, H - this.h, W, this.h);
        ctx.fillStyle = C.groundTop;
        ctx.fillRect(0, H - this.h, W, 14);
        ctx.strokeStyle = C.groundLine;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, H - this.h + 14);
        ctx.lineTo(W, H - this.h + 14);
        ctx.stroke();

        ctx.fillStyle = C.groundStripe;
        const pW = 20;
        const offset =
          state.current === state.over || state.current === state.won ? 0 : (frames * gameSpeed) % pW;
        for (let i = -1; i < W / pW + 1; i++) {
          const scrollX = i * pW - offset;
          ctx.beginPath();
          ctx.moveTo(scrollX, H - this.h + 16);
          ctx.lineTo(scrollX + 10, H - 10);
          ctx.lineTo(scrollX - 2, H - 10);
          ctx.lineTo(scrollX - 12, H - this.h + 16);
          ctx.fill();
        }
      },
    };

    const hearts = {
      items: [],
      draw() {
        for (const h of this.items) {
          if (h.collected) continue;
          ctx.save();
          ctx.translate(h.x, h.y);
          const scale = 1 + Math.sin(frames * 0.1) * 0.12;
          ctx.scale(scale, scale);
          ctx.fillStyle = C.heart;
          ctx.strokeStyle = C.heartStroke;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.bezierCurveTo(0, 0, -11, -5, -11, -11);
          ctx.bezierCurveTo(-11, -19, -3, -19, 0, -13);
          ctx.bezierCurveTo(3, -19, 11, -19, 11, -11);
          ctx.bezierCurveTo(11, -5, 0, 0, 0, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      },
      update() {
        for (let i = 0; i < this.items.length; i++) {
          const h = this.items[i];
          h.x -= gameSpeed;
          if (h.collected) continue;
          const dx = h.x - bird.x;
          const dy = h.y - bird.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < bird.width / 2 + 15) {
            h.collected = true;
            collectHeart();
          }
          if (h.x < -50) {
            this.items.shift();
            i--;
          }
        }
      },
      reset() {
        this.items = [];
      },
    };

    const pipes = {
      position: [],
      draw() {
        for (const p of this.position) {
          const topY = p.y;
          const bottomY = p.y + cfg.pipes.gap;
          ctx.fillStyle = C.pipe;
          ctx.strokeStyle = C.pipeStroke;
          ctx.lineWidth = 2;

          // Top pipe
          ctx.fillRect(p.x, 0, cfg.pipes.w, topY);
          ctx.strokeRect(p.x, 0, cfg.pipes.w, topY);
          ctx.fillRect(p.x - 3, topY - 24, cfg.pipes.w + 6, 24);
          ctx.strokeRect(p.x - 3, topY - 24, cfg.pipes.w + 6, 24);

          // Bottom pipe
          const bPipeH = H - bottomY - cfg.fg.h;
          ctx.fillRect(p.x, bottomY, cfg.pipes.w, bPipeH);
          ctx.strokeRect(p.x, bottomY, cfg.pipes.w, bPipeH);
          ctx.fillRect(p.x - 3, bottomY, cfg.pipes.w + 6, 24);
          ctx.strokeRect(p.x - 3, bottomY, cfg.pipes.w + 6, 24);

          // Pastel highlight stripe
          ctx.fillStyle = C.pipeHighlight;
          ctx.fillRect(p.x + 6, 0, 6, Math.max(0, topY - 24));
          ctx.fillRect(p.x + 6, bottomY + 24, 6, Math.max(0, bPipeH - 24));
        }
      },
      update() {
        if (frames % 120 === 0) {
          const minGapY = 36;
          const maxGapY = Math.max(minGapY + 4, H - cfg.fg.h - cfg.pipes.gap - 36);
          const gapPos = Math.floor(Math.random() * (maxGapY - minGapY + 1)) + minGapY;
          this.position.push({ x: W, y: gapPos, passed: false });
          const uncollected = hearts.items.filter((item) => !item.collected && item.x > bird.x).length;
          if (heartsCollected + uncollected < TARGET_HEARTS && (Math.random() < 0.65 || uncollected === 0)) {
            hearts.items.push({
              x: W + cfg.pipes.w / 2,
              y: gapPos + cfg.pipes.gap / 2,
              collected: false,
            });
          }
        }
        for (let i = 0; i < this.position.length; i++) {
          const p = this.position[i];
          p.x -= gameSpeed;

          const birdLeft = bird.x - 12;
          const birdRight = bird.x + 12;
          const birdTop = bird.y - 10;
          const birdBottom = bird.y + 10;
          const pipeLeft = p.x;
          const pipeRight = p.x + cfg.pipes.w;
          const topPipeBottom = p.y;
          const bottomPipeTop = p.y + cfg.pipes.gap;

          if (birdRight > pipeLeft && birdLeft < pipeRight) {
            if (birdTop < topPipeBottom || birdBottom > bottomPipeTop) crash();
          }
          if (p.x + cfg.pipes.w < birdLeft && !p.passed) {
            score += 1;
            p.passed = true;
            call("onScore", score);
            call("sfx", "score");
          }
          if (p.x + cfg.pipes.w <= 0) {
            this.position.shift();
            i--;
          }
        }
      },
      reset() {
        this.position = [];
      },
    };

    function start() {
      state.current = state.game;
      score = 0;
      heartsCollected = 0;
      bird.reset();
      pipes.reset();
      hearts.reset();
      frames = 0;
      call("onScore", 0);
      call("onHearts", 0, TARGET_HEARTS);
      call("onState", "playing", { score, best: highScore });
    }

    function crash() {
      if (state.current !== state.game) return;
      call("sfx", "hit");
      finish(false);
    }

    function collectHeart() {
      if (state.current !== state.game) return;
      heartsCollected++;
      call("onHearts", heartsCollected, TARGET_HEARTS);
      if (heartsCollected >= TARGET_HEARTS) {
        finish(true);
      } else {
        call("sfx", "heart");
      }
    }

    function finish(isWin) {
      state.current = isWin ? state.won : state.over;
      highScore = Math.max(score, highScore);
      writeBest(highScore);
      if (isWin) {
        call("sfx", "heart");
        call("sfx", "win", { delay: 0.18 });
        const rect = container.getBoundingClientRect();
        anim.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.45, 55);
      } else {
        call("sfx", "gameover", { delay: 0.28 });
      }
      call("onState", isWin ? "won" : "over", { score, best: highScore });
    }

    function flap() {
      if (state.current === state.game) {
        bird.flap();
        call("sfx", "flap");
      }
    }

    function step() {
      if (state.current === state.game) {
        bird.update();
        pipes.update();
        hearts.update();
      } else if (state.current === state.getReady) {
        bird.update();
      }
      if (state.current !== state.over && state.current !== state.won) {
        frames++;
      } else if (state.current === state.over && bird.y + 12 < H - cfg.fg.h) {
        bird.update();
      }
    }

    function draw() {
      bg.draw();
      pipes.draw();
      hearts.draw();
      fg.draw();
      bird.draw();
    }

    let raf = 0, last = 0, acc = 0, destroyed = false;
    function loop(ts) {
      if (destroyed) return;
      if (document.hidden) {
        last = 0;
        raf = requestAnimationFrame(loop);
        return;
      }
      if (!last) last = ts;
      let dt = ts - last;
      last = ts;
      if (dt > 100) dt = 100;
      acc += dt;
      let n = 0;
      while (acc >= STEP_MS && n < 5) {
        step();
        acc -= STEP_MS;
        n++;
      }
      if (n === 5) acc = 0;
      draw();
      raf = requestAnimationFrame(loop);
    }

    const onKey = (e) => {
      if (document.body.dataset.lock) return;
      if ((e.code === "Space" || e.code === "ArrowUp") && state.current === state.game) {
        e.preventDefault();
        flap();
      }
    };
    const onPointer = (e) => {
      if (e.target.closest && e.target.closest("button")) return;
      flap();
    };

    window.addEventListener("keydown", onKey);
    container.addEventListener("pointerdown", onPointer);

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(container);
    window.addEventListener("resize", resize);
    resize();
    raf = requestAnimationFrame(loop);
    call("onState", "ready", { score: 0, best: highScore });

    return {
      start,
      destroy() {
        destroyed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", resize);
        container.removeEventListener("pointerdown", onPointer);
        if (ro) ro.disconnect();
      },
    };
  }

  // --------------------------------------------------------------------------
  // 4. MEMORY MATCH GAME CONTROLLER (Page 8)
  // --------------------------------------------------------------------------
  function initMemoryMatch(root, onContinue) {
    const gridEl = root.querySelector("#match-grid");
    const movesEl = root.querySelector("#match-moves");
    const pairsEl = root.querySelector("#match-pairs");
    const doneEl = root.querySelector("#match-done");
    const doneStatsEl = root.querySelector("#match-done-stats");
    const contBtn = root.querySelector("#match-continue");
    const againBtn = root.querySelector("#match-again");

    let deck = [];
    let open = [];
    let matched = new Set();
    let moves = 0;
    let lock = false;
    let timers = [];

    function makeDeck() {
      const d = [...Array(motifs.length).keys(), ...Array(motifs.length).keys()];
      for (let i = d.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]];
      }
      return d;
    }

    function render() {
      movesEl.textContent = String(moves);
      pairsEl.textContent = `${matched.size / 2} / ${motifs.length}`;
      gridEl.innerHTML = deck
        .map((m, i) => {
          const isFace = open.includes(i) || matched.has(i);
          const isOk = matched.has(i);
          return `
            <button
              type="button"
              class="card ${isFace ? "is-up" : ""} ${isOk ? "ok" : ""}"
              data-idx="${i}"
              aria-pressed="${isFace}"
              aria-label="Card ${i + 1}, ${isFace ? motifNames[m] : "face down"}"
              style="--i:${i}"
            >
              <span class="card-in">
                <span class="card-back">${icons.star(18)}</span>
                <span class="card-front">
                  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    ${motifs[m]}
                  </svg>
                </span>
              </span>
            </button>
          `;
        })
        .join("");

      const finished = matched.size === deck.length;
      doneEl.hidden = !finished;
      if (finished) {
        doneStatsEl.textContent = `Completed in ${moves} moves`;
      }
    }

    function resetGame() {
      timers.forEach(clearTimeout);
      timers = [];
      lock = false;
      deck = makeDeck();
      open = [];
      matched = new Set();
      moves = 0;
      render();
    }

    gridEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".card");
      if (!btn || lock) return;
      const i = Number(btn.dataset.idx);
      if (open.includes(i) || matched.has(i) || matched.size === deck.length) return;

      audio.unlock();
      audio.sfx("flip");
      open.push(i);
      render();

      if (open.length === 2) {
        moves++;
        lock = true;
        const [x, y] = open;
        if (deck[x] === deck[y]) {
          timers.push(
            setTimeout(() => {
              matched.add(x);
              matched.add(y);
              open = [];
              lock = false;
              audio.sfx("match");
              render();
              if (matched.size === deck.length) {
                const rect = root.getBoundingClientRect();
                anim.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.45, 55);
                timers.push(setTimeout(() => audio.sfx("win"), 300));
              }
            }, 480)
          );
        } else {
          timers.push(
            setTimeout(() => {
              open = [];
              lock = false;
              render();
            }, 850)
          );
        }
      }
    });

    contBtn.addEventListener("click", () => {
      audio.sfx("click");
      if (typeof onContinue === "function") onContinue();
    });
    againBtn.addEventListener("click", () => {
      audio.sfx("click");
      resetGame();
    });

    resetGame();
    return () => timers.forEach(clearTimeout);
  }

  // --------------------------------------------------------------------------
  // 5. INTERACTIVE 3D WAX-SEALED ENVELOPE & LETTER (Page 11)
  // --------------------------------------------------------------------------
  let letterAlreadyOpened = false;

  function initLetter(root) {
    const stageEl = root.querySelector("#letter-stage");
    const paras = data.letter
      .trim()
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const T_PRESS = 260, T_FLAP = 1000, T_RISE = 1350, T_UNFOLD = 1750;
    let phase = letterAlreadyOpened || reducedMotion() ? "done" : "closed";
    let flapBehind = false;
    let timers = [];
    let typeRaf = 0;

    function measure() {
      const sw = Math.max(240, stageEl.clientWidth);
      const sh = Math.max(210, stageEl.clientHeight);
      const envW = Math.min(sw * 0.84, sh * 0.72, 420);
      const envH = envW * 0.64;
      const sheetW = Math.min(sw * 0.95, 640);
      const sheetH = Math.max(200, Math.min(sh - 8, 720));
      const P = sheetH / 3;
      const s = Math.min((envW * 0.88) / sheetW, (envH * 0.78) / P);
      const stackH = P * s;
      const span = stackH + 16 + envH;
      const yp = (sh - span) / 2 + stackH / 2;
      const ye = yp + envH / 2 + stackH / 2 + 16;
      return {
        envW, envH, sheetW, sheetH, P, s, ye,
        rise: yp - ye,
        toCenter: sh / 2 - ye,
        drop: envH * 0.7 + 30,
        sheetTop: Math.max(4, (sh - sheetH) / 2),
      };
    }

    function applyMetrics() {
      const scene = stageEl.querySelector(".scene");
      if (!scene) return;
      const d = measure();
      scene.style.setProperty("--ew", `${d.envW}px`);
      scene.style.setProperty("--eh", `${d.envH}px`);
      scene.style.setProperty("--ey", `${d.ye}px`);
      scene.style.setProperty("--sw", `${d.sheetW}px`);
      scene.style.setProperty("--sh", `${d.sheetH}px`);
      scene.style.setProperty("--pp", `${d.P}px`);
      scene.style.setProperty("--s", String(d.s));
      scene.style.setProperty("--rise", `${d.rise}px`);
      scene.style.setProperty("--center", `${d.toCenter}px`);
      scene.style.setProperty("--drop", `${d.drop}px`);
      scene.style.setProperty("--sheet-top", `${d.sheetTop}px`);
      scene.querySelectorAll(".pn").forEach((pn) => {
        pn.style.height = `${d.P}px`;
      });
    }

    function renderScene() {
      const d = measure();
      const reading = phase === "write" || phase === "done";
      const wordsHtml = paras
        .map(
          (para) =>
            `<p>${para
              .split(/\s+/)
              .filter(Boolean)
              .map((w) => `<span class="w ${phase === "done" ? "on" : ""}">${w} </span>`)
              .join("")}</p>`
        )
        .join("");

      stageEl.innerHTML = `
        <div class="letter-glow" aria-hidden="true"></div>
        <div class="scene" data-phase="${phase}" data-flap="${flapBehind ? "behind" : "front"}"
          style="--ew:${d.envW}px;--eh:${d.envH}px;--ey:${d.ye}px;--sw:${d.sheetW}px;--sh:${d.sheetH}px;--pp:${d.P}px;--s:${d.s};--rise:${d.rise}px;--center:${d.toCenter}px;--drop:${d.drop}px;--sheet-top:${d.sheetTop}px">

          <div class="envelope" id="env-box">
            <div class="env-back part"></div>

            <div class="paper-wrap">
              <div class="paper">
                <div class="pn pn1 paper-tex" style="height:${d.P}px"></div>
                <div class="pn pn2 paper-tex" style="height:${d.P}px"></div>
                <div class="pn pn3 paper-tex" style="height:${d.P}px"></div>
              </div>
            </div>

            <svg class="env-front part" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="pfL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F7D4C5"/><stop offset="1" stop-color="#FCE7DE"/></linearGradient>
                <linearGradient id="pfR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#F7D4C5"/><stop offset="1" stop-color="#FDF0EA"/></linearGradient>
                <linearGradient id="pfB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF5E9"/><stop offset="1" stop-color="#F9DFD4"/></linearGradient>
              </defs>
              <polygon points="0,0 50,36 0,64" fill="url(#pfL)"/>
              <polygon points="100,0 50,36 100,64" fill="url(#pfR)"/>
              <polygon points="0,64 50,36 100,64" fill="url(#pfB)"/>
              <path d="M0 0L50 36L0 64M100 0L50 36L100 64M0 64L50 36L100 64" fill="none" stroke="rgba(135,83,108,.25)" stroke-width=".35"/>
              <rect x="1.5" y="1.5" width="97" height="61" fill="none" stroke="#D982A5" stroke-width=".3" opacity=".6"/>
            </svg>

            <div class="flap part">
              <div class="flap-rot">
                <div class="flap-face out">
                  <svg viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="pfO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF5E9"/><stop offset="1" stop-color="#F5D3C4"/></linearGradient>
                    </defs>
                    <polygon points="0,0 100,0 50,36" fill="url(#pfO)" stroke="rgba(135,83,108,.28)" stroke-width=".35"/>
                  </svg>
                </div>
                <div class="flap-face in">
                  <svg viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
                    <polygon points="0,36 100,36 50,0" fill="#EFAFC5" stroke="rgba(135,83,108,.35)" stroke-width=".35"/>
                  </svg>
                </div>
              </div>
            </div>

            <button type="button" class="seal" id="seal-btn" aria-label="Open birthday letter" ${phase !== "closed" ? "disabled" : ""}>
              <span class="half l">${sealSvg()}</span>
              <span class="half r">${sealSvg()}</span>
            </button>
          </div>

          ${phase === "closed" ? `<p class="letter-hint">${data.labels.letterOpen}</p>` : ""}

          <div class="sheet paper-tex ${reading ? "show" : ""}" role="region" aria-label="Birthday Letter" aria-hidden="${!reading}">
            <div class="sheet-scroll" id="sheet-scroll" tabindex="${reading ? "0" : "-1"}">
              <div class="sheet-head-ornament" aria-hidden="true">✿ To ${data.recipientName} • ${data.birthdayDate} ✿</div>
              <div class="sheet-text" id="sheet-text">${wordsHtml}</div>
              <p class="sheet-sig ${phase === "done" ? "on" : ""}" id="sheet-sig">${data.letterSignature}</p>
            </div>
            <div class="sheet-bar">
              ${phase === "write" ? `<button type="button" class="btn mini" id="letter-show-all">${data.labels.letterShowAll}</button>` : ""}
              ${phase === "done" ? `<button type="button" class="btn mini ghost" id="letter-replay">${data.labels.letterReplay}</button>` : ""}
            </div>
          </div>
        </div>
      `;

      bindEvents();
      if (phase === "write") startTyping();
    }

    function setPhase(nextPhase) {
      phase = nextPhase;
      const scene = stageEl.querySelector(".scene");
      if (!scene) return;
      scene.dataset.phase = phase;
      const reading = phase === "write" || phase === "done";
      const sheet = scene.querySelector(".sheet");
      const sig = scene.querySelector("#sheet-sig");
      const bar = scene.querySelector(".sheet-bar");
      const hint = scene.querySelector(".letter-hint");
      if (hint) hint.style.display = phase === "closed" ? "" : "none";
      if (sheet) {
        sheet.classList.toggle("show", reading);
        sheet.setAttribute("aria-hidden", String(!reading));
      }
      if (sig) sig.classList.toggle("on", phase === "done");
      if (bar) {
        bar.innerHTML =
          phase === "write"
            ? `<button type="button" class="btn mini" id="letter-show-all">${data.labels.letterShowAll}</button>`
            : phase === "done"
            ? `<button type="button" class="btn mini ghost" id="letter-replay">${data.labels.letterReplay}</button>`
            : "";
        bindBarButtons();
      }
      if (phase === "write") startTyping();
      if (phase === "done") {
        cancelAnimationFrame(typeRaf);
        stageEl.querySelectorAll(".sheet-text .w").forEach((s) => s.classList.add("on"));
      }
    }

    function startTyping() {
      cancelAnimationFrame(typeRaf);
      const spans = stageEl.querySelectorAll(".sheet-text .w");
      const scroller = stageEl.querySelector("#sheet-scroll");
      const n = spans.length;
      if (!n || !scroller) return;

      const dur = Math.min(24000, Math.max(4500, n * 65));
      let start = null, shown = 0, manual = false;
      const stopAuto = () => { manual = true; };
      scroller.addEventListener("wheel", stopAuto, { passive: true });
      scroller.addEventListener("touchmove", stopAuto, { passive: true });

      const tick = (ts) => {
        if (phase !== "write") return;
        if (start === null) start = ts;
        const k = Math.min(1, (ts - start) / dur);
        const target = Math.floor(k * n);
        while (shown < target) {
          spans[shown].classList.add("on");
          shown++;
        }
        if (!manual && shown > 0) {
          const r = spans[shown - 1].getBoundingClientRect();
          const sr = scroller.getBoundingClientRect();
          if (r.bottom > sr.bottom - 65) {
            scroller.scrollTop += r.bottom - (sr.bottom - 65);
          }
        }
        if (k < 1) {
          typeRaf = requestAnimationFrame(tick);
        } else {
          spans.forEach((s) => s.classList.add("on"));
          setPhase("done");
        }
      };
      typeRaf = requestAnimationFrame(tick);
    }

    function openEnvelope() {
      if (phase !== "closed") return;
      audio.unlock();
      audio.sfx("seal");
      setPhase("press");

      timers.push(
        setTimeout(() => {
          setPhase("flap");
          audio.sfx("paper");
          timers.push(
            setTimeout(() => {
              flapBehind = true;
              const scene = stageEl.querySelector(".scene");
              if (scene) scene.dataset.flap = "behind";
            }, 480)
          );
        }, T_PRESS)
      );

      timers.push(setTimeout(() => setPhase("rise"), T_PRESS + T_FLAP));
      timers.push(
        setTimeout(() => {
          setPhase("unfold");
          audio.sfx("paper");
        }, T_PRESS + T_FLAP + T_RISE)
      );
      timers.push(
        setTimeout(() => {
          letterAlreadyOpened = true;
          setPhase("write");
        }, T_PRESS + T_FLAP + T_RISE + T_UNFOLD)
      );
    }

    function replayEnvelope() {
      timers.forEach(clearTimeout);
      timers = [];
      cancelAnimationFrame(typeRaf);
      flapBehind = false;
      phase = "closed";
      renderScene();
    }

    function bindBarButtons() {
      const showAllBtn = stageEl.querySelector("#letter-show-all");
      const replayBtn = stageEl.querySelector("#letter-replay");
      if (showAllBtn) {
        showAllBtn.addEventListener("click", () => {
          audio.sfx("click");
          setPhase("done");
        });
      }
      if (replayBtn) {
        replayBtn.addEventListener("click", () => {
          audio.sfx("click");
          replayEnvelope();
        });
      }
    }

    function bindEvents() {
      const envBox = stageEl.querySelector("#env-box");
      const sealBtn = stageEl.querySelector("#seal-btn");
      if (envBox) envBox.addEventListener("click", openEnvelope);
      if (sealBtn) {
        sealBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openEnvelope();
        });
      }
      bindBarButtons();
    }

    renderScene();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      applyMetrics();
    }) : null;
    if (ro) ro.observe(stageEl);

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(typeRaf);
      if (ro) ro.disconnect();
    };
  }

  // --------------------------------------------------------------------------
  // 6. INTERACTIVE BIRTHDAY CAKE & TWO CANDLES (Page 12 — Grand Finale)
  // --------------------------------------------------------------------------
  function initBirthdayCake(root, onReplay) {
    const candleBtns = root.querySelectorAll(".candle-btn");
    const promptEl = root.querySelector("#candle-prompt");
    const wishBoxEl = root.querySelector("#final-wish-reveal");
    const relightBtn = root.querySelector("#relight-candles-btn");
    const replayBtn = root.querySelector("#replay-story-btn");

    const litState = [true, true];
    let celebrated = false;
    let burstTimer = 0;

    function updateUI() {
      const litCount = litState.filter(Boolean).length;

      candleBtns.forEach((btn, idx) => {
        const isLit = litState[idx];
        btn.classList.toggle("is-lit", isLit);
        btn.classList.toggle("is-out", !isLit);
        btn.setAttribute("aria-pressed", String(!isLit));
        btn.setAttribute(
          "aria-label",
          isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} is blown out`
        );
      });

      if (litCount === 2) {
        promptEl.textContent = data.labels.candlePromptBoth;
        promptEl.classList.remove("is-done");
      } else if (litCount === 1) {
        promptEl.textContent = data.labels.candlePromptOne;
        promptEl.classList.remove("is-done");
      } else {
        promptEl.textContent = data.labels.candlePromptDone;
        promptEl.classList.add("is-done");
      }

      if (litCount === 0 && !celebrated) {
        celebrated = true;
        wishBoxEl.classList.add("is-celebrating");
        relightBtn.hidden = false;
        audio.sfx("celebrate", { delay: 0.12 });

        const rect = root.getBoundingClientRect();
        anim.burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.38, 70);
        clearTimeout(burstTimer);
        burstTimer = setTimeout(() => {
          anim.burst(rect.left + rect.width * 0.28, rect.top + rect.height * 0.32, 45);
          anim.burst(rect.left + rect.width * 0.72, rect.top + rect.height * 0.32, 45);
        }, 420);
      }
    }

    candleBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        if (!litState[idx]) return;
        audio.unlock();
        audio.sfx("blow");
        litState[idx] = false;

        // Retrigger smoke animation cleanly
        const smokeGroup = btn.querySelector(".candle-smoke");
        if (smokeGroup) {
          smokeGroup.classList.remove("is-smoking");
          void smokeGroup.offsetWidth;
          smokeGroup.classList.add("is-smoking");
        }

        updateUI();
      });
    });

    relightBtn.addEventListener("click", () => {
      audio.unlock();
      audio.sfx("click");
      litState[0] = true;
      litState[1] = true;
      celebrated = false;
      wishBoxEl.classList.remove("is-celebrating");
      relightBtn.hidden = true;
      candleBtns.forEach((btn) => {
        const smokeGroup = btn.querySelector(".candle-smoke");
        if (smokeGroup) smokeGroup.classList.remove("is-smoking");
      });
      updateUI();
    });

    replayBtn.addEventListener("click", () => {
      audio.unlock();
      audio.sfx("click");
      if (typeof onReplay === "function") onReplay();
    });

    updateUI();
    return () => clearTimeout(burstTimer);
  }

  return {
    photoHtml,
    Lightbox,
    createFlappyGame,
    initMemoryMatch,
    initLetter,
    initBirthdayCake,
  };
})();
