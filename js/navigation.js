// ============================================================================
//  12-PAGE STORYBOOK RENDERER & NAVIGATION ENGINE
//  - Renders each of the 12 chapters with unique editorial layouts
//  - Smooth GPU-friendly transitions (opacity + transform, zero blur lag)
//  - Bottom chapter progress dots, Previous/Next buttons, keyboard & swipe
// ============================================================================
window.StoryNavigation = (() => {
  const data = window.StoryData;
  const { icons } = window.StoryIcons;
  const audio = window.StoryAudio;
  const anim = window.StoryAnimations;
  const { photoHtml, Lightbox, createFlappyGame, initMemoryMatch, initLetter, initBirthdayCake } =
    window.StoryInteractions;

  const appEl = document.getElementById("app");
  const stageEl = document.getElementById("stage");
  const prevBtn = document.getElementById("nav-prev");
  const nextBtn = document.getElementById("nav-next");
  const countEl = document.getElementById("nav-count");
  const nameEl = document.getElementById("nav-name");
  const dotsEl = document.getElementById("nav-dots");

  const TOTAL_PAGES = 12;
  const OUT_MS = 340;
  const GAME_PAGE = 4; // index halaman Mini Game (halaman 05)
  let gameCleared = false; // tombol lanjut baru muncul setelah game dimenangkan
  let currentPage = 0;
  let busy = false;
  let cleanupCurrent = null;

  const fmtTime = (t) => {
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  function pageHeadHtml(p, delay = 0.06) {
    return `
      <header class="head">
        ${p.eyebrow ? `<span class="eyebrow rv" style="--d:${delay}s">${p.eyebrow}</span>` : ""}
        <h2 class="title rv" style="--d:${delay + 0.08}s">${p.title}</h2>
        <div class="orn-wrap rv" style="--d:${delay + 0.14}s">${icons.ornament(140)}</div>
        ${p.subtitle ? `<p class="sub rv" style="--d:${delay + 0.2}s">${p.subtitle}</p>` : ""}
      </header>
    `;
  }

  // ==========================================================================
  //  12 DISTINCT STORYBOOK CHAPTER RENDERERS
  // ==========================================================================
  const PAGE_RENDERERS = [
    // ------------------------------------------------------------------------
    // PAGE 01 — THE INVITATION (Storybook Cover Spread)
    // ------------------------------------------------------------------------
    (root) => {
      root.innerHTML = `
        <section class="page pg-invite" aria-labelledby="inv-title">
          <div class="storybook-cover rv" style="--d:.08s">
            <div class="cover-corner tl" aria-hidden="true">${icons.flower(28)}</div>
            <div class="cover-corner tr" aria-hidden="true">${icons.flower(28)}</div>
            <div class="cover-corner bl" aria-hidden="true">${icons.flower(28)}</div>
            <div class="cover-corner br" aria-hidden="true">${icons.flower(28)}</div>

            <div class="cover-crest rv" style="--d:.16s">
              ${icons.crown(46)}
              <span class="crest-pill">CHAPTER ${data.age} • ${data.birthdayDate.toUpperCase()}</span>
            </div>

            <span class="eyebrow rv" style="--d:.24s">${data.invitationEyebrow}</span>
            <h1 id="inv-title" class="invite-title rv" style="--d:.32s">
              A Story Written for<br/>
              <span class="invite-name">${data.recipientName}</span>
            </h1>

            <div class="orn-wrap rv" style="--d:.4s">${icons.ornament(180)}</div>

            <p class="invite-sub rv" style="--d:.48s">${data.invitationSubtitle}</p>

            <button type="button" class="cta rv" style="--d:.56s" id="enter-story-btn">
              <span class="cta-glint" aria-hidden="true">${icons.star(14)}</span>
              <span>${data.invitationCta}</span>
              <span class="cta-glint" aria-hidden="true">${icons.star(14)}</span>
            </button>

            <p class="hint rv" style="--d:.64s">${data.invitationHint}</p>
          </div>
        </section>
      `;

      root.querySelector("#enter-story-btn").addEventListener("click", () => {
        audio.unlock();
        audio.sfx("intro");
        go(1);
      });
    },

    // ------------------------------------------------------------------------
    // PAGE 02 — BIRTHDAY REVEAL (Dramatic 20th Celebration)
    // ------------------------------------------------------------------------
    (root) => {
      root.innerHTML = `
        <section class="page pg-reveal" aria-labelledby="bd-title">
          <div class="reveal-card">
            <svg class="rays" viewBox="-200 -200 400 400" aria-hidden="true">
              ${Array.from({ length: 24 }, (_, i) =>
                `<line x1="0" y1="-72" x2="0" y2="${i % 2 ? -155 : -190}" transform="rotate(${i * 15})"/>`
              ).join("")}
              <circle r="64"/><circle r="48" opacity=".45"/>
            </svg>

            <div class="reveal-body">
              <span class="eyebrow rv" style="--d:.1s">IT'S YOUR SPECIAL DAY</span>
              <h1 id="bd-title" class="bd-title rv" style="--d:.18s">${data.birthdayTitle}</h1>

              <div class="bd-hero-row rv" style="--d:.28s">
                <div class="bd-age-medallion" aria-label="Age ${data.age}">
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="46" stroke-dasharray="4 4"/>
                    <circle cx="50" cy="50" r="39"/>
                  </svg>
                  <span class="age-num">${data.age}</span>
                  <span class="age-label">YEARS</span>
                </div>

                <div class="bd-name-group">
                  <p class="bd-name">${data.recipientName}</p>
                  <span class="bd-date-pill">${icons.star(12)} ${data.birthdayDate} ${icons.star(12)}</span>
                </div>
              </div>

              <div class="orn-wrap rv" style="--d:.36s">${icons.ornament(170)}</div>
              <p class="sub rv" style="--d:.44s">${data.birthdaySubtitle}</p>

              <button type="button" class="btn rv" style="--d:.52s" id="reveal-next-btn">
                <span>TURN THE PAGE</span>
                ${icons.chevronRight(16)}
              </button>
            </div>
          </div>
        </section>
      `;

      const t1 = setTimeout(() => anim.burst(window.innerWidth * 0.5, window.innerHeight * 0.35, 70), 380);
      const t2 = setTimeout(() => anim.burst(window.innerWidth * 0.25, window.innerHeight * 0.3, 40), 900);
      const t3 = setTimeout(() => anim.burst(window.innerWidth * 0.75, window.innerHeight * 0.3, 40), 1150);

      root.querySelector("#reveal-next-btn").addEventListener("click", () => {
        audio.sfx("click");
        go(2);
      });

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    },

    // ------------------------------------------------------------------------
    // PAGE 03 — POLAROID GALLERY (Artistic Scattered Keepsake Table)
    // ------------------------------------------------------------------------
    (root) => {
      const tilts = [-5, 3.5, -2.5];
      const sizes = ["pl-lg", "pl-md", "pl-lg"];
      const items = [0, 1, 2].map((i) => ({
        src: data.assets.photos[i],
        caption: data.photoCaptions[i],
        position: data.photoPositions[i],
      }));

      root.innerHTML = `
        <section class="page pg-polaroid">
          ${pageHeadHtml(data.pages.polaroid)}
          <div class="polaroids">
            ${items
              .map(
                (it, i) => `
              <figure class="polaroid pl${i} ${sizes[i]} rv" style="--r:${tilts[i]}deg;--d:${0.2 + i * 0.12}s" tabindex="0" role="button" aria-label="View polaroid ${i + 1}: ${it.caption}">
                <div class="pl-float">
                  <span class="pl-tape" aria-hidden="true"></span>
                  <div class="pl-frame">
                    ${photoHtml(it.src, it.caption, it.position, true)}
                  </div>
                  <figcaption>
                    <span class="pl-num">#0${i + 1}</span>
                    <span>${it.caption}</span>
                  </figcaption>
                </div>
              </figure>
            `
              )
              .join("")}
          </div>
        </section>
      `;

      root.querySelectorAll(".polaroid").forEach((el, idx) => {
        const openIt = () => {
          audio.sfx("click");
          Lightbox.open(items, idx);
        };
        el.addEventListener("click", openIt);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openIt();
          }
        });
      });
    },

    // ------------------------------------------------------------------------
    // PAGE 04 — OUR MEMORIES (Editorial Scrapbook Spread + Lightbox)
    // ------------------------------------------------------------------------
    (root) => {
      const tilts = [-2.2, 1.8, -1.5, 2.1];
      const items = [3, 4, 5, 6].map((n) => ({
        src: data.assets.photos[n],
        caption: data.photoCaptions[n],
        position: data.photoPositions[n],
      }));

      root.innerHTML = `
        <section class="page pg-memories">
          ${pageHeadHtml(data.pages.memories)}
          <div class="scrapbook-board">
            ${items
              .map(
                (it, i) => `
              <button type="button" class="mem rv" style="--r:${tilts[i]}deg;--d:${0.18 + i * 0.1}s" data-idx="${i}" aria-label="Open memory ${i + 1}: ${it.caption}">
                <span class="mem-sticker" aria-hidden="true">${i % 2 === 0 ? "✿" : "✦"}</span>
                <span class="mem-date">${data.scrapbookDates[i]}</span>
                <div class="mem-photo-box">
                  ${photoHtml(it.src, it.caption, it.position, false)}
                </div>
                <span class="mem-meta">
                  <em>0${i + 1}</em>
                  <span>${it.caption}</span>
                </span>
              </button>
            `
              )
              .join("")}
          </div>
        </section>
      `;

      root.querySelectorAll(".mem").forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.sfx("click");
          Lightbox.open(items, Number(btn.dataset.idx));
        });
      });
    },

    // ------------------------------------------------------------------------
    // PAGE 05 — MINI GAME (Catch the Hearts — Pastel Storybook Arcade)
    // ------------------------------------------------------------------------
    (root) => {
      root.innerHTML = `
        <section class="page pg-game">
          ${pageHeadHtml(data.pages.game)}
          <div class="game-frame rv" style="--d:.2s" id="game-frame">
            <canvas id="game-canvas" class="game-canvas" role="img" aria-label="Catch the Hearts game"></canvas>

            <div class="g-score" id="g-score" hidden aria-hidden="true">0</div>
            <div class="g-hearts" id="g-hearts" hidden role="status" aria-label="0 of 3 hearts collected">
              <span class="gh-ico">${icons.heart(20, false)}</span>
              <span class="gh-ico">${icons.heart(20, false)}</span>
              <span class="gh-ico">${icons.heart(20, false)}</span>
              <b id="g-hearts-txt">0 / 3</b>
            </div>

            <div class="g-panel" id="g-panel-ready">
              <div class="g-panel-badge">MINI GAME • 3 HEARTS</div>
              <h3 class="g-title">${data.labels.gameReady}</h3>
              <p class="g-help">${data.labels.gameHelp}</p>
              <p class="g-best" id="g-best-ready" hidden></p>
              <button type="button" class="btn" id="g-start-btn">${data.labels.start}</button>
            </div>

            <div class="g-panel" id="g-panel-over" hidden role="alertdialog" aria-label="Game over">
              <h3 class="g-title lose">TRY AGAIN!</h3>
              <div class="g-board">
                <div><i>SCORE</i><b id="g-over-score">0</b></div>
                <div><i>BEST</i><b id="g-over-best">0</b></div>
              </div>
              <button type="button" class="btn" id="g-retry-btn">${data.labels.tryAgain}</button>
            </div>

            <div class="g-panel" id="g-panel-won" hidden role="alertdialog" aria-label="You won">
              <div class="g-win-hearts" aria-hidden="true">
                ${icons.heart(28, true)}${icons.heart(28, true)}${icons.heart(28, true)}
              </div>
              <h3 class="g-title win">YOU WON!</h3>
              <div class="g-board">
                <div><i>SCORE</i><b id="g-won-score">0</b></div>
                <div><i>BEST</i><b id="g-won-best">0</b></div>
              </div>
              <div class="g-btn-row">
                <button type="button" class="btn" id="g-cont-btn">${data.labels.continue}</button>
                <button type="button" class="btn ghost" id="g-again-btn">${data.labels.playAgain}</button>
              </div>
            </div>
          </div>
        </section>
      `;

      const frameEl = root.querySelector("#game-frame");
      const canvasEl = root.querySelector("#game-canvas");
      const scoreEl = root.querySelector("#g-score");
      const heartsBox = root.querySelector("#g-hearts");
      const heartIcos = root.querySelectorAll(".gh-ico");
      const heartsTxt = root.querySelector("#g-hearts-txt");
      const pReady = root.querySelector("#g-panel-ready");
      const pOver = root.querySelector("#g-panel-over");
      const pWon = root.querySelector("#g-panel-won");

      const engine = createFlappyGame({
        canvas: canvasEl,
        container: frameEl,
        hooks: {
          sfx: (n, o) => audio.sfx(n, o),
          onScore: (sc) => { scoreEl.textContent = String(sc); },
          onHearts: (cnt) => {
            heartsTxt.textContent = `${cnt} / 3`;
            heartsBox.setAttribute("aria-label", `${cnt} of 3 hearts collected`);
            heartIcos.forEach((el, idx) => {
              const on = idx < cnt;
              el.classList.toggle("on", on);
              el.innerHTML = icons.heart(20, on);
            });
          },
          onState: (phase, info = {}) => {
            if (phase === "won" && !gameCleared) {
              gameCleared = true;
              updateChrome();
            }
            const playing = phase === "playing";
            scoreEl.hidden = !playing;
            heartsBox.hidden = !playing;
            pReady.hidden = phase !== "ready";
            pOver.hidden = phase !== "over";
            pWon.hidden = phase !== "won";

            if (phase === "ready" && info.best > 0) {
              const bEl = root.querySelector("#g-best-ready");
              bEl.hidden = false;
              bEl.textContent = `BEST SCORE: ${info.best}`;
            } else if (phase === "over") {
              root.querySelector("#g-over-score").textContent = String(info.score || 0);
              root.querySelector("#g-over-best").textContent = String(info.best || 0);
            } else if (phase === "won") {
              root.querySelector("#g-won-score").textContent = String(info.score || 0);
              root.querySelector("#g-won-best").textContent = String(info.best || 0);
            }
          },
        },
      });

      const startGame = () => {
        audio.unlock();
        audio.sfx("click");
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        engine.start();
      };

      root.querySelector("#g-start-btn").addEventListener("click", startGame);
      root.querySelector("#g-retry-btn").addEventListener("click", startGame);
      root.querySelector("#g-again-btn").addEventListener("click", startGame);
      root.querySelector("#g-cont-btn").addEventListener("click", () => {
        audio.sfx("click");
        go(5);
      });

      return () => {
        engine.destroy();
        audio.stopSfx();
      };
    },

    // ------------------------------------------------------------------------
    // PAGE 06 — VIDEO MEMORIES (Storybook Cinema Frame)
    // ------------------------------------------------------------------------
    (root) => {
      const a = audio.getSnapshot();
      root.innerHTML = `
        <section class="page pg-video">
          ${pageHeadHtml(data.pages.video)}
          <div class="vid-stage rv" style="--d:.22s;--ratio:1.777" id="vid-stage">
            <div class="vid-frame" id="vid-frame">
              <div id="vid-slot"></div>
              <div class="vid-missing" id="vid-missing" hidden>
                ${icons.film(40)}
                <span>memory-video.mp4</span>
                <small>Place your video in assets/videos/memory-video.mp4</small>
              </div>
              <button type="button" class="vid-sound" id="vid-sound" hidden>Sentuh untuk memutar dengan suara ♡</button>
              <div class="vid-bar" id="vid-bar">
                <span class="vid-time" id="vid-cur">00:00</span>
                <input type="range" id="vid-seek" min="0" max="0" step="0.1" value="0" aria-label="Seek video" />
                <span class="vid-time" id="vid-dur">00:00</span>
                <button type="button" class="vid-ico" id="vid-mute-btn" aria-label="Mute">${a.muted ? icons.volumeOff(18) : icons.volume(18)}</button>
                <button type="button" class="vid-ico" id="vid-fs-btn" aria-label="Fullscreen video">${icons.expand(18)}</button>
              </div>
            </div>
          </div>
        </section>
      `;

      const stage = root.querySelector("#vid-stage");
      const frame = root.querySelector("#vid-frame");
      const vid = audio.video;
      root.querySelector("#vid-slot").replaceWith(vid);
      const ac = new AbortController();
      const on = (ev, fn) => vid.addEventListener(ev, fn, { signal: ac.signal });
      const missing = root.querySelector("#vid-missing");
      const soundBtn = root.querySelector("#vid-sound");
      const curEl = root.querySelector("#vid-cur");
      const durEl = root.querySelector("#vid-dur");
      const seekEl = root.querySelector("#vid-seek");
      const muteBtn = root.querySelector("#vid-mute-btn");
      const fsBtn = root.querySelector("#vid-fs-btn");

      vid.volume = a.volume;
      vid.muted = a.muted;

      const unsub = audio.subscribe((st) => {
        vid.volume = st.volume;
        vid.muted = st.muted;
        muteBtn.innerHTML = st.muted ? icons.volumeOff(18) : icons.volume(18);
      });

      seekEl.disabled = true;

      const showMissing = () => {
        vid.hidden = true;
        soundBtn.hidden = true;
        root.querySelector("#vid-bar").hidden = true;
        missing.hidden = false;
      };
      // Autoplay bersuara; jika ditolak, tampilkan satu tombol pemulihan (tidak diputar bisu)
      const start = () => {
        vid.muted = audio.getSnapshot().muted;
        vid.play().then(() => { soundBtn.hidden = true; }).catch((e) => {
          if (vid.error) showMissing();
          else if (e.name === "NotAllowedError" && !ac.signal.aborted) soundBtn.hidden = false;
        });
      };
      soundBtn.addEventListener("click", start);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) vid.pause();
        else if (!vid.ended) start();
      }, { signal: ac.signal });

      const onMeta = () => {
        durEl.textContent = fmtTime(vid.duration);
        seekEl.max = String(vid.duration || 0);
        seekEl.disabled = !vid.duration;
        if (vid.videoWidth && vid.videoHeight) {
          const r = Math.min(Math.max(vid.videoWidth / vid.videoHeight, 0.56), 2.3);
          stage.style.setProperty("--ratio", String(r));
        }
      };
      on("loadedmetadata", onMeta);
      if (vid.readyState >= 1) onMeta();

      on("timeupdate", () => {
        curEl.textContent = fmtTime(vid.currentTime);
        seekEl.value = String(vid.currentTime);
        const pct = vid.duration ? (vid.currentTime / vid.duration) * 100 : 0;
        seekEl.style.setProperty("--p", `${pct}%`);
      });

      on("play", () => frame.classList.add("is-playing"));
      on("pause", () => frame.classList.remove("is-playing"));
      on("error", showMissing);

      audio.beginForeground("video");
      audio.pauseVoice();
      if (vid.readyState) vid.currentTime = 0;
      start();

      seekEl.addEventListener("input", () => {
        vid.currentTime = parseFloat(seekEl.value);
      });
      muteBtn.addEventListener("click", () => audio.toggleMute());
      fsBtn.addEventListener("click", () => {
        if (document.fullscreenElement === frame) document.exitFullscreen().catch(() => {});
        else if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
        else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen();
      });

      return () => {
        unsub();
        ac.abort();
        vid.pause();
        audio.endForeground("video"); // lagu nyala lagi setelah video selesai / ditinggalkan
      };
    },

    // ------------------------------------------------------------------------
    // PAGE 07 — MUSIC PLAYER (Pastel Melody Box + Real-Time Equalizer)
    // ------------------------------------------------------------------------
    (root) => {
      const BARS = 24;
      root.innerHTML = `
        <section class="page pg-songs" id="pg-songs">
          ${pageHeadHtml(data.pages.songs)}
          <div class="player rv" style="--d:.2s" id="music-player">
            <div class="player-top">
              <div class="cover-disc" id="cover-disc">
                <div id="cover-photo"></div>
                <span class="disc-center" aria-hidden="true"></span>
              </div>

              <div class="p-info">
                <span class="p-track" id="p-track">TRACK 01 / 03</span>
                <h3 class="p-title" id="p-title"></h3>
                <p class="p-artist" id="p-artist"></p>
              </div>
            </div>

            <svg class="eq" id="music-eq" viewBox="0 0 ${BARS * 10} 54" preserveAspectRatio="none" aria-hidden="true">
              ${Array.from({ length: BARS }, (_, i) =>
                `<rect x="${i * 10 + 2}" width="6" rx="3" y="24" height="6" fill="currentColor" opacity="${0.6 + (i % 3) * 0.13}"/>`
              ).join("")}
            </svg>

            <div class="p-prog">
              <span id="p-cur">00:00</span>
              <input type="range" id="p-seek" min="0" max="0" step="0.1" value="0" aria-label="Seek song" />
              <span id="p-dur">00:00</span>
            </div>

            <div class="p-ctrl">
              <button type="button" class="ico-btn" id="p-prev" aria-label="Previous track">${icons.skipPrev(20)}</button>
              <button type="button" class="play-btn" id="p-play" aria-label="Play">${icons.play(24)}</button>
              <button type="button" class="ico-btn" id="p-next" aria-label="Next track">${icons.skipNext(20)}</button>
            </div>

            <p class="p-note" id="p-note" hidden></p>

            <ol class="p-list" id="p-list">
              ${data.songs
                .map(
                  (s, i) => `
                <li>
                  <button type="button" data-track="${i}">
                    <em>0${i + 1}</em>
                    <span><b>${s.title}</b><small>${s.artist}</small></span>
                    <i class="track-ico">${icons.note(16)}</i>
                  </button>
                </li>
              `
                )
                .join("")}
            </ol>
          </div>
        </section>
      `;

      const pageEl = root.querySelector("#pg-songs");
      const coverDisc = root.querySelector("#cover-disc");
      const coverPhoto = root.querySelector("#cover-photo");
      const trackEl = root.querySelector("#p-track");
      const titleEl = root.querySelector("#p-title");
      const artistEl = root.querySelector("#p-artist");
      const curEl = root.querySelector("#p-cur");
      const durEl = root.querySelector("#p-dur");
      const seekEl = root.querySelector("#p-seek");
      const playBtn = root.querySelector("#p-play");
      const prevBtn = root.querySelector("#p-prev");
      const nextBtn = root.querySelector("#p-next");
      const noteEl = root.querySelector("#p-note");
      const listBtns = root.querySelectorAll("#p-list button");
      const eqRects = root.querySelectorAll("#music-eq rect");

      let renderedTrack = -1;
      let eqRaf = 0;
      const eqCur = new Array(BARS).fill(0.1);
      const specData = new Uint8Array(32);

      function renderTrackMeta(t) {
        if (renderedTrack === t) return;
        renderedTrack = t;
        const song = data.songs[t];
        pageEl.style.setProperty("--accent", song.accent);
        coverPhoto.innerHTML = photoHtml(data.assets.covers[t], song.title, "50% 50%", true);
        trackEl.textContent = `TRACK 0${t + 1} / 0${data.songs.length}`;
        titleEl.textContent = song.title;
        artistEl.textContent = song.artist;
      }

      function tickEq(ts) {
        const st = audio.getSnapshot();
        if (!st.playing || document.hidden) {
          eqRaf = 0;
          eqRects.forEach((r) => {
            r.setAttribute("y", "24");
            r.setAttribute("height", "6");
          });
          return;
        }
        const hasReal = audio.spectrum(specData);
        for (let i = 0; i < BARS; i++) {
          let target = 0.12;
          if (hasReal) {
            const idx = Math.min(31, Math.floor((i / BARS) * 20) + 1);
            target = Math.pow(specData[idx] / 255, 1.2) * 0.9 + 0.1;
          } else {
            target = 0.18 + 0.55 * Math.abs(Math.sin(ts * 0.0045 + i * 0.65));
          }
          eqCur[i] += (target - eqCur[i]) * 0.35;
          const hgt = Math.max(4, eqCur[i] * 48);
          eqRects[i].setAttribute("y", String(27 - hgt / 2));
          eqRects[i].setAttribute("height", String(hgt));
        }
        eqRaf = requestAnimationFrame(tickEq);
      }

      function sync(st) {
        const t = st.track;
        renderTrackMeta(t);
        coverDisc.classList.toggle("spin", st.playing);
        playBtn.innerHTML = st.playing ? icons.pause(24) : icons.play(24);
        playBtn.setAttribute("aria-label", st.playing ? "Pause" : "Play");
        prevBtn.disabled = t === 0 && st.time <= 3;
        nextBtn.disabled = t === data.songs.length - 1;

        curEl.textContent = fmtTime(st.time);
        durEl.textContent = fmtTime(st.duration);
        seekEl.max = String(st.duration || 0);
        seekEl.value = String(Math.min(st.time, st.duration || 0));
        seekEl.disabled = !st.duration;
        const pct = st.duration ? (st.time / st.duration) * 100 : 0;
        seekEl.style.setProperty("--p", `${pct}%`);

        listBtns.forEach((b, idx) => b.classList.toggle("on", idx === t));

        const status = st.trackStatus[t];
        if (status === "missing") {
          noteEl.hidden = false;
          noteEl.textContent = `${fileName(data.assets.music[t])} not added yet (assets/music/)`;
        } else if (st.finished) {
          noteEl.hidden = false;
          noteEl.textContent = "Playlist finished. Press play to listen again ♪";
        } else {
          noteEl.hidden = true;
        }

        if (st.playing && !eqRaf) {
          eqRaf = requestAnimationFrame(tickEq);
        }
      }

      const unsub = audio.subscribe(sync);
      sync(audio.getSnapshot());

      playBtn.addEventListener("click", () => {
        audio.unlock();
        audio.toggle();
      });
      prevBtn.addEventListener("click", () => audio.prev());
      nextBtn.addEventListener("click", () => audio.next());
      seekEl.addEventListener("input", () => audio.seek(parseFloat(seekEl.value)));
      listBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.unlock();
          audio.goTo(Number(btn.dataset.track));
          audio.play();
        });
      });

      const onVis = () => {
        if (!document.hidden && audio.getSnapshot().playing && !eqRaf) {
          eqRaf = requestAnimationFrame(tickEq);
        }
      };
      document.addEventListener("visibilitychange", onVis);

      return () => {
        unsub();
        cancelAnimationFrame(eqRaf);
        document.removeEventListener("visibilitychange", onVis);
      };
    },

    // ------------------------------------------------------------------------
    // PAGE 08 — MEMORY MATCH (3D Pastel Card Flip Game)
    // ------------------------------------------------------------------------
    (root) => {
      root.innerHTML = `
        <section class="page pg-match">
          ${pageHeadHtml(data.pages.match)}
          <div class="match-wrap rv" style="--d:.2s" id="match-root">
            <div class="match-stat" aria-live="polite">
              <span>MOVES <b id="match-moves">0</b></span>
              <span>PAIRS <b id="match-pairs">0 / 6</b></span>
            </div>
            <div class="match-grid" id="match-grid" role="group" aria-label="Memory cards"></div>

            <div class="match-done" id="match-done" hidden role="status">
              <span class="done-ico">${icons.check(26)}</span>
              <h3>Every Memory Found!</h3>
              <p id="match-done-stats"></p>
              <div class="g-btn-row">
                <button type="button" class="btn" id="match-continue">${data.labels.continue}</button>
                <button type="button" class="btn ghost" id="match-again">${data.labels.playAgain}</button>
              </div>
            </div>
          </div>
        </section>
      `;

      return initMemoryMatch(root.querySelector("#match-root"), () => go(8));
    },

    // ------------------------------------------------------------------------
    // PAGE 09 — MOMENTS (Narrative Storybook Triptych)
    // ------------------------------------------------------------------------
    (root) => {
      const items = [7, 8, 9].map((n) => ({
        src: data.assets.photos[n],
        caption: data.photoCaptions[n],
        position: data.photoPositions[n],
      }));

      root.innerHTML = `
        <section class="page pg-moments">
          ${pageHeadHtml(data.pages.moments)}
          <div class="tri">
            ${items
              .map(
                (it, k) => `
              <figure class="tri-item t${k} ${k === 2 ? "focus" : ""} rv" style="--d:${0.22 + k * 0.22}s" tabindex="0" role="button" aria-label="Open moment ${k + 1}: ${it.caption}">
                <div class="tri-badge">${data.momentChapters[k]}</div>
                <div class="tri-photo">
                  ${photoHtml(it.src, it.caption, it.position, true)}
                </div>
                <figcaption>
                  <span>${it.caption}</span>
                </figcaption>
              </figure>
            `
              )
              .join("")}
          </div>
        </section>
      `;

      root.querySelectorAll(".tri-item").forEach((el, idx) => {
        const openIt = () => {
          audio.sfx("click");
          Lightbox.open(items, idx);
        };
        el.addEventListener("click", openIt);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openIt();
          }
        });
      });
    },

    // ------------------------------------------------------------------------
    // PAGE 10 — VOICE MESSAGE (Intimate Audio Keepsake + Interactive Waveform)
    // ------------------------------------------------------------------------
    (root) => {
      const N = 48;
      const bars = Array.from({ length: N }, (_, i) =>
        0.22 + 0.78 * Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.21 + 1.3) * 0.7 + Math.sin(i * 1.7) * 0.3)
      );

      root.innerHTML = `
        <section class="page pg-voice" id="pg-voice">
          ${pageHeadHtml(data.pages.voice)}
          <div class="voice rv" style="--d:.2s" id="voice-card">
            <div class="v-orb">
              <i class="ring r1" aria-hidden="true"></i>
              <i class="ring r2" aria-hidden="true"></i>
              <i class="ring r3" aria-hidden="true"></i>
              <button type="button" class="play-btn big" id="v-play-btn" aria-label="Play voice message">
                ${icons.play(28)}
              </button>
            </div>

            <p class="v-title">${icons.mic(18)} <span>${data.voice.title}</span></p>

            <div class="wave" id="v-wave" role="slider" tabindex="0" aria-label="Voice message progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              <svg viewBox="0 0 ${N * 10} 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <clipPath id="voice-clip">
                    <rect id="voice-clip-rect" x="0" y="0" width="0" height="100"/>
                  </clipPath>
                </defs>
                <g class="bars base">
                  ${bars.map((h, i) => `<rect x="${i * 10 + 1.5}" width="6" rx="3" y="${50 - h * 44}" height="${h * 88}"/>`).join("")}
                </g>
                <g class="bars lit" clip-path="url(#voice-clip)">
                  ${bars.map((h, i) => `<rect x="${i * 10 + 1.5}" width="6" rx="3" y="${50 - h * 44}" height="${h * 88}"/>`).join("")}
                </g>
              </svg>
            </div>

            <div class="v-time">
              <span id="v-cur">00:00</span>
              <span id="v-dur">00:00</span>
            </div>

            <p class="p-note" id="v-missing" hidden>voice-message.mp3 not added yet (assets/audio/)</p>
            ${data.voice.note ? `<p class="v-note">${data.voice.note}</p>` : ""}
          </div>
        </section>
      `;

      const pageEl = root.querySelector("#pg-voice");
      const cardEl = root.querySelector("#voice-card");
      const playBtn = root.querySelector("#v-play-btn");
      const waveEl = root.querySelector("#v-wave");
      const clipRect = root.querySelector("#voice-clip-rect");
      const curEl = root.querySelector("#v-cur");
      const durEl = root.querySelector("#v-dur");
      const missEl = root.querySelector("#v-missing");

      let lvlRaf = 0, lvl = 0;

      function tickLevel() {
        const st = audio.getSnapshot().voice;
        if (!st.playing || document.hidden) {
          lvlRaf = 0;
          pageEl.style.setProperty("--lvl", "0");
          return;
        }
        const target = audio.voiceLevel();
        lvl += (target - lvl) * 0.22;
        pageEl.style.setProperty("--lvl", lvl.toFixed(3));
        lvlRaf = requestAnimationFrame(tickLevel);
      }

      function sync(st) {
        const v = st.voice;
        cardEl.classList.toggle("live", v.playing);
        playBtn.innerHTML = v.playing ? icons.pause(28) : icons.play(28);
        playBtn.setAttribute("aria-label", v.playing ? "Pause voice message" : "Play voice message");
        curEl.textContent = fmtTime(v.time);
        durEl.textContent = fmtTime(v.duration);

        const pct = v.duration ? v.time / v.duration : 0;
        clipRect.setAttribute("width", String(pct * N * 10));
        waveEl.setAttribute("aria-valuemax", String(Math.round(v.duration || 0)));
        waveEl.setAttribute("aria-valuenow", String(Math.round(v.time || 0)));

        missEl.hidden = v.status !== "missing";
        if (v.playing && !lvlRaf) {
          lvlRaf = requestAnimationFrame(tickLevel);
        }
      }

      const unsub = audio.subscribe(sync);
      sync(audio.getSnapshot());

      playBtn.addEventListener("click", () => audio.toggleVoice());
      waveEl.addEventListener("click", (e) => {
        const v = audio.getSnapshot().voice;
        if (!v.duration) return;
        const r = waveEl.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        audio.seekVoice(ratio * v.duration);
      });
      waveEl.addEventListener("keydown", (e) => {
        const v = audio.getSnapshot().voice;
        if (!v.duration) return;
        if (e.key === "ArrowRight") audio.seekVoice(Math.min(v.duration, v.time + 5));
        if (e.key === "ArrowLeft") audio.seekVoice(Math.max(0, v.time - 5));
      });

      const onVis = () => {
        if (!document.hidden && audio.getSnapshot().voice.playing && !lvlRaf) {
          lvlRaf = requestAnimationFrame(tickLevel);
        }
      };
      document.addEventListener("visibilitychange", onVis);

      return () => {
        unsub();
        cancelAnimationFrame(lvlRaf);
        document.removeEventListener("visibilitychange", onVis);
        audio.pauseVoice();
      };
    },

    // ------------------------------------------------------------------------
    // PAGE 11 — BIRTHDAY LETTER (3D Wax-Sealed Envelope & Handwritten Letter)
    // ------------------------------------------------------------------------
    (root) => {
      root.innerHTML = `
        <section class="page pg-letter">
          ${pageHeadHtml(data.pages.letter)}
          <div class="letter-stage" id="letter-stage"></div>
        </section>
      `;
      return initLetter(root);
    },

    // ------------------------------------------------------------------------
    // PAGE 12 — FINAL BIRTHDAY SURPRISE (Dedee Araaa + Interactive 20th Cake & 2 Candles)
    // ------------------------------------------------------------------------
    (root) => {
      const idx = Math.min(10, Math.max(1, data.finalPhotoIndex || 10)) - 1;
      root.innerHTML = `
        <section class="page pg-final" aria-labelledby="fin-title">
          <div class="final-stage">
            <header class="final-header rv" style="--d:.08s">
              <span class="eyebrow">${data.pages.final.eyebrow}</span>
              <h2 id="fin-title" class="final-title">Happy 20th Birthday, ${data.recipientName}!</h2>
              <span class="final-date-tag">${icons.star(12)} ${data.birthdayDate} • Turning ${data.age} ${icons.star(12)}</span>
            </header>

            <div class="final-centerpiece">
              <!-- Left/Top: Framed Portrait of Dedee Araaa -->
              <div class="final-portrait-card rv" style="--d:.18s">
                <span class="portrait-orn tl" aria-hidden="true">${icons.flower(26)}</span>
                <span class="portrait-orn br" aria-hidden="true">${icons.flower(26)}</span>
                <div class="final-photo-frame">
                  ${photoHtml(data.assets.photos[idx], data.photoCaptions[idx], data.photoPositions[idx], true)}
                </div>
                <p class="portrait-caption">${data.recipientName} • ${data.age}th Chapter</p>
              </div>

              <!-- Right/Bottom: Interactive Pastel Birthday Cake with 2 Individual Candles -->
              <div class="cake-showcase rv" style="--d:.28s">
                <p class="candle-prompt" id="candle-prompt" aria-live="polite">${data.labels.candlePromptBoth}</p>

                <div class="cake-stage">
                  <!-- Interactive Candle Buttons Positioned Directly Over the 2 Candles -->
                  <div class="candles-overlay" role="group" aria-label="Birthday candles for age 20">
                    <!-- Candle 1 (Digit 2) -->
                    <button type="button" class="candle-btn is-lit" data-candle="0" aria-label="Blow out first candle">
                      <span class="candle-glow" aria-hidden="true"></span>
                      <span class="candle-flame" aria-hidden="true">
                        <span class="flame-outer"></span>
                        <span class="flame-inner"></span>
                      </span>
                      <span class="candle-smoke" aria-hidden="true">
                        <i class="wisp w1"></i>
                        <i class="wisp w2"></i>
                        <i class="wisp w3"></i>
                      </span>
                      <span class="candle-wick" aria-hidden="true"></span>
                      <span class="candle-stick stick-pink" aria-hidden="true">
                        <span class="candle-num">2</span>
                      </span>
                    </button>

                    <!-- Candle 2 (Digit 0) -->
                    <button type="button" class="candle-btn is-lit" data-candle="1" aria-label="Blow out second candle">
                      <span class="candle-glow" aria-hidden="true"></span>
                      <span class="candle-flame" aria-hidden="true">
                        <span class="flame-outer"></span>
                        <span class="flame-inner"></span>
                      </span>
                      <span class="candle-smoke" aria-hidden="true">
                        <i class="wisp w1"></i>
                        <i class="wisp w2"></i>
                        <i class="wisp w3"></i>
                      </span>
                      <span class="candle-wick" aria-hidden="true"></span>
                      <span class="candle-stick stick-lavender" aria-hidden="true">
                        <span class="candle-num">0</span>
                      </span>
                    </button>
                  </div>

                  <!-- Illustrated 2-Tier Pastel Storybook Cake SVG -->
                  <svg class="birthday-cake-svg" viewBox="0 0 320 210" aria-hidden="true" focusable="false">
                    <defs>
                      <linearGradient id="tierTopGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="#FCE4EC"/>
                        <stop offset="1" stop-color="#EFAFC5"/>
                      </linearGradient>
                      <linearGradient id="tierBotGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="#F7D4C5"/>
                        <stop offset="1" stop-color="#EFAFC5"/>
                      </linearGradient>
                      <linearGradient id="standGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stop-color="#EFAFC5"/>
                        <stop offset=".5" stop-color="#FFF5E9"/>
                        <stop offset="1" stop-color="#EFAFC5"/>
                      </linearGradient>
                    </defs>

                    <!-- Cake Stand -->
                    <ellipse cx="160" cy="196" rx="74" ry="8" fill="#D982A5" opacity=".45"/>
                    <path d="M144 172 L176 172 L184 195 L136 195 Z" fill="url(#standGrad)" stroke="#87536C" stroke-width="2"/>
                    <rect x="44" y="164" width="232" height="10" rx="5" fill="#FFFCF8" stroke="#87536C" stroke-width="2"/>

                    <!-- Bottom Cake Tier -->
                    <rect x="64" y="106" width="192" height="58" rx="14" fill="url(#tierBotGrad)" stroke="#87536C" stroke-width="2.2"/>
                    <!-- Bottom Tier Frosting Drips -->
                    <path d="M64 114 Q76 132 88 116 Q100 136 112 116 Q124 132 136 116 Q148 138 160 116 Q172 134 184 116 Q196 136 208 116 Q220 132 232 116 Q244 130 256 114 L256 106 L64 106 Z"
                      fill="#FFFCF8" stroke="#87536C" stroke-width="1.8" stroke-linejoin="round"/>

                    <!-- Bottom Tier Garland & Pearls -->
                    <path d="M74 144 Q96 158 118 144 Q140 158 160 144 Q180 158 202 144 Q224 158 246 144"
                      fill="none" stroke="#87536C" stroke-width="1.6" stroke-dasharray="3 3"/>
                    <circle cx="96" cy="151" r="3" fill="#DCD3F2" stroke="#87536C" stroke-width="1.2"/>
                    <circle cx="139" cy="151" r="3" fill="#FFF5E9" stroke="#87536C" stroke-width="1.2"/>
                    <circle cx="181" cy="151" r="3" fill="#FFF5E9" stroke="#87536C" stroke-width="1.2"/>
                    <circle cx="224" cy="151" r="3" fill="#DCD3F2" stroke="#87536C" stroke-width="1.2"/>

                    <!-- Top Cake Tier -->
                    <rect x="92" y="54" width="136" height="52" rx="12" fill="url(#tierTopGrad)" stroke="#87536C" stroke-width="2.2"/>
                    <!-- Top Tier Cream Drips -->
                    <path d="M92 62 Q104 78 116 63 Q128 80 140 63 Q152 77 160 63 Q168 79 180 63 Q192 80 204 63 Q216 76 228 62 L228 54 L92 54 Z"
                      fill="#FFFCF8" stroke="#87536C" stroke-width="1.8" stroke-linejoin="round"/>

                    <!-- Center Heart Plaque on Top Tier -->
                    <path d="M160 96 C160 96 144 86 144 77 A7.5 7.5 0 0 1 160 74 A7.5 7.5 0 0 1 176 77 C176 86 160 96 160 96 Z"
                      fill="#FFFCF8" stroke="#D982A5" stroke-width="1.8"/>

                    <!-- Pastel Sprinkles -->
                    <circle cx="110" cy="88" r="2.4" fill="#DCD3F2"/>
                    <circle cx="126" cy="82" r="2.4" fill="#FFF5E9"/>
                    <circle cx="194" cy="82" r="2.4" fill="#FFF5E9"/>
                    <circle cx="210" cy="88" r="2.4" fill="#DCD3F2"/>
                  </svg>
                </div>

                <!-- Special Wish Reveal Card (blooms when both candles are blown out) -->
                <div class="final-wish-box" id="final-wish-reveal">
                  <p class="final-msg">${data.finalMessage}</p>
                  <div class="celebration-banner" aria-live="polite">
                    <strong>${data.finalCelebrationTitle}</strong>
                    <span>${data.finalCelebrationText}</span>
                  </div>
                </div>

                <div class="final-actions">
                  <button type="button" class="btn mini" id="relight-candles-btn" hidden>
                    <span>${data.labels.relight}</span>
                  </button>
                  <button type="button" class="btn ghost mini" id="replay-story-btn">
                    ${icons.replay(16)}
                    <span>${data.labels.replay}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      `;

      return initBirthdayCake(root, () => go(0));
    },
  ];

  // --------------------------------------------------------------------------
  //  NAVIGATION CONTROLS & TRANSITIONS
  // --------------------------------------------------------------------------
  function updateChrome() {
    appEl.dataset.page = String(currentPage);
    const isFirst = currentPage === 0;
    const isLast = currentPage === TOTAL_PAGES - 1;

    prevBtn.disabled = isFirst || busy;
    prevBtn.style.visibility = isFirst ? "hidden" : "visible";

    const gameLocked = currentPage === GAME_PAGE && !gameCleared;
    nextBtn.disabled = isLast || busy || gameLocked;
    nextBtn.style.visibility = isLast || gameLocked ? "hidden" : "visible";

    const pad = (n) => String(n).padStart(2, "0");
    countEl.innerHTML = `${pad(currentPage + 1)} <i>/</i> ${pad(TOTAL_PAGES)}`;
    nameEl.textContent = data.chapterNames[currentPage] || "";

    const dots = dotsEl.querySelectorAll(".d");
    dots.forEach((d, idx) => {
      d.classList.toggle("done", idx < currentPage);
      d.classList.toggle("cur", idx === currentPage);
    });
  }

  function mountPage(idx) {
    if (typeof cleanupCurrent === "function") {
      try { cleanupCurrent(); } catch (e) { console.error(e); }
      cleanupCurrent = null;
    }
    currentPage = idx;
    stageEl.innerHTML = "";
    const renderFn = PAGE_RENDERERS[idx];
    if (renderFn) {
      cleanupCurrent = renderFn(stageEl) || null;
    }
    updateChrome();
  }

  function go(to, force = false) {
    if (busy || to < 0 || to >= TOTAL_PAGES || (to === currentPage && !force)) return;
    // Mini game harus diselesaikan dulu sebelum bisa lanjut (dots, swipe, keyboard ikut terkunci)
    if (!gameCleared && currentPage <= GAME_PAGE && to > GAME_PAGE) return;
    if (force && to === currentPage) {
      mountPage(to);
      return;
    }
    busy = true;
    updateChrome();
    try {
      audio.sfx("transition");
    } catch (e) {
      console.error(e);
    }
    stageEl.classList.add("leaving");

    setTimeout(() => {
      try {
        stageEl.classList.remove("leaving");
        mountPage(to);
      } catch (e) {
        console.error("Error mounting page:", e);
      } finally {
        busy = false;
        updateChrome();
      }
    }, OUT_MS);
  }

  function next() {
    go(currentPage + 1);
  }

  function prev() {
    go(currentPage - 1);
  }

  function init() {
    document.getElementById("nav-prev-ico").innerHTML = icons.chevronLeft(18);
    document.getElementById("nav-next-ico").innerHTML = icons.chevronRight(18);
    document.getElementById("nav-prev-txt").textContent = data.labels.previous;
    document.getElementById("nav-next-txt").textContent = data.labels.next;

    dotsEl.innerHTML = Array.from({ length: TOTAL_PAGES }, (_, i) =>
      `<button type="button" class="d" data-goto="${i}" aria-label="Chapter ${i + 1}: ${data.chapterNames[i]}"></button>`
    ).join("");

    dotsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-goto]");
      if (!btn) return;
      audio.sfx("click");
      go(Number(btn.dataset.goto));
    });

    prevBtn.addEventListener("click", () => {
      audio.sfx("click");
      prev();
    });
    nextBtn.addEventListener("click", () => {
      audio.sfx("click");
      next();
    });

    // Keyboard navigation when app is unlocked
    window.addEventListener("keydown", (e) => {
      if (appEl.classList.contains("is-locked") || document.body.dataset.lock || currentPage === 0) return;
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.getAttribute("role") === "slider")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    });

    // Touch horizontal swipe support (ignores interactive controls)
    let touchStartX = null, touchStartY = null;
    stageEl.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1 || e.target.closest("#game-frame, input[type='range'], .wave, .sheet-scroll, .candles-overlay, .envelope")) {
        touchStartX = null;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    stageEl.addEventListener("touchend", (e) => {
      if (touchStartX === null || currentPage === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) next();
        else prev();
      }
    }, { passive: true });

    mountPage(0);
  }

  return { init, go, next, prev };
})();
