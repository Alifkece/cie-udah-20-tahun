// ============================================================================
//  CUSTOM SVG ICONS, STORYBOOK ORNAMENTS, CAKE & CANDLES ARTWORK
// ============================================================================
window.StoryIcons = (() => {
  const attrs = (size, extra = "") =>
    `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${extra}`;

  const icons = {
    chevronLeft: (s = 20) => `<svg ${attrs(s)}><path d="M15 5l-7 7 7 7"/></svg>`,
    chevronRight: (s = 20) => `<svg ${attrs(s)}><path d="M9 5l7 7-7 7"/></svg>`,
    play: (s = 22) => `<svg ${attrs(s)} fill="currentColor" stroke="none"><path d="M8 5.2v13.6a.6.6 0 0 0 .9.5l11-6.8a.6.6 0 0 0 0-1L8.9 4.7a.6.6 0 0 0-.9.5z"/></svg>`,
    pause: (s = 22) => `<svg ${attrs(s)} fill="currentColor" stroke="none"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>`,
    skipPrev: (s = 20) => `<svg ${attrs(s)} fill="currentColor" stroke="none"><rect x="5" y="5" width="2.4" height="14" rx="1.2"/><path d="M19 5.6v12.8a.5.5 0 0 1-.8.4l-9-6.4a.5.5 0 0 1 0-.8l9-6.4a.5.5 0 0 1 .8.4z"/></svg>`,
    skipNext: (s = 20) => `<svg ${attrs(s)} fill="currentColor" stroke="none"><rect x="16.6" y="5" width="2.4" height="14" rx="1.2"/><path d="M5 5.6v12.8a.5.5 0 0 0 .8.4l9-6.4a.5.5 0 0 0 0-.8l-9-6.4a.5.5 0 0 0-.8.4z"/></svg>`,
    volume: (s = 20) => `<svg ${attrs(s)}><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>`,
    volumeOff: (s = 20) => `<svg ${attrs(s)}><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>`,
    close: (s = 20) => `<svg ${attrs(s)}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
    replay: (s = 18) => `<svg ${attrs(s)}><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5v4.6h4.6"/></svg>`,
    expand: (s = 18) => `<svg ${attrs(s)}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
    compress: (s = 18) => `<svg ${attrs(s)}><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>`,
    check: (s = 22) => `<svg ${attrs(s)}><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
    film: (s = 36) => `<svg ${attrs(s)} stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>`,
    note: (s = 18) => `<svg ${attrs(s)}><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>`,
    mic: (s = 18) => `<svg ${attrs(s)}><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>`,
    picture: (s = 32) => `<svg ${attrs(s)} stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M3.5 18l5.5-5 4 3.5 3-2.5 4.5 4"/></svg>`,
    heart: (s = 18, filled = true) =>
      `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.5S3.5 15 3.5 9.2A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.5 2C20.5 15 12 20.5 12 20.5z"/></svg>`,
    star: (s = 16) =>
      `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M12 1.5l2.3 8.2 8.2 2.3-8.2 2.3L12 22.5l-2.3-8.2L1.5 12l8.2-2.3z"/></svg>`,
    flower: (s = 22) =>
      `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <g fill="#EFAFC5" stroke="#87536C" stroke-width="1.2">
          <circle cx="16" cy="8" r="4.5"/>
          <circle cx="23.5" cy="13.5" r="4.5"/>
          <circle cx="20.8" cy="22.5" r="4.5"/>
          <circle cx="11.2" cy="22.5" r="4.5"/>
          <circle cx="8.5" cy="13.5" r="4.5"/>
        </g>
        <circle cx="16" cy="16" r="4" fill="#FFF5E9" stroke="#D982A5" stroke-width="1.3"/>
      </svg>`,
    ornament: (w = 150) =>
      `<svg class="ornament" width="${w}" height="18" viewBox="0 0 160 18" aria-hidden="true" focusable="false">
        <path d="M4 9h56M100 9h56" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
        <path d="M80 2l2.1 5.2L87.5 9l-5.4 1.8L80 16l-2.1-5.2L72.5 9l5.4-1.8z" fill="currentColor"/>
        <circle cx="66" cy="9" r="1.8" fill="currentColor" opacity=".75"/>
        <circle cx="94" cy="9" r="1.8" fill="currentColor" opacity=".75"/>
      </svg>`,
    crown: (s = 44) =>
      `<svg width="${s}" height="${Math.round(s * 0.65)}" viewBox="0 0 64 42" aria-hidden="true" focusable="false">
        <path d="M8 34L4 12l16 11 12-17 12 17 16-11-4 22z" fill="#F7D4C5" stroke="#87536C" stroke-width="2" stroke-linejoin="round"/>
        <rect x="8" y="33" width="48" height="5" rx="2.5" fill="#EFAFC5" stroke="#87536C" stroke-width="1.8"/>
        <circle cx="4" cy="10" r="2.6" fill="#D982A5"/>
        <circle cx="32" cy="4" r="3" fill="#D982A5"/>
        <circle cx="60" cy="10" r="2.6" fill="#D982A5"/>
      </svg>`,
  };

  // Memory match card motifs (6 pairs)
  const motifs = [
    `<path d="M24 5.5l5.2 11.6 12.6 1.4-9.4 8.5 2.7 12.4L24 33l-11.1 6.4 2.7-12.4-9.4-8.5 12.6-1.4z"/>`,
    `<path d="M31.5 33.5A15 15 0 0 1 16 8.2a15 15 0 1 0 15.5 25.3z"/>`,
    `<path d="M24 39S9 29.6 9 19.4a7.8 7.8 0 0 1 15-3.3 7.8 7.8 0 0 1 15 3.3C39 29.6 24 39 24 39z"/>`,
    `<g><path d="M19 33V13l16-4v20"/><circle cx="14.5" cy="33" r="4.5"/><circle cx="30.5" cy="29" r="4.5"/></g>`,
    `<g><circle cx="15" cy="24" r="7.5"/><path d="M22.5 24H41M35 24v6M41 24v5"/></g>`,
    `<g><rect x="6" y="14" width="36" height="24" rx="4"/><circle cx="24" cy="26" r="7"/><path d="M17 14l2-5h10l2 5"/></g>`,
  ];
  const motifNames = ["Star", "Crescent Moon", "Heart", "Music Note", "Magic Key", "Storybook Camera"];

  // Wax seal SVG for Page 11
  const sealPath = (() => {
    const pts = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const r = 29 + Math.sin(a * 12) * 1.7 + Math.sin(a * 5 + 1) * 0.9;
      pts.push(`${i ? "L" : "M"}${(32 + Math.cos(a) * r).toFixed(2)} ${(32 + Math.sin(a) * r).toFixed(2)}`);
    }
    return pts.join("") + "Z";
  })();

  function sealSvg() {
    return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="pastelSealG" cx="35%" cy="30%" r="80%">
          <stop offset="0" stop-color="#F7D4C5"/>
          <stop offset=".55" stop-color="#EFAFC5"/>
          <stop offset="1" stop-color="#D982A5"/>
        </radialGradient>
      </defs>
      <path d="${sealPath}" fill="url(#pastelSealG)" stroke="#87536C" stroke-width="1"/>
      <circle cx="32" cy="32" r="21" fill="none" stroke="rgba(255,252,248,.75)" stroke-width="1.2"/>
      <circle cx="32" cy="32" r="18" fill="none" stroke="rgba(135,83,108,.35)" stroke-width=".8"/>
      <path d="M32 16l3.2 9.5 10 3.2-10 3.2L32 41.4l-3.2-9.5-10-3.2 10-3.2z" fill="#FFF5E9" stroke="#87536C" stroke-width=".8"/>
    </svg>`;
  }

  return { icons, motifs, motifNames, sealSvg };
})();
