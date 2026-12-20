/* ==========================================================================
   js/audio.js — Zero-Dependency Web Audio SFX + Optional Browser TTS
   Unlocks cleanly on first user tap on Android tablets & desktop browsers.
   ========================================================================== */
(function (global) {
  'use strict';

  const MUTE_KEY = (global.UNIT_CONFIG?.storagePrefix || 'sm6_p37_') + 'muted';
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch (_) {}

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', vol = 0.14, delay = 0, freqEnd = null) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const SFX = {
    isMuted() { return muted; },
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (_) {}
      if (!muted) tone(523.25, 0.09, 'triangle', 0.1);
      return muted;
    },
    click() {
      tone(520, 0.055, 'triangle', 0.08, 0, 620);
    },
    tick() {
      tone(740, 0.035, 'square', 0.04, 0, 480);
    },
    flip() {
      tone(340, 0.08, 'sine', 0.09, 0, 580);
    },
    correct() {
      tone(523.25, 0.13, 'triangle', 0.14, 0);
      tone(659.25, 0.14, 'triangle', 0.14, 0.09);
      tone(783.99, 0.24, 'triangle', 0.15, 0.18);
    },
    plant() {
      tone(330, 0.09, 'sine', 0.12, 0, 440);
      tone(493.88, 0.12, 'triangle', 0.13, 0.08, 659.25);
      tone(880, 0.22, 'sine', 0.1, 0.18);
    },
    bonus() {
      tone(659.25, 0.1, 'triangle', 0.13, 0);
      tone(987.77, 0.18, 'triangle', 0.13, 0.08);
    },
    wrong() {
      tone(220, 0.16, 'sawtooth', 0.09, 0, 175);
      tone(170, 0.22, 'sawtooth', 0.08, 0.14, 130);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, i === 3 ? 0.45 : 0.16, 'triangle', 0.14, i * 0.11);
      });
    },
    speak(text, rate = 0.94) {
      if (muted || !('speechSynthesis' in global)) return false;
      try {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = rate;
        u.pitch = 1.02;
        const voices = global.speechSynthesis.getVoices();
        const en = voices.find((v) => /^en[-_](GB|US)/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
        if (en) u.voice = en;
        global.speechSynthesis.speak(u);
        return true;
      } catch (_) {
        return false;
      }
    }
  };

  global.SFX = SFX;
})(window);
