// ============================================================================
//  KAWAII PASTEL PIN CALCULATOR GATEWAY & FULLSCREEN TRANSITION
//  - PIN: 1720 (max 4 digits)
//  - Supports onscreen keypad + physical keyboard (0-9, Backspace, Escape, Enter)
//  - Requests Fullscreen API on unlock with graceful full-viewport fallback
// ============================================================================
window.StoryCalculator = (() => {
  const data = window.StoryData;
  const audio = window.StoryAudio;
  const anim = window.StoryAnimations;

  const gateEl = document.getElementById("pin-gate");
  const shellEl = document.getElementById("calc-shell");
  const screenEl = document.getElementById("calc-screen");
  const digitsEl = document.getElementById("calc-digits");
  const statusEl = document.getElementById("calc-status");
  const keypadEl = document.getElementById("calc-keypad");
  const enterBtn = document.getElementById("calc-enter-btn");

  let code = "";
  let unlocked = false;
  let busy = false;
  let onUnlockCallback = null;

  function renderDisplay() {
    const slots = [];
    for (let i = 0; i < 4; i++) {
      if (i < code.length) {
        slots.push(`<span class="digit-slot filled">${code[i]}</span>`);
      } else {
        slots.push(`<span class="digit-slot empty">•</span>`);
      }
    }
    digitsEl.innerHTML = slots.join("");
    enterBtn.classList.toggle("is-ready", code.length === 4);
  }

  function setStatus(text, tone = "neutral") {
    statusEl.textContent = text;
    screenEl.dataset.tone = tone;
  }

  function pressKeyVisual(selector) {
    const btn = keypadEl.querySelector(selector);
    if (!btn) return;
    btn.classList.add("is-pressed");
    setTimeout(() => btn.classList.remove("is-pressed"), 140);
  }

  function inputDigit(d) {
    if (unlocked || busy) return;
    audio.unlock();
    if (code.length >= 4) {
      audio.sfx("click");
      shellEl.classList.remove("nudge");
      void shellEl.offsetWidth;
      shellEl.classList.add("nudge");
      setStatus("Max 4 digits — press ENTER ✨", "neutral");
      return;
    }
    code += String(d);
    audio.sfx("keypad");
    renderDisplay();
    if (code.length === 4) {
      setStatus("4 digits ready — press ENTER ♡", "ready");
    } else {
      setStatus(`Entered ${code.length} of 4 digits`, "neutral");
    }
  }

  function deleteDigit() {
    if (unlocked || busy) return;
    audio.unlock();
    audio.sfx("click");
    if (!code.length) {
      setStatus("Display is already empty", "neutral");
      return;
    }
    code = code.slice(0, -1);
    renderDisplay();
    setStatus(code.length ? `Entered ${code.length} of 4 digits` : "Tap numbers & press ENTER", "neutral");
  }

  function clearAll() {
    if (unlocked || busy) return;
    audio.unlock();
    audio.sfx("click");
    code = "";
    renderDisplay();
    setStatus("Cleared — enter 4-digit passcode", "neutral");
  }

  function requestSafeFullscreen() {
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().catch(() => {});
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        }
      }
    } catch {
      // Graceful fallback: full-viewport CSS layout remains active
    }
  }

  function verifyPin() {
    if (unlocked || busy) return;
    audio.unlock();

    if (code.length < 4) {
      audio.sfx("error");
      shellEl.classList.remove("shake");
      void shellEl.offsetWidth;
      shellEl.classList.add("shake");
      setStatus("Please enter all 4 digits first!", "error");
      return;
    }

    if (code !== data.pinCode) {
      busy = true;
      audio.sfx("error");
      shellEl.classList.remove("shake");
      void shellEl.offsetWidth;
      shellEl.classList.add("shake");
      setStatus("Oops! Wrong magic code — try again ✨", "error");
      setTimeout(() => {
        code = "";
        renderDisplay();
        setStatus("Hint: Special birthday date & age ♡", "neutral");
        busy = false;
      }, 950);
      return;
    }

    // PIN CORRECT (1720)!
    unlocked = true;
    audio.startStory();
    busy = true;
    audio.sfx("unlock");
    setStatus("Unlocked! Welcome, Dedee Araaa ♡", "success");
    shellEl.classList.add("is-unlocked");

    // Request browser Fullscreen API within user gesture
    requestSafeFullscreen();

    // Confetti & star burst from calculator center
    const rect = shellEl.getBoundingClientRect();
    anim.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.4, 75);

    setTimeout(() => {
      gateEl.classList.add("is-opening");
      gateEl.setAttribute("aria-hidden", "true");
      if (typeof onUnlockCallback === "function") {
        onUnlockCallback();
      }
      setTimeout(() => {
        if (document.activeElement && gateEl.contains(document.activeElement)) {
          document.activeElement.blur();
        }
        gateEl.classList.add("is-hidden");
        gateEl.setAttribute("aria-hidden", "true");
        busy = false;
      }, 900);
    }, 550);
  }

  function handleKeypadClick(e) {
    const btn = e.target.closest(".calc-key");
    if (!btn) return;
    const digit = btn.dataset.digit;
    const action = btn.dataset.action;
    if (digit !== undefined) inputDigit(digit);
    else if (action === "del") deleteDigit();
    else if (action === "ac") clearAll();
    else if (action === "enter") verifyPin();
  }

  function handleKeydown(e) {
    if (unlocked) return;
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      pressKeyVisual(`[data-digit="${e.key}"]`);
      inputDigit(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      pressKeyVisual(`[data-action="del"]`);
      deleteDigit();
    } else if (e.key === "Escape" || e.key === "Delete") {
      e.preventDefault();
      pressKeyVisual(`[data-action="ac"]`);
      clearAll();
    } else if (e.key === "Enter" || e.code === "NumpadEnter") {
      e.preventDefault();
      pressKeyVisual(`[data-action="enter"]`);
      verifyPin();
    }
  }

  function init(onUnlock) {
    onUnlockCallback = onUnlock;
    renderDisplay();
    keypadEl.addEventListener("click", handleKeypadClick);
    window.addEventListener("keydown", handleKeydown);
  }

  return { init };
})();
