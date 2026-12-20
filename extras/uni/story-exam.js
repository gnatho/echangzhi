/* Uni — Story Exam engine.
   States: cover → loading → prep → speak → hiding → cover.
   Silent by design: no audio is created anywhere in this file. */

(function () {
    'use strict';

    var IMAGES = Array.isArray(window.STORY_IMAGES) ? window.STORY_IMAGES.slice() : [];
    var PREP_OPTIONS = [10, 15, 20, 30, 45];
    var TARGET_OPTIONS = [30, 45, 60, 90, 120, 180];
    var DEFAULTS = { prep: 15, target: 60 };
    var SETTINGS_KEY = 'uni.storyExam.settings.v1';
    var POOL_KEY = 'uni.storyExam.pool.v1';
    var RING_CIRC = 2 * Math.PI * 54;

    var cover = document.getElementById('cover');
    var coverCta = document.getElementById('coverCta');
    var coverLast = document.getElementById('coverLast');
    var coverMeta = document.getElementById('coverMeta');
    var exam = document.getElementById('exam');
    var storyImg = document.getElementById('storyImg');
    var ringProgress = document.getElementById('ringProgress');
    var ringSeconds = document.getElementById('ringSeconds');
    var ringUnit = document.getElementById('ringUnit');
    var railLabel = document.getElementById('railLabel');
    var realTimer = document.getElementById('realTimer');
    var railSub = document.getElementById('railSub');
    var actionBtn = document.getElementById('actionBtn');
    var skipBtn = document.getElementById('skipBtn');
    var settingsBtn = document.getElementById('settingsBtn');
    var fsBtn = document.getElementById('fsBtn');
    var settings = document.getElementById('settings');
    var prepChips = document.getElementById('prepChips');
    var targetChips = document.getElementById('targetChips');
    var deckStatus = document.getElementById('deckStatus');
    var resetDeckBtn = document.getElementById('resetDeckBtn');
    var closeSettingsBtn = document.getElementById('closeSettingsBtn');
    var doneSettingsBtn = document.getElementById('doneSettingsBtn');

    var appSettings = readSettings();
    var pool = readPool();

    var state = 'cover'; // cover | loading | prep | speak | hiding
    var prepDone = false;
    var prepEnd = 0;
    var speakStart = 0;
    var tickId = null;
    var overTarget = false;
    var lastResult = 0;
    var actionGuard = 0;

    /* ── Storage ─────────────────────────────────────────────────────────── */

    function readSettings() {
        var result = { prep: DEFAULTS.prep, target: DEFAULTS.target };
        try {
            var raw = JSON.parse(localStorage.getItem(SETTINGS_KEY));
            if (raw) {
                var prep = Number(raw.prep);
                var target = Number(raw.target);
                if (PREP_OPTIONS.indexOf(prep) !== -1) result.prep = prep;
                if (TARGET_OPTIONS.indexOf(target) !== -1) result.target = target;
            }
        } catch (e) {}
        return result;
    }

    function saveSettings() {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
        } catch (e) {}
    }

    function readPool() {
        try {
            var raw = JSON.parse(localStorage.getItem(POOL_KEY));
            if (raw && Array.isArray(raw.used)) {
                return {
                    used: raw.used.filter(function (id) { return IMAGES.indexOf(id) !== -1; }),
                    last: typeof raw.last === 'string' ? raw.last : null
                };
            }
        } catch (e) {}
        return { used: [], last: null };
    }

    function savePool() {
        try {
            localStorage.setItem(POOL_KEY, JSON.stringify(pool));
        } catch (e) {}
    }

    /* ── Helpers ─────────────────────────────────────────────────────────── */

    function fmt(totalSeconds) {
        var s = Math.max(0, Math.round(totalSeconds));
        var m = Math.floor(s / 60);
        var rest = s % 60;
        return m + ':' + (rest < 10 ? '0' : '') + rest;
    }

    function setPhase(phase) {
        exam.classList.remove('is-prep', 'is-speak', 'is-done');
        if (phase) exam.classList.add(phase);
    }

    function setRing(fraction) {
        if (fraction < 0) fraction = 0;
        if (fraction > 1) fraction = 1;
        ringProgress.style.strokeDashoffset = (RING_CIRC * (1 - fraction)).toFixed(2);
        // Hides the round line-cap dot when the ring is completely empty.
        ringProgress.style.opacity = fraction > 0.0001 ? '1' : '0';
    }

    function stopTicking() {
        if (tickId) {
            clearInterval(tickId);
            tickId = null;
        }
    }

    function startTicking() {
        stopTicking();
        tickId = setInterval(tick, 100);
    }

    function guardAction() {
        actionGuard = Date.now() + 450;
    }

    /* ── Cover ───────────────────────────────────────────────────────────── */

    function updateCover() {
        coverCta.textContent = lastResult > 0
            ? 'Tap anywhere for the next student'
            : 'Tap anywhere to reveal a story';
        coverMeta.textContent = appSettings.prep + ' s to look · ' + fmt(appSettings.target) + ' to speak';
        coverLast.textContent = lastResult > 0
            ? 'Last student spoke ' + fmt(lastResult) + ' — target ' + fmt(appSettings.target) + '.'
            : '';
    }

    function updateChips() {
        prepChips.querySelectorAll('.chip').forEach(function (btn) {
            var on = Number(btn.dataset.value) === appSettings.prep;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        targetChips.querySelectorAll('.chip').forEach(function (btn) {
            var on = Number(btn.dataset.value) === appSettings.target;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    }

    function updateDeckStatus() {
        var used = pool.used.filter(function (id) { return IMAGES.indexOf(id) !== -1; }).length;
        if (IMAGES.length === 0) {
            deckStatus.textContent = 'No story images found';
        } else if (used >= IMAGES.length) {
            deckStatus.textContent = 'All ' + IMAGES.length + ' stories used — the next story reshuffles';
        } else {
            deckStatus.textContent = used + ' of ' + IMAGES.length + ' stories used';
        }
    }

    /* ── Story selection ─────────────────────────────────────────────────── */

    function pickStory() {
        if (IMAGES.length === 0) return null;
        var used = pool.used.filter(function (id) { return IMAGES.indexOf(id) !== -1; });
        var unused = IMAGES.filter(function (id) { return used.indexOf(id) === -1; });
        if (unused.length === 0) {
            // Full round finished: reshuffle everything, but never repeat the
            // story the students have just seen.
            used = [];
            unused = IMAGES.slice();
        }
        var candidates = unused;
        if (candidates.length > 1 && pool.last) {
            var withoutLast = candidates.filter(function (id) { return id !== pool.last; });
            if (withoutLast.length) candidates = withoutLast;
        }
        var id = candidates[Math.floor(Math.random() * candidates.length)];
        used.push(id);
        pool.used = used;
        pool.last = id;
        savePool();
        return id;
    }

    function startStory() {
        if (state !== 'cover' || IMAGES.length === 0) return;
        state = 'loading';
        var id = pickStory();
        if (!id) {
            state = 'cover';
            return;
        }
        storyImg.src = 'story-images/' + id;

        var revealed = false;
        var reveal = function () {
            if (revealed || state !== 'loading') return;
            revealed = true;
            cover.hidden = true;
            exam.hidden = false;
            document.body.classList.add('is-exam');
            settingsBtn.hidden = true;
            exam.classList.remove('revealed');
            void exam.offsetWidth;
            requestAnimationFrame(function () {
                exam.classList.add('revealed');
            });
            startPrep();
        };

        if (typeof storyImg.decode === 'function') {
            storyImg.decode().then(reveal).catch(reveal);
        } else {
            storyImg.onload = reveal;
            storyImg.onerror = reveal;
        }
    }

    /* ── Prep countdown ──────────────────────────────────────────────────── */

    function startPrep() {
        prepDone = false;
        overTarget = false;
        state = 'prep';
        prepEnd = performance.now() + appSettings.prep * 1000;

        setPhase('is-prep');
        ringUnit.textContent = 'seconds';
        ringSeconds.textContent = String(appSettings.prep);
        railLabel.textContent = 'Look at the pictures';
        railSub.textContent = 'You have ' + appSettings.prep + ' seconds';
        realTimer.style.visibility = 'hidden';
        realTimer.textContent = '0:00';

        actionBtn.hidden = true;
        actionBtn.classList.remove('is-finish');
        actionBtn.textContent = 'Start speaking';
        skipBtn.hidden = false;

        renderPrep(appSettings.prep * 1000);
        startTicking();
    }

    function renderPrep(leftMs) {
        var total = appSettings.prep * 1000;
        var fraction = total > 0 ? leftMs / total : 0;
        setRing(fraction);
        ringSeconds.textContent = String(Math.ceil(leftMs / 1000));
    }

    function prepComplete() {
        prepDone = true;
        ringSeconds.textContent = '0';
        railLabel.textContent = 'Ready to speak';
        railSub.textContent = 'Press the button when the student starts';
        skipBtn.hidden = true;
        actionBtn.hidden = false;
        actionBtn.classList.remove('is-finish');
        actionBtn.textContent = 'Start speaking';
        guardAction();
    }

    /* ── Speaking count-up ───────────────────────────────────────────────── */

    function startSpeaking() {
        if (state !== 'prep' || !prepDone) return;
        state = 'speak';
        speakStart = performance.now();
        overTarget = false;

        setPhase('is-speak');
        realTimer.style.visibility = 'visible';
        realTimer.textContent = '0:00';
        railLabel.textContent = 'Speaking';
        railSub.textContent = 'Target ' + fmt(appSettings.target);
        actionBtn.textContent = 'Finish';
        actionBtn.classList.add('is-finish');
        guardAction();
        startTicking();
    }

    function renderSpeak(elapsedMs) {
        var seconds = Math.floor(elapsedMs / 1000);
        var target = appSettings.target;
        var fraction = target > 0 ? Math.min(elapsedMs / (target * 1000), 1) : 1;

        setRing(fraction);
        ringSeconds.textContent = String(seconds);
        realTimer.textContent = fmt(seconds);

        if (seconds >= target) {
            if (!overTarget) {
                overTarget = true;
                setPhase('is-done');
                railLabel.textContent = 'Target reached';
            }
            var over = seconds - target;
            railSub.textContent = over > 0
                ? '+' + over + ' s past target · keep going'
                : 'Keep going — press Finish when ready';
        }
    }

    function tick() {
        var now = performance.now();
        if (state === 'prep') {
            var left = Math.max(0, prepEnd - now);
            renderPrep(left);
            if (left <= 0) {
                stopTicking();
                prepComplete();
            }
        } else if (state === 'speak') {
            renderSpeak(Math.max(0, now - speakStart));
        }
    }

    function finishSpeaking() {
        if (state !== 'speak') return;
        lastResult = Math.max(0, Math.floor((performance.now() - speakStart) / 1000));
        state = 'hiding';
        stopTicking();

        exam.classList.remove('revealed');
        document.body.classList.remove('is-exam');
        updateCover();
        updateDeckStatus();

        window.setTimeout(function () {
            if (state !== 'hiding') return;
            exam.hidden = true;
            setPhase(null);
            cover.hidden = false;
            settingsBtn.hidden = false;
            state = 'cover';
        }, 200);
    }

    /* ── Controls ────────────────────────────────────────────────────────── */

    cover.addEventListener('click', startStory);

    actionBtn.addEventListener('click', function () {
        if (Date.now() < actionGuard) return;
        if (state === 'prep') {
            startSpeaking();
        } else if (state === 'speak') {
            finishSpeaking();
        }
    });

    skipBtn.addEventListener('click', function () {
        if (state !== 'prep' || prepDone) return;
        stopTicking();
        prepDone = true;
        setRing(0);
        ringSeconds.textContent = '0';
        prepComplete();
    });

    settingsBtn.addEventListener('click', openSettings);
    closeSettingsBtn.addEventListener('click', closeSettings);
    doneSettingsBtn.addEventListener('click', closeSettings);

    settings.addEventListener('click', function (event) {
        if (event.target === settings) closeSettings();
    });

    prepChips.addEventListener('click', function (event) {
        var btn = event.target.closest('.chip');
        if (!btn) return;
        appSettings.prep = Number(btn.dataset.value);
        saveSettings();
        updateChips();
        updateCover();
    });

    targetChips.addEventListener('click', function (event) {
        var btn = event.target.closest('.chip');
        if (!btn) return;
        appSettings.target = Number(btn.dataset.value);
        saveSettings();
        updateChips();
        updateCover();
    });

    resetDeckBtn.addEventListener('click', function () {
        pool = { used: [], last: null };
        savePool();
        updateDeckStatus();
    });

    fsBtn.addEventListener('click', function () {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(function () {});
        } else {
            document.exitFullscreen();
        }
    });

    function openSettings() {
        if (state !== 'cover') return;
        updateChips();
        updateDeckStatus();
        settings.hidden = false;
        closeSettingsBtn.focus({ preventScroll: true });
    }

    function closeSettings() {
        settings.hidden = true;
    }

    /* ── Keyboard shortcuts (desktop convenience) ────────────────────────── */

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            if (!settings.hidden) {
                closeSettings();
                event.preventDefault();
            }
            return;
        }
        if (!settings.hidden) return;

        if (event.code === 'Space' || event.key === 'Enter') {
            var tag = event.target && event.target.tagName;
            if (tag === 'BUTTON' || tag === 'A') return;
            if (state === 'cover') {
                event.preventDefault();
                startStory();
            } else if (state === 'prep' && prepDone && Date.now() >= actionGuard) {
                event.preventDefault();
                startSpeaking();
            }
        }
    });

    /* ── Init ────────────────────────────────────────────────────────────── */

    if (IMAGES.length === 0) {
        coverCta.textContent = 'No story images found';
        coverMeta.textContent = 'Run scripts/compress_story_images.py to build the set';
        settingsBtn.hidden = true;
    }

    updateChips();
    updateDeckStatus();
    updateCover();
})();
