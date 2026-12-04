(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DuelSFX = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ctx = null;
  var enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay, slideTo) {
    var ac = ensureContext();
    if (!ac) return;
    var now = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function setEnabled(val) {
    enabled = !!val;
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function unlock() {
    ensureContext();
  }

  function countdownTick(step) {
    if (step === 0) {
      // "GO!" bright chord
      playTone(523.25, 0.18, 'triangle', 0.14, 0);
      playTone(659.25, 0.22, 'triangle', 0.14, 0.04);
      playTone(783.99, 0.28, 'triangle', 0.14, 0.08);
    } else {
      playTone(440, 0.11, 'sine', 0.1, 0);
    }
  }

  function attack(powered, guarded) {
    if (powered) {
      playTone(320, 0.18, 'triangle', 0.16, 0, 880);
      playTone(587.33, 0.16, 'sine', 0.14, 0.07, 1046.5);
      playTone(783.99, 0.24, 'triangle', 0.13, 0.13);
    } else {
      playTone(340, 0.14, 'triangle', 0.14, 0, 740);
      playTone(587.33, 0.16, 'sine', 0.12, 0.06);
    }
    if (guarded) {
      playTone(987.77, 0.18, 'sine', 0.08, 0.12, 783.99);
    }
  }

  function oops() {
    playTone(310, 0.14, 'sine', 0.11, 0, 210);
    playTone(220, 0.16, 'sine', 0.09, 0.1, 165);
  }

  function comboReady() {
    playTone(523.25, 0.12, 'triangle', 0.14, 0);
    playTone(659.25, 0.12, 'triangle', 0.14, 0.08);
    playTone(783.99, 0.14, 'triangle', 0.14, 0.16);
    playTone(1046.5, 0.32, 'triangle', 0.16, 0.24);
  }

  function hint() {
    playTone(660, 0.1, 'sine', 0.1, 0);
    playTone(880, 0.16, 'sine', 0.1, 0.07);
  }

  function reveal() {
    playTone(523.25, 0.1, 'sine', 0.08, 0);
  }

  function victory() {
    var notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    var times = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], i === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.14, times[i]);
    }
  }

  return {
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    unlock: unlock,
    countdownTick: countdownTick,
    attack: attack,
    oops: oops,
    comboReady: comboReady,
    hint: hint,
    reveal: reveal,
    victory: victory
  };
}));
