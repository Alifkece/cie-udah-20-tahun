// ============================================================================
//  MAIN ENTRYPOINT — DEDEE ARAAA 20TH BIRTHDAY STORYBOOK
//  Connects PIN Calculator Gateway -> Fullscreen & Storybook App -> Audio Dock
// ============================================================================
(() => {
  const { icons } = window.StoryIcons;
  const audio = window.StoryAudio;
  const calc = window.StoryCalculator;
  const nav = window.StoryNavigation;

  const appEl = document.getElementById("app");
  const fsBtn = document.getElementById("fs-toggle-btn");
  const fsIcon = document.getElementById("fs-icon");

  const dockEl = document.getElementById("audio-dock");
  const dockBtn = document.getElementById("dock-toggle-btn");
  const dockIcon = document.getElementById("dock-icon");
  const dockPop = document.getElementById("dock-pop");
  const dockMute = document.getElementById("dock-mute-btn");
  const dockVol = document.getElementById("dock-vol-range");

  // --- Safe Fullscreen Toggle ---
  function updateFullscreenIcon() {
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    fsIcon.innerHTML = isFs ? icons.compress(18) : icons.expand(18);
    fsBtn.setAttribute("aria-label", isFs ? "Exit Fullscreen" : "Enter Fullscreen");
    fsBtn.title = isFs ? "Exit Fullscreen" : "Fullscreen";
  }

  fsBtn.addEventListener("click", () => {
    audio.unlock();
    audio.sfx("click");
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFs) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else {
      const docEl = document.documentElement;
      if (docEl.requestFullscreen) docEl.requestFullscreen().catch(() => {});
      else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
    }
  });

  document.addEventListener("fullscreenchange", updateFullscreenIcon);
  document.addEventListener("webkitfullscreenchange", updateFullscreenIcon);
  updateFullscreenIcon();

  // --- Audio Dock Controls ---
  function syncDock(st) {
    const muted = st.muted || st.volume === 0;
    dockIcon.innerHTML = muted ? icons.volumeOff(18) : icons.volume(18);
    dockMute.textContent = st.muted ? "UNMUTE" : "MUTE";
    dockMute.setAttribute("aria-pressed", String(st.muted));
    const lvl = st.muted ? 0 : st.volume;
    dockVol.value = String(lvl);
    dockVol.style.setProperty("--p", `${lvl * 100}%`);
  }

  audio.subscribe(syncDock);
  syncDock(audio.getSnapshot());

  dockBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.unlock();
    const open = dockPop.hidden;
    dockPop.hidden = !open;
    dockBtn.setAttribute("aria-expanded", String(open));
  });

  dockMute.addEventListener("click", () => audio.toggleMute());
  dockVol.addEventListener("input", () => audio.setVolume(parseFloat(dockVol.value)));

  document.addEventListener("pointerdown", (e) => {
    if (!dockPop.hidden && !dockEl.contains(e.target)) {
      dockPop.hidden = true;
      dockBtn.setAttribute("aria-expanded", "false");
    }
  });

  // --- Initialize Navigation & Start PIN Calculator Gate ---
  nav.init();

  calc.init(() => {
    appEl.classList.remove("is-locked");
    appEl.removeAttribute("aria-hidden");
    nav.go(0, true);
    const enterBtn = document.getElementById("enter-story-btn");
    if (enterBtn) enterBtn.focus({ preventScroll: true });
  });
})();
