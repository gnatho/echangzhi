// Lightweight Web Audio API SFX + Browser Speech Synthesis (zero external files)
window.AudioFX = (function () {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.14, delay = 0) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function pop() { tone(520, 0.09, 'triangle', 0.12); }
  function flip() { tone(360, 0.06, 'sine', 0.09); tone(590, 0.08, 'triangle', 0.1, 0.04); }
  function healthy() { tone(440, 0.1, 'sine', 0.08); }
  function correct() {
    tone(523.25, 0.14, 'triangle', 0.14, 0);
    tone(659.25, 0.14, 'triangle', 0.14, 0.08);
    tone(783.99, 0.24, 'triangle', 0.15, 0.16);
  }
  function wrong() {
    tone(210, 0.16, 'sawtooth', 0.08, 0);
    tone(175, 0.22, 'sawtooth', 0.07, 0.11);
  }
  function fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => tone(n, i === 3 ? 0.42 : 0.14, 'triangle', 0.14, i * 0.09));
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/<[^>]+>/g, '').replace(/____/g, 'blank');
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'en-US';
    u.rate = 0.92;
    u.pitch = 1.02;
    window.speechSynthesis.speak(u);
  }

  return {
    setMuted(m) { muted = !!m; },
    isMuted() { return muted; },
    pop, flip, healthy, correct, wrong, fanfare, speak
  };
})();
