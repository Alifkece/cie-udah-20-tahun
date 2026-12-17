// ============================================================================
//  SINGLETON AUDIO MANAGER & WEB AUDIO SFX SYNTHESIZER
//  - 1 playlist <audio> + 1 voice <audio>, mencegah audio tumpang tindih
//  - SFX disintesis lokal dengan Web Audio API (tanpa file eksternal)
//  - Priority ducking: voice & video menjeda playlist lalu melanjutkannya
//  - Volume & mute global tersimpan di localStorage
// ============================================================================
window.StoryAudio = (() => {
  const data = window.StoryData;
  const LS_KEY = "dedee.storybook.audio.v1";
  const LAST = data.assets.music.length - 1;
  const SFX_COOLDOWN = {
    flap: 70, score: 120, heart: 150, hit: 300, flip: 60,
    click: 50, keypad: 35, transition: 350, blow: 250,
  };
  const SFX_MAX_VOICES = 8;

  const readPrefs = () => {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch { return {}; }
  };
  const writePrefs = (p) => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(p)); } catch {}
  };

  // --- Web Audio Synthesis Helpers ---
  const ramp = (g, t, attack, dur, peak) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
  };

  function tone(ctx, dest, nodes, { type = "sine", f1, f2 = f1, t, dur, peak = 0.08, attack = 0.008 }) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + attack + dur);
    ramp(g, t, attack, dur, peak);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + attack + dur + 0.03);
    nodes.push(o);
  }

  function hiss(ctx, dest, nodes, buf, { t, dur, peak, type = "lowpass", freq, q = 0.7, attack = 0.01 }) {
    if (!buf) return;
    const s = ctx.createBufferSource();
    s.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    ramp(g, t, attack, dur, peak);
    s.connect(f).connect(g).connect(dest);
    s.start(t);
    s.stop(t + attack + dur + 0.04);
    nodes.push(s);
  }

  const arp = (ctx, dest, nodes, freqs, t, step, dur, peak, type = "sine") =>
    freqs.forEach((f, i) => tone(ctx, dest, nodes, { type, f1: f, t: t + i * step, dur, peak }));

  const recipes = {
    intro: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [523.25, 659.25, 783.99, 1046.5], t, 0.11, 0.45, 0.055);
      return { nodes, dur: 1.1 };
    },
    keypad: (ctx, d, t) => {
      const nodes = [];
      tone(ctx, d, nodes, { type: "sine", f1: 740, f2: 880, t, dur: 0.065, peak: 0.06 });
      return { nodes, dur: 0.12 };
    },
    error: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [330, 261.6], t, 0.12, 0.18, 0.065, "triangle");
      return { nodes, dur: 0.45 };
    },
    unlock: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [523.25, 659.25, 783.99, 1046.5, 1318.5], t, 0.08, 0.35, 0.07);
      return { nodes, dur: 1.0 };
    },
    click: (ctx, d, t) => {
      const nodes = [];
      tone(ctx, d, nodes, { f1: 680, f2: 540, t, dur: 0.065, peak: 0.065 });
      return { nodes, dur: 0.12 };
    },
    flap: (ctx, d, t) => {
      const nodes = [];
      tone(ctx, d, nodes, { type: "triangle", f1: 380, f2: 590, t, dur: 0.085, peak: 0.06 });
      return { nodes, dur: 0.14 };
    },
    score: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [784, 1047], t, 0.07, 0.09, 0.06);
      return { nodes, dur: 0.3 };
    },
    heart: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [523, 659, 784, 1047], t, 0.065, 0.16, 0.06);
      return { nodes, dur: 0.6 };
    },
    hit: (ctx, d, t, nz) => {
      const nodes = [];
      hiss(ctx, d, nodes, nz, { t, dur: 0.14, peak: 0.1, freq: 700 });
      tone(ctx, d, nodes, { f1: 190, f2: 75, t, dur: 0.18, peak: 0.09 });
      return { nodes, dur: 0.3 };
    },
    gameover: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [392, 330, 262], t, 0.16, 0.2, 0.06, "triangle");
      return { nodes, dur: 0.8 };
    },
    win: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [523, 659, 784, 1047, 1319], t, 0.095, 0.34, 0.06);
      return { nodes, dur: 1.2 };
    },
    transition: (ctx, d, t, nz) => {
      const nodes = [];
      hiss(ctx, d, nodes, nz, { t, dur: 0.38, peak: 0.03, type: "bandpass", freq: 1500, q: 0.6, attack: 0.14 });
      tone(ctx, d, nodes, { f1: 330, f2: 494, t, dur: 0.38, peak: 0.025, attack: 0.12 });
      return { nodes, dur: 0.65 };
    },
    flip: (ctx, d, t) => {
      const nodes = [];
      tone(ctx, d, nodes, { type: "triangle", f1: 920, f2: 700, t, dur: 0.05, peak: 0.045 });
      return { nodes, dur: 0.1 };
    },
    match: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [880, 1320], t, 0.08, 0.22, 0.055);
      return { nodes, dur: 0.5 };
    },
    seal: (ctx, d, t, nz) => {
      const nodes = [];
      tone(ctx, d, nodes, { f1: 160, f2: 95, t, dur: 0.14, peak: 0.085 });
      hiss(ctx, d, nodes, nz, { t, dur: 0.08, peak: 0.045, type: "highpass", freq: 2400 });
      return { nodes, dur: 0.3 };
    },
    paper: (ctx, d, t, nz) => {
      const nodes = [];
      hiss(ctx, d, nodes, nz, { t, dur: 0.6, peak: 0.028, type: "bandpass", freq: 2200, q: 0.8, attack: 0.2 });
      return { nodes, dur: 0.9 };
    },
    blow: (ctx, d, t, nz) => {
      const nodes = [];
      hiss(ctx, d, nodes, nz, { t, dur: 0.42, peak: 0.09, type: "bandpass", freq: 650, q: 0.5, attack: 0.06 });
      tone(ctx, d, nodes, { type: "sine", f1: 520, f2: 390, t: t + 0.08, dur: 0.22, peak: 0.04 });
      return { nodes, dur: 0.55 };
    },
    celebrate: (ctx, d, t) => {
      const nodes = [];
      arp(ctx, d, nodes, [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98], t, 0.085, 0.42, 0.065);
      return { nodes, dur: 1.3 };
    },
  };

  function makeNoiseBuffer(ctx) {
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    return buf;
  }

  class Manager {
    constructor() {
      const prefs = readPrefs();
      this.ctx = null;
      this.listeners = new Set();
      this.fg = new Set();
      this.resumeMusic = false;
      this.sfxActive = [];
      this.sfxLast = {};
      this.noise = null;
      this._chain = false;

      this.state = {
        unlocked: false,
        muted: !!prefs.muted,
        volume: typeof prefs.volume === "number" ? prefs.volume : 0.8,
        track: 0,
        playing: false,
        finished: false,
        time: 0,
        duration: 0,
        trackStatus: data.assets.music.map(() => "idle"),
        voice: { playing: false, time: 0, duration: 0, status: "idle" },
      };

      this.music = new Audio();
      this.music.preload = "metadata";
      this.voice = new Audio();
      this.voice.preload = "metadata";
      this.voice.src = data.assets.voice;

      this._bindMusic();
      this._bindVoice();
      this.loadTrack(0);
      this.video = document.createElement("video");
      this.video.id = "mem-video";
      this.video.src = data.assets.video;
      this.video.preload = "metadata";
      this.video.playsInline = true;
      this.video.setAttribute("playsinline", "");
      this.video.disablePictureInPicture = true;
      this.setVoice({ status: "loading" });
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    getSnapshot() {
      return this.state;
    }
    _emit() {
      this.listeners.forEach((fn) => {
        try { fn(this.state); } catch (e) { console.error(e); }
      });
    }
    set(patch) {
      this.state = Object.assign({}, this.state, patch);
      this._emit();
    }
    setVoice(patch) {
      this.set({ voice: Object.assign({}, this.state.voice, patch) });
    }
    setStatus(i, s) {
      const trackStatus = this.state.trackStatus.slice();
      trackStatus[i] = s;
      this.set({ trackStatus });
    }

    unlock() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            this.ctx = new AC();
            this.master = this.ctx.createGain();
            this.master.connect(this.ctx.destination);
            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.9;
            this.sfxGain.connect(this.master);
            this.noise = makeNoiseBuffer(this.ctx);

            // Connect MediaElementSource only over HTTP(S) so file:// never silences audio
            if (window.location.protocol.startsWith("http")) {
              try {
                this.musicAn = this._route(this.music, 64);
                this.voiceAn = this._route(this.voice, 128);
              } catch {
                this.musicAn = null;
                this.voiceAn = null;
              }
            }
          }
        } catch {
          this.ctx = null;
        }
        this.applyVolume();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.state.unlocked) this.set({ unlocked: true });
    }

    _route(el, fft) {
      const src = this.ctx.createMediaElementSource(el);
      const an = this.ctx.createAnalyser();
      an.fftSize = fft;
      an.smoothingTimeConstant = 0.78;
      src.connect(an);
      an.connect(this.master);
      return an;
    }

    applyVolume() {
      const { muted, volume } = this.state;
      const v = muted ? 0 : volume;
      if (this.ctx && this.master) {
        this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
      }
      this.music.volume = this.musicAn ? 1 : v;
      this.voice.volume = this.voiceAn ? 1 : v;
      this.music.muted = muted;
      this.voice.muted = muted;
    }

    setVolume(v) {
      const clamped = Math.max(0, Math.min(1, v));
      this.set({ volume: clamped, muted: clamped === 0 });
      this.applyVolume();
      writePrefs({ volume: this.state.volume, muted: this.state.muted });
    }

    toggleMute() {
      const nextMuted = !this.state.muted;
      const nextVol = !nextMuted && this.state.volume === 0 ? 0.65 : this.state.volume;
      this.set({ muted: nextMuted, volume: nextVol });
      this.applyVolume();
      writePrefs({ volume: this.state.volume, muted: this.state.muted });
    }

    sfx(name, { delay = 0 } = {}) {
      const c = this.ctx;
      const r = recipes[name];
      if (!c || !r || this.state.muted || c.state !== "running") return;
      const now = performance.now();
      if (now - (this.sfxLast[name] || 0) < (SFX_COOLDOWN[name] ?? 40)) return;
      this.sfxLast[name] = now;
      this.sfxActive = this.sfxActive.filter((a) => a.end > c.currentTime);
      if (this.sfxActive.length >= SFX_MAX_VOICES) return;
      const t0 = c.currentTime + delay + 0.005;
      const { nodes, dur } = r(c, this.sfxGain, t0, this.noise);
      this.sfxActive.push({ nodes, end: t0 + dur });
    }

    stopSfx() {
      this.sfxActive.forEach((a) =>
        a.nodes.forEach((n) => {
          try { n.stop(); } catch {}
        })
      );
      this.sfxActive = [];
    }

    // Dipanggil di dalam gesture ENTER: putar Song 01 dan "buka kunci" video (iOS)
    startStory() {
      const v = this.video;
      v.muted = true;
      v.play().then(() => {
        if (!v.isConnected) { v.pause(); v.currentTime = 0; }
      }).catch(() => {});
      if (this.state.track !== 0) this.loadTrack(0);
      this.play();
    }

    stopMusic() {
      this._chain = false;
      this.music.pause();
    }

    beginForeground(id) {
      this.fg.add(id);
      if (!this.music.paused) {
        // Ingat bahwa lagu sedang menyala, supaya bisa dinyalakan lagi nanti
        this.resumeMusic = true;
        this.music.pause();
      }
    }

    endForeground(id) {
      this.fg.delete(id);
      if (!this.fg.size && this.resumeMusic) {
        this.resumeMusic = false;
        this.music.play().catch(() => {});
      }
    }

    _bindMusic() {
      const m = this.music;
      m.addEventListener("loadedmetadata", () => {
        this.setStatus(this.state.track, "ready");
        this.set({ duration: m.duration || 0 });
      });
      m.addEventListener("timeupdate", () => this.set({ time: m.currentTime }));
      m.addEventListener("play", () => this.set({ playing: true, finished: false }));
      m.addEventListener("pause", () => {
        if (!m.ended) this.set({ playing: false });
      });
      m.addEventListener("error", () => {
        const i = this.state.track;
        this.setStatus(i, "missing");
        const chain = this.state.playing || this._chain;
        this.set({ playing: false, duration: 0, time: 0 });
        if (chain && i < LAST) {
          this._chain = true;
          this.loadTrack(i + 1);
          this.play();
        } else {
          this._chain = false;
        }
      });
      m.addEventListener("ended", () => {
        const i = this.state.track;
        if (i < LAST) {
          this._chain = true;
          this.loadTrack(i + 1);
          this.play();
        } else {
          this.set({ playing: false, finished: true, time: this.state.duration });
        }
      });
    }

    loadTrack(i) {
      this.set({ track: i, time: 0, duration: 0 });
      this.setStatus(i, "loading");
      this.music.src = data.assets.music[i];
      this.music.load();
    }

    play() {
      this.unlock();
      this.resumeMusic = false;
      return this.music
        .play()
        .then(() => { this._chain = false; })
        .catch(() => this.set({ playing: false }));
    }

    toggle() {
      if (this.state.playing) {
        this.music.pause();
        return;
      }
      if (this.state.finished) this.loadTrack(0);
      this.play();
    }

    goTo(i) {
      const was = this.state.playing || this._chain;
      this.loadTrack(Math.max(0, Math.min(LAST, i)));
      this.set({ finished: false });
      if (was) this.play();
    }

    next() {
      if (this.state.track < LAST) this.goTo(this.state.track + 1);
    }

    prev() {
      if (this.music.currentTime > 3) {
        this.music.currentTime = 0;
        this.set({ time: 0 });
        return;
      }
      if (this.state.track > 0) this.goTo(this.state.track - 1);
    }

    seek(t) {
      if (isFinite(this.music.duration)) {
        this.music.currentTime = t;
        this.set({ time: t });
      }
    }

    _bindVoice() {
      const v = this.voice;
      v.addEventListener("loadedmetadata", () => this.setVoice({ duration: v.duration || 0, status: "ready" }));
      v.addEventListener("timeupdate", () => this.setVoice({ time: v.currentTime }));
      v.addEventListener("play", () => {
        this.setVoice({ playing: true });
        this.beginForeground("voice");
      });
      v.addEventListener("pause", () => {
        this.setVoice({ playing: false });
        this.endForeground("voice");
      });
      v.addEventListener("ended", () => {
        this.setVoice({ playing: false, time: 0 });
        v.currentTime = 0;
        this.endForeground("voice");
      });
      v.addEventListener("error", () => this.setVoice({ status: "missing", playing: false }));
    }

    toggleVoice() {
      this.unlock();
      if (this.state.voice.playing) this.voice.pause();
      else this.voice.play().catch(() => this.setVoice({ playing: false }));
    }

    pauseVoice() {
      if (!this.voice.paused) this.voice.pause();
    }

    seekVoice(t) {
      if (isFinite(this.voice.duration)) {
        this.voice.currentTime = t;
        this.setVoice({ time: t });
      }
    }

    spectrum(out) {
      if (!this.musicAn || !this.state.playing) return false;
      this.musicAn.getByteFrequencyData(out);
      return true;
    }

    voiceLevel() {
      if (!this.state.voice.playing) return 0;
      if (!this.voiceAn) {
        return 0.35 + 0.35 * Math.abs(Math.sin(performance.now() * 0.006));
      }
      const buf = this._vbuf || (this._vbuf = new Uint8Array(this.voiceAn.frequencyBinCount));
      this.voiceAn.getByteFrequencyData(buf);
      let s = 0;
      for (let i = 0; i < 24; i++) s += buf[i];
      return Math.min(1, s / (24 * 150));
    }
  }

  return new Manager();
})();
