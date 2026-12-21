/* Uni — Story Exam engine.
   States: cover → loading → prep → speak → hiding → cover.
   Cover is a story picker: 43 numbered buttons around a central Random button.
   Number → story mapping is shuffled once per browser session (sessionStorage),
   so it stays fixed for the whole exam session and changes after closing the
   browser. Within a session every story can be used only once.
   Silent by design: no audio is created anywhere in this file. */

(function () {
    'use strict';

    var IMAGES = Array.isArray(window.STORY_IMAGES) ? window.STORY_IMAGES.slice() : [];
    var PREP_OPTIONS = [10, 15, 20, 30, 45];
    var TARGET_OPTIONS = [30, 45, 60, 90, 120, 180];
    var DEFAULTS = { prep: 15, target: 60 };
    var SETTINGS_KEY = 'uni.storyExam.settings.v1';
    var SESSION_KEY = 'uni.storyExam.session.v1';
    var LEGACY_POOL_KEY = 'uni.storyExam.pool.v1';
    var RING_CIRC = 2 * Math.PI * 54;
    var ARC_SAMPLES = 720;

    var cover = document.getElementById('cover');
    var coverCta = document.getElementById('coverCta');
    var coverLast = document.getElementById('coverLast');
    var coverMeta = document.getElementById('coverMeta');
    var orbit = document.getElementById('orbit');
    var orbitTrack = document.getElementById('orbitTrack');
    var orbitTrackInner = document.getElementById('orbitTrackInner');
    var storyNumbers = document.getElementById('storyNumbers');
    var randomBtn = document.getElementById('randomBtn');
    var orbitLoader = document.getElementById('orbitLoader');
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
    var resetBtn = document.getElementById('resetBtn');
    var settingsBtn = document.getElementById('settingsBtn');
    var fsBtn = document.getElementById('fsBtn');
    var settings = document.getElementById('settings');
    var prepChips = document.getElementById('prepChips');
    var targetChips = document.getElementById('targetChips');
    var deckStatus = document.getElementById('deckStatus');
    var resetDeckBtn = document.getElementById('resetDeckBtn');
    var closeSettingsBtn = document.getElementById('closeSettingsBtn');
    var doneSettingsBtn = document.getElementById('doneSettingsBtn');
    var resetDialog = document.getElementById('resetDialog');
    var resetCopy = document.getElementById('resetCopy');
    var closeResetBtn = document.getElementById('closeResetBtn');
    var cancelResetBtn = document.getElementById('cancelResetBtn');
    var confirmResetBtn = document.getElementById('confirmResetBtn');
    var loaderLabel = orbitLoader.querySelector('.loader-label');

    var appSettings = readSettings();
    var session = readSession();
    var numberButtons = [];

    var state = 'cover'; // cover | loading | prep | speak | hiding
    var prepDone = false;
    var prepEnd = 0;
    var speakStart = 0;
    var tickId = null;
    var overTarget = false;
    var lastResult = 0;
    var actionGuard = 0;
    var layoutFrame = 0;
    var loadToken = 0;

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

    function shuffle(list) {
        var arr = list.slice();
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function isValidOrder(order) {
        if (!Array.isArray(order) || order.length !== IMAGES.length) return false;
        var seen = {};
        for (var i = 0; i < order.length; i++) {
            var id = order[i];
            if (typeof id !== 'string' || IMAGES.indexOf(id) === -1 || seen[id]) return false;
            seen[id] = true;
        }
        return true;
    }

    function writeSession(data) {
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
        } catch (e) {}
    }

    function saveSession() {
        writeSession(session);
    }

    function readSession() {
        try {
            var raw = JSON.parse(sessionStorage.getItem(SESSION_KEY));
            if (raw && isValidOrder(raw.order)) {
                var used = Array.isArray(raw.used)
                    ? raw.used.filter(function (id, index, arr) {
                        return IMAGES.indexOf(id) !== -1 && arr.indexOf(id) === index;
                    })
                    : [];
                return {
                    order: raw.order.slice(),
                    used: used,
                    last: (typeof raw.last === 'string' && IMAGES.indexOf(raw.last) !== -1) ? raw.last : null
                };
            }
        } catch (e) {}
        // New browser session (or first visit): fresh random number → story map.
        var fresh = { order: shuffle(IMAGES), used: [], last: null };
        writeSession(fresh);
        return fresh;
    }

    function isUsed(id) {
        return session.used.indexOf(id) !== -1;
    }

    function markUsed(id) {
        if (!isUsed(id)) session.used.push(id);
        session.last = id;
        saveSession();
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
        coverCta.classList.remove('is-error');
        coverCta.textContent = lastResult > 0
            ? 'Next student: pick a number or tap Random'
            : 'Pick a number — or tap Random for a surprise';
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
        var used = session.used.filter(function (id) { return IMAGES.indexOf(id) !== -1; }).length;
        if (IMAGES.length === 0) {
            deckStatus.textContent = 'No story images found';
        } else if (used >= IMAGES.length) {
            deckStatus.textContent = 'All ' + IMAGES.length + ' used — Random starts a new round';
        } else {
            deckStatus.textContent = used + ' of ' + IMAGES.length + ' used this session';
        }
    }

    /* ── Story picker board ──────────────────────────────────────────────── */

    function buildBoard() {
        numberButtons = [];
        storyNumbers.innerHTML = '';
        for (var i = 0; i < IMAGES.length; i++) {
            (function (index) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'num-btn';
                btn.textContent = String(index + 1);
                btn.style.setProperty('--i', String(index));
                btn.style.setProperty('--h', String(Math.round((196 + index * 360 / IMAGES.length) % 360)));
                btn.addEventListener('click', function () { startNumber(index); });
                storyNumbers.appendChild(btn);
                numberButtons.push(btn);
            })(i);
        }
    }

    function updateBoardState() {
        if (numberButtons.length !== session.order.length) return;
        for (var i = 0; i < numberButtons.length; i++) {
            var btn = numberButtons[i];
            var used = isUsed(session.order[i]);
            btn.classList.toggle('is-used', used);
            btn.disabled = used;
            btn.title = used ? 'Already used' : '';
            btn.setAttribute('aria-label', 'Story number ' + (i + 1) + (used ? ' — used' : ''));
        }
        updateDeckStatus();
    }

    function ringPointsByArc(count, rx, ry, offsetFraction) {
        var samples = ARC_SAMPLES;
        var cum = new Array(samples + 1);
        var tAt = new Array(samples + 1);
        var prevX = 0;
        var prevY = -ry;
        cum[0] = 0;
        tAt[0] = 0;
        var total = 0;
        for (var i = 1; i <= samples; i++) {
            var t = i / samples;
            var a = -Math.PI / 2 + Math.PI * 2 * t;
            var x = rx * Math.cos(a);
            var y = ry * Math.sin(a);
            var dx = x - prevX;
            var dy = y - prevY;
            total += Math.sqrt(dx * dx + dy * dy);
            cum[i] = total;
            tAt[i] = t;
            prevX = x;
            prevY = y;
        }

        var offset = offsetFraction || 0;
        var points = [];
        var seg = 0;
        for (var k = 0; k < count; k++) {
            var target = total * ((k + offset) / count);
            while (seg < samples - 1 && cum[seg + 1] < target) seg++;
            var span = cum[seg + 1] - cum[seg];
            var f = span > 0 ? (target - cum[seg]) / span : 0;
            var tt = tAt[seg] + (tAt[seg + 1] - tAt[seg]) * f;
            var ang = -Math.PI / 2 + Math.PI * 2 * tt;
            points.push({ x: rx * Math.cos(ang), y: ry * Math.sin(ang) });
        }
        return points;
    }

    function minAdjacentDistance(points) {
        if (points.length < 2) return Infinity;
        var min = Infinity;
        for (var i = 0; i < points.length; i++) {
            var a = points[i];
            var b = points[(i + 1) % points.length];
            var dx = a.x - b.x;
            var dy = a.y - b.y;
            var d = Math.sqrt(dx * dx + dy * dy);
            if (d < min) min = d;
        }
        return min;
    }

    function layoutOrbit() {
        if (!numberButtons.length) return;
        var W = orbit.clientWidth;
        var H = orbit.clientHeight;
        if (W < 40 || H < 40) return;

        var N = numberButtons.length;
        var pad = 4;
        var cx = W / 2;
        var cy = H / 2;

        // Single ring candidate: 43 buttons evenly spaced by arc length
        // (one button at 12 o'clock, symmetric about the vertical axis).
        var maxBtn = 46;
        var rx1 = Math.max(50, W / 2 - maxBtn / 2 - pad);
        var ry1 = Math.max(50, H / 2 - maxBtn / 2 - pad);
        if (rx1 > ry1 * 2.0) rx1 = ry1 * 2.0;
        if (ry1 > rx1 * 1.8) ry1 = rx1 * 1.8;
        var pts1 = ringPointsByArc(N, rx1, ry1, 0);
        var minD1 = minAdjacentDistance(pts1);
        var size1 = Math.min(46, minD1 * 0.82);

        var positions;
        var numSize;
        var randomSize;
        var outerTrack;
        var innerTrack = null;

        if (size1 >= 34) {
            positions = pts1;
            numSize = Math.max(26, size1);
            randomSize = Math.min(132, Math.max(92, 2 * Math.min(rx1, ry1) - numSize - 30));
            outerTrack = { rx: rx1, ry: ry1 };
        } else {
            // Narrow screens: two concentric rings (outer ~70%, inner ~30%).
            var outerCount = Math.round(N * 0.7);
            if (outerCount >= N) outerCount = N - 1;
            if (outerCount < 1) outerCount = 1;
            var innerCount = N - outerCount;
            var maxBtn2 = 40;
            var rxO = Math.max(50, W / 2 - maxBtn2 / 2 - pad);
            var ryO = Math.max(50, H / 2 - maxBtn2 / 2 - pad);
            if (rxO > ryO * 2.0) rxO = ryO * 2.0;
            if (ryO > rxO * 1.75) ryO = rxO * 1.75;
            var rxI = rxO * 0.52;
            var ryI = ryO * 0.52;
            var outerPts = ringPointsByArc(outerCount, rxO, ryO, 0.5);
            var innerPts = innerCount > 0 ? ringPointsByArc(innerCount, rxI, ryI, 0) : [];
            positions = outerPts.concat(innerPts);
            var minD = minAdjacentDistance(outerPts);
            if (innerPts.length > 1) minD = Math.min(minD, minAdjacentDistance(innerPts));
            numSize = Math.max(22, Math.min(40, minD * 0.82));
            randomSize = Math.min(118, Math.max(64, 2 * (Math.min(rxI, ryI) - numSize / 2 - 7)));
            outerTrack = { rx: rxO, ry: ryO };
            innerTrack = { rx: rxI, ry: ryI };
        }

        orbit.style.setProperty('--num-size', numSize.toFixed(1) + 'px');
        orbit.style.setProperty('--random-size', randomSize.toFixed(1) + 'px');

        for (var i = 0; i < N; i++) {
            var p = positions[i];
            if (!p) continue;
            numberButtons[i].style.left = (cx + p.x).toFixed(1) + 'px';
            numberButtons[i].style.top = (cy + p.y).toFixed(1) + 'px';
        }

        orbitTrack.style.width = (outerTrack.rx * 2).toFixed(1) + 'px';
        orbitTrack.style.height = (outerTrack.ry * 2).toFixed(1) + 'px';

        if (innerTrack) {
            orbitTrackInner.hidden = false;
            orbitTrackInner.style.width = (innerTrack.rx * 2).toFixed(1) + 'px';
            orbitTrackInner.style.height = (innerTrack.ry * 2).toFixed(1) + 'px';
        } else {
            orbitTrackInner.hidden = true;
        }
        orbit.dataset.ringMode = innerTrack ? 'double' : 'single';
    }

    function requestLayout() {
        if (layoutFrame) return;
        layoutFrame = requestAnimationFrame(function () {
            layoutFrame = 0;
            layoutOrbit();
        });
    }

    /* ── Story selection ─────────────────────────────────────────────────── */

    function startNumber(index) {
        if (state !== 'cover') return;
        var id = session.order[index];
        if (!id || isUsed(id)) return;
        launchStory(id);
    }

    function startRandom() {
        if (state !== 'cover' || IMAGES.length === 0) return;
        var unused = session.order.filter(function (id) { return !isUsed(id); });
        if (unused.length === 0) {
            // Full round finished: fresh shuffle, fresh order, fresh deck.
            session.order = shuffle(IMAGES);
            session.used = [];
            saveSession();
            updateBoardState();
            unused = session.order.slice();
        }
        var candidates = unused;
        if (candidates.length > 1 && session.last) {
            var withoutLast = candidates.filter(function (id) { return id !== session.last; });
            if (withoutLast.length) candidates = withoutLast;
        }
        var id = candidates[Math.floor(Math.random() * candidates.length)];
        if (!id) return;
        launchStory(id);
    }

    function afterPaint(callback) {
        var done = false;
        var run = function () {
            if (done) return;
            done = true;
            callback();
        };
        requestAnimationFrame(function () {
            requestAnimationFrame(run);
        });
        // Fallback for browsers that throttle rAF in a background tab.
        window.setTimeout(run, 160);
    }

    function showLoader() {
        loaderLabel.textContent = 'Loading…';
        orbitLoader.hidden = false;
        orbit.classList.add('is-loading');
        orbit.setAttribute('aria-busy', 'true');
        resetBtn.disabled = true;
    }

    function hideLoader() {
        orbitLoader.hidden = true;
        orbit.classList.remove('is-loading');
        orbit.removeAttribute('aria-busy');
        resetBtn.disabled = false;
    }

    function launchStory(id) {
        if (state !== 'cover' || !id) return;
        state = 'loading';
        var token = ++loadToken;
        var url = 'story-images/' + id;
        var settled = false;
        var timeoutId = 0;

        updateCover();
        coverCta.textContent = 'Loading story…';
        showLoader();

        function settle() {
            if (settled) return false;
            settled = true;
            if (timeoutId) {
                clearTimeout(timeoutId);
                timeoutId = 0;
            }
            return token === loadToken;
        }

        function fail() {
            if (!settle()) return;
            hideLoader();
            if (state === 'loading') state = 'cover';
            coverCta.classList.add('is-error');
            coverCta.textContent = 'Couldn’t load that story — tap the number again';
            updateDeckStatus();
        }

        function ready() {
            if (!settle()) return;
            // The preload has the bytes; assigning src now never shows the old story.
            storyImg.src = url;
            var decoded = typeof storyImg.decode === 'function'
                ? storyImg.decode().catch(function () {})
                : Promise.resolve();
            decoded.then(function () {
                if (token !== loadToken || state !== 'loading') return;
                afterPaint(function () {
                    if (token !== loadToken || state !== 'loading') return;
                    markUsed(id);
                    updateBoardState();
                    hideLoader();
                    revealExam();
                });
            });
        }

        var preload = new Image();
        preload.onload = ready;
        preload.onerror = fail;
        timeoutId = window.setTimeout(fail, 20000);
        preload.src = url;
        if (preload.complete && preload.naturalWidth > 0) ready();
    }

    function revealExam() {
        cover.hidden = true;
        exam.hidden = false;
        document.body.classList.add('is-exam');
        settingsBtn.hidden = true;
        resetBtn.hidden = true;
        exam.classList.remove('revealed');
        void exam.offsetWidth;
        requestAnimationFrame(function () {
            if (state !== 'loading') return;
            exam.classList.add('revealed');
            // Give the loaded picture a beat on screen before the prep clock runs.
            window.setTimeout(function () {
                if (state === 'loading') startPrep();
            }, 300);
        });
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
            resetBtn.hidden = false;
            resetBtn.disabled = false;
            state = 'cover';
            updateCover();
            updateBoardState();
            requestLayout();
        }, 200);
    }

    /* ── Controls ────────────────────────────────────────────────────────── */

    randomBtn.addEventListener('click', startRandom);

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

    resetBtn.addEventListener('click', openResetDialog);
    resetDeckBtn.addEventListener('click', openResetDialog);
    closeResetBtn.addEventListener('click', closeResetDialog);
    cancelResetBtn.addEventListener('click', closeResetDialog);
    confirmResetBtn.addEventListener('click', resetStories);

    resetDialog.addEventListener('click', function (event) {
        if (event.target === resetDialog) closeResetDialog();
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

    function openResetDialog() {
        if (state !== 'cover' || IMAGES.length === 0) return;
        var used = session.used.length;
        resetCopy.textContent = used === 0
            ? 'No stories have been used yet. Resetting will still shuffle the numbers and start a fresh deck.'
            : used + ' of ' + IMAGES.length + ' stories have been used this session. Resetting clears them all and shuffles the numbers again.';
        resetDialog.hidden = false;
        cancelResetBtn.focus({ preventScroll: true });
    }

    function closeResetDialog() {
        resetDialog.hidden = true;
    }

    function resetStories() {
        session.order = shuffle(IMAGES);
        session.used = [];
        session.last = null;
        saveSession();
        lastResult = 0;
        closeResetDialog();
        if (!settings.hidden) closeSettings();
        updateBoardState();
        updateCover();
        coverLast.textContent = 'All ' + IMAGES.length + ' stories reset — fresh deck ready.';
        requestLayout();
    }

    window.addEventListener('resize', requestLayout);
    if (typeof ResizeObserver === 'function') {
        new ResizeObserver(requestLayout).observe(orbit);
    }

    /* ── Keyboard shortcuts (desktop convenience) ────────────────────────── */

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            if (!resetDialog.hidden) {
                closeResetDialog();
                event.preventDefault();
                return;
            }
            if (!settings.hidden) {
                closeSettings();
                event.preventDefault();
            }
            return;
        }
        if (!resetDialog.hidden || !settings.hidden) return;

        if (event.code === 'Space' || event.key === 'Enter') {
            var tag = event.target && event.target.tagName;
            if (tag === 'BUTTON' || tag === 'A') return;
            if (state === 'cover') {
                event.preventDefault();
                startRandom();
            } else if (state === 'prep' && prepDone && Date.now() >= actionGuard) {
                event.preventDefault();
                startSpeaking();
            }
        }
    });

    /* ── Init ────────────────────────────────────────────────────────────── */

    try {
        localStorage.removeItem(LEGACY_POOL_KEY);
    } catch (e) {}

    if (IMAGES.length === 0) {
        coverCta.textContent = 'No story images found';
        coverMeta.textContent = 'Run scripts/compress_story_images.py to build the set';
        randomBtn.hidden = true;
        settingsBtn.hidden = true;
        resetBtn.hidden = true;
    } else {
        buildBoard();
        updateBoardState();
        layoutOrbit();
        requestLayout();
        orbit.classList.add('is-entering');
        window.setTimeout(function () {
            orbit.classList.remove('is-entering');
        }, 760);
    }

    updateChips();
    updateDeckStatus();
    updateCover();
})();
