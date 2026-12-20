/* Uni — classroom countdown clock.
   Time is derived from performance.now() so background-tab throttling
   cannot make the clock drift. */

(function () {
    'use strict';

    var CIRC = 2 * Math.PI * 54;
    var TOTAL_KEY = 'uni.countdown.total.v1';
    var SOUND_KEY = 'uni.countdown.sound.v1';
    var DEFAULT_TOTAL = 180;

    var ring = document.getElementById('cdRing');
    var progress = document.getElementById('cdProgress');
    var timeEl = document.getElementById('cdTime');
    var labelEl = document.getElementById('cdLabel');
    var startBtn = document.getElementById('startBtn');
    var resetBtn = document.getElementById('resetBtn');
    var presets = document.getElementById('presets');
    var soundBtn = document.getElementById('soundBtn');

    var totalSec = readNumber(TOTAL_KEY, DEFAULT_TOTAL);
    var remainingMs = totalSec * 1000;
    var endAt = 0;
    var running = false;
    var tickId = null;
    var audioCtx = null;
    var soundOn = readSound();

    function readNumber(key, fallback) {
        try {
            var value = Number(localStorage.getItem(key));
            if (isFinite(value) && value >= 30 && value <= 3600) return value;
        } catch (e) {}
        return fallback;
    }

    function readSound() {
        try {
            return localStorage.getItem(SOUND_KEY) !== 'off';
        } catch (e) {
            return true;
        }
    }

    function save(key, value) {
        try { localStorage.setItem(key, String(value)); } catch (e) {}
    }

    function fmt(seconds) {
        var s = Math.max(0, Math.ceil(seconds));
        var m = Math.floor(s / 60);
        var rest = s % 60;
        return m + ':' + (rest < 10 ? '0' : '') + rest;
    }

    function render() {
        var left = running ? Math.max(0, endAt - performance.now()) : remainingMs;
        var secLeft = Math.ceil(left / 1000);
        var fraction = totalSec > 0 ? left / (totalSec * 1000) : 0;
        if (fraction < 0) fraction = 0;
        if (fraction > 1) fraction = 1;

        progress.style.strokeDashoffset = (CIRC * (1 - fraction)).toFixed(2);
        timeEl.textContent = fmt(left / 1000);

        ring.classList.toggle('is-warning', left > 0 && left <= 10000);
        ring.classList.toggle('is-up', left <= 0);

        if (left <= 0) {
            labelEl.textContent = "time's up";
        } else if (running) {
            labelEl.textContent = 'running';
        } else if (remainingMs < totalSec * 1000) {
            labelEl.textContent = 'paused';
        } else {
            labelEl.textContent = 'ready';
        }

        startBtn.classList.toggle('is-running', running);
        if (running) {
            startBtn.textContent = 'Pause';
        } else if (left <= 0) {
            startBtn.textContent = 'Start again';
        } else if (remainingMs < totalSec * 1000) {
            startBtn.textContent = 'Resume';
        } else {
            startBtn.textContent = 'Start';
        }

        presets.querySelectorAll('.preset').forEach(function (btn) {
            btn.classList.toggle('active', Number(btn.dataset.min) * 60 === totalSec);
        });
    }

    function stopTicking() {
        if (tickId) {
            clearInterval(tickId);
            tickId = null;
        }
    }

    function tick() {
        if (!running) return;
        var left = endAt - performance.now();
        if (left <= 0) {
            remainingMs = 0;
            running = false;
            stopTicking();
            render();
            timeUp();
            return;
        }
        render();
    }

    function ensureAudio() {
        if (!audioCtx) {
            try {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                audioCtx = null;
            }
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(function () {});
        }
    }

    function timeUp() {
        if (!soundOn) return;
        ensureAudio();
        if (!audioCtx) return;
        try {
            var now = audioCtx.currentTime;
            [660, 880].forEach(function (freq, index) {
                var osc = audioCtx.createOscillator();
                var gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                var at = now + index * 0.22;
                gain.gain.setValueAtTime(0.0001, at);
                gain.gain.exponentialRampToValueAtTime(0.09, at + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
                osc.start(at);
                osc.stop(at + 0.24);
            });
        } catch (e) {}
    }

    function start() {
        if (running) {
            pause();
            return;
        }
        ensureAudio();
        if (remainingMs <= 0) remainingMs = totalSec * 1000;
        endAt = performance.now() + remainingMs;
        running = true;
        stopTicking();
        tickId = setInterval(tick, 100);
        render();
    }

    function pause() {
        if (!running) return;
        remainingMs = Math.max(0, endAt - performance.now());
        running = false;
        stopTicking();
        render();
    }

    function reset() {
        running = false;
        stopTicking();
        remainingMs = totalSec * 1000;
        render();
    }

    function setTotal(seconds) {
        totalSec = Math.max(30, Math.min(3600, Math.round(seconds)));
        running = false;
        stopTicking();
        remainingMs = totalSec * 1000;
        save(TOTAL_KEY, totalSec);
        render();
    }

    presets.addEventListener('click', function (event) {
        var btn = event.target.closest('.preset');
        if (!btn) return;
        setTotal(Number(btn.dataset.min) * 60);
    });

    document.querySelectorAll('.chip-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (running) pause();
            var delta = Number(btn.dataset.delta) * 1000;
            var next = Math.max(30000, Math.min(3600000, remainingMs + delta));
            remainingMs = next;
            totalSec = Math.max(30, Math.min(3600, Math.ceil(next / 1000)));
            save(TOTAL_KEY, totalSec);
            render();
        });
    });

    startBtn.addEventListener('click', start);
    resetBtn.addEventListener('click', reset);

    soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        save(SOUND_KEY, soundOn ? 'on' : 'off');
        soundBtn.textContent = soundOn ? '🔊' : '🔇';
        soundBtn.setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off');
        soundBtn.title = soundOn ? 'Sound on' : 'Sound off';
        if (soundOn) {
            ensureAudio();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === ' ' || event.key === 'Spacebar') {
            if (event.target && event.target.tagName === 'BUTTON') return;
            event.preventDefault();
            start();
        } else if (event.key === 'r' || event.key === 'R') {
            reset();
        }
    });

    window.toggleFullscreen = function () {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(function () {});
        } else {
            document.exitFullscreen();
        }
    };

    soundBtn.textContent = soundOn ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off');
    soundBtn.title = soundOn ? 'Sound on' : 'Sound off';

    render();
})();
