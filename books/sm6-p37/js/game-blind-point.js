/* ==========================================================================
   js/game-blind-point.js — Game 1: Blind Point & Race (Activity 3 Upgrade)
   Numbered 12-tile picture grid, roulette spotlight picker, countdown timer,
   quantifier buttons, Trap-Card mode, TTS prompt & individual student scoring.
   ========================================================================== */
(function (global) {
  'use strict';

  function mount(root) {
    const D = global.GameData;
    const S = global.StudentManager;
    const UI = global.AppUI;

    let tiles = [];
    let timerSecs = 15;
    let showLabels = true;
    let trapMode = true;
    let spinning = false;
    let activeTileIdx = null;
    let timerHandle = null;
    let timeLeft = 0;
    let turnLocked = false;
    let trapCount = 0;

    function buildDeck() {
      // Pick 12 distinct tiles (6 big + 3 small countable + 3 small uncountable)
      const bigs = D.shuffle(D.NOUNS).slice(0, 6).map((n) => D.buildItem(n, 'big'));
      const fews = D.shuffle(D.NOUNS.filter((n) => n.type === 'countable')).slice(0, 3).map((n) => D.buildItem(n, 'small'));
      const littles = D.shuffle(D.NOUNS.filter((n) => n.type === 'uncountable')).slice(0, 3).map((n) => D.buildItem(n, 'small'));
      tiles = D.shuffle([...bigs, ...fews, ...littles]).map((item, idx) => ({
        num: idx + 1,
        item,
        svg: global.SVGFactory.render(item.key, item.size),
        done: false,
        won: null,
        isTrap: false
      }));
      // Tag 2–3 tiles as sneaky trap cards when Trap Mode is active
      if (trapMode) {
        const trapIdxs = D.shuffle(tiles.map((_, i) => i)).slice(0, 3);
        trapIdxs.forEach((ti) => { tiles[ti].isTrap = true; });
      }
      activeTileIdx = null;
      trapCount = 0;
      clearTimer();
      render();
    }

    function clearTimer() {
      if (timerHandle) {
        clearInterval(timerHandle);
        timerHandle = null;
      }
    }

    function startTimer(onTimeout) {
      clearTimer();
      if (timerSecs <= 0) return;
      timeLeft = timerSecs;
      updateTimerUI();
      timerHandle = setInterval(() => {
        timeLeft -= 0.1;
        if (timeLeft <= 0) {
          timeLeft = 0;
          clearTimer();
          updateTimerUI();
          onTimeout();
          return;
        }
        updateTimerUI();
      }, 100);
    }

    function updateTimerUI() {
      const bar = root.querySelector('#bp-timer-fill');
      const txt = root.querySelector('#bp-timer-txt');
      if (!bar || !txt) return;
      if (timerSecs <= 0) {
        txt.textContent = 'Practice';
        bar.style.width = '100%';
        bar.className = 'timer-fill';
        return;
      }
      const pct = Math.max(0, Math.min(100, (timeLeft / timerSecs) * 100));
      bar.style.width = pct + '%';
      txt.textContent = Math.ceil(timeLeft) + 's';
      bar.className = 'timer-fill' + (timeLeft <= 4 ? ' urgent' : timeLeft <= 7 ? ' warn' : '');
    }

    function render() {
      const doneCount = tiles.filter((t) => t.done).length;
      const snap = S.getSnapshot();
      const act = snap.active;

      root.innerHTML = `
        <section class="game-shell">
          <div class="game-ctrl-strip">
            <div class="ctrl-group">
              <span class="ctrl-label">Timer</span>
              ${[10, 15, 20, 0].map((sec) => `
                <button class="pill-btn ${timerSecs === sec ? 'active' : ''}" data-timer="${sec}">
                  ${sec === 0 ? 'Off' : sec + 's'}
                </button>
              `).join('')}
            </div>
            <div class="ctrl-group">
              <button class="pill-btn ${showLabels ? 'active' : ''}" id="bp-toggle-labels">
                ${showLabels ? '🏷 Nouns: ON' : '🏷 Nouns: OFF'}
              </button>
              <button class="pill-btn ${trapMode ? 'active trap-on' : ''}" id="bp-toggle-trap">
                ${trapMode ? '🚨 Traps: ON' : 'Traps: OFF'}
              </button>
            </div>
            <div class="ctrl-group">
              <span class="progress-badge">Cleared ${doneCount} / ${tiles.length}</span>
              <button class="btn btn-sm btn-primary" id="bp-spin-btn" ${spinning ? 'disabled' : ''}>
                🎯 Blind Spin!
              </button>
              <button class="btn btn-sm btn-outline" id="bp-shuffle-btn">↻ New Set</button>
            </div>
          </div>

          <div class="bp-grid" id="bp-grid">
            ${tiles.map((t, i) => `
              <button class="bp-tile ${t.done ? (t.won ? 'tile-won' : 'tile-miss') : ''}" data-tile="${i}" aria-label="Tile ${t.num}">
                <span class="tile-num">${t.num}</span>
                ${t.done ? `<span class="tile-status">${t.won ? '✓' : '↺'}</span>` : ''}
                ${(t.done && showLabels) ? `<span class="tile-ans-tag tag-${t.item.target}">${UI.esc(t.item.correctPhrase)}</span>` : ''}
                <div class="tile-art">${t.svg}</div>
                ${showLabels && !t.done ? `<span class="tile-noun">${UI.esc(t.item.label)}</span>` : ''}
              </button>
            `).join('')}
          </div>

          ${doneCount === tiles.length ? `
            <div class="victory-banner">
              <div>
                <h3>🏆 All 12 Tiles Cleared!</h3>
                <p>Top student: <strong>${UI.esc(snap.sorted[0]?.name || '—')}</strong> (${snap.sorted[0]?.score || 0} pts)</p>
              </div>
              <div class="btn-group">
                <button class="btn btn-outline" id="bp-open-board">View Leaderboard</button>
                <button class="btn btn-primary" id="bp-play-again">↻ Play New Round</button>
              </div>
            </div>
          ` : ''}
        </section>

        <div class="modal-backdrop hidden" id="bp-challenge-modal">
          <div class="modal-card challenge-card" id="bp-challenge-body"></div>
        </div>
      `;

      // Bind strip events
      root.querySelectorAll('[data-timer]').forEach((b) => {
        b.addEventListener('click', () => {
          timerSecs = parseInt(b.dataset.timer, 10);
          global.SFX.click();
          render();
        });
      });
      root.querySelector('#bp-toggle-labels').addEventListener('click', () => {
        showLabels = !showLabels;
        global.SFX.click();
        render();
      });
      root.querySelector('#bp-toggle-trap').addEventListener('click', () => {
        trapMode = !trapMode;
        global.SFX.click();
        buildDeck();
      });
      root.querySelector('#bp-shuffle-btn').addEventListener('click', () => {
        global.SFX.click();
        buildDeck();
      });
      root.querySelector('#bp-spin-btn').addEventListener('click', spinPick);

      const openB = root.querySelector('#bp-open-board');
      if (openB) openB.addEventListener('click', UI.openRoster);
      const pa = root.querySelector('#bp-play-again');
      if (pa) pa.addEventListener('click', () => { global.SFX.click(); buildDeck(); });

      root.querySelectorAll('[data-tile]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (spinning) return;
          const idx = parseInt(btn.dataset.tile, 10);
          global.SFX.flip();
          openChallenge(idx);
        });
      });
    }

    function spinPick() {
      if (spinning) return;
      const pending = tiles.map((t, i) => (!t.done ? i : -1)).filter((i) => i >= 0);
      if (pending.length === 0) {
        buildDeck();
        return;
      }
      spinning = true;
      const targetIdx = pending[Math.floor(Math.random() * pending.length)];
      const tileBtns = Array.from(root.querySelectorAll('.bp-tile'));
      const spinBtn = root.querySelector('#bp-spin-btn');
      if (spinBtn) spinBtn.disabled = true;

      let step = 0;
      const totalSteps = Math.min(20, Math.max(12, pending.length + 8));
      let prev = -1;

      function tick() {
        step++;
        if (prev >= 0 && tileBtns[prev]) tileBtns[prev].classList.remove('spotlight');
        const isLast = step >= totalSteps;
        const cur = isLast ? targetIdx : pending[Math.floor(Math.random() * pending.length)];
        if (tileBtns[cur]) tileBtns[cur].classList.add('spotlight');
        prev = cur;
        isLast ? global.SFX.bonus() : global.SFX.tick();
        if (isLast) {
          setTimeout(() => {
            spinning = false;
            if (tileBtns[cur]) tileBtns[cur].classList.remove('spotlight');
            openChallenge(targetIdx);
          }, 420);
          return;
        }
        const delay = 55 + Math.pow(step / totalSteps, 2.1) * 195;
        setTimeout(tick, delay);
      }
      tick();
    }

    function openChallenge(idx) {
      activeTileIdx = idx;
      turnLocked = false;
      const tile = tiles[idx];
      const item = tile.item;
      const snap = S.getSnapshot();
      const stu = snap.active;
      const modal = root.querySelector('#bp-challenge-modal');
      const body = root.querySelector('#bp-challenge-body');

      // Determine whether this specific tile runs as a Trap card
      const runAsTrap = trapMode && tile.isTrap && !tile.done;
      const trapShowsCorrect = runAsTrap && (trapCount % 2 === 1); // mix real & fake claims!
      if (runAsTrap) trapCount++;
      const wrongClaimOpt = item.target === 'lot'
        ? (item.type === 'countable' ? 'a few ' + item.label : 'a little ' + item.label)
        : (item.target === 'few' ? 'a little ' + item.label : 'a few ' + item.label);
      const claimPhrase = trapShowsCorrect ? item.correctPhrase : wrongClaimOpt;

      modal.classList.remove('hidden');

      body.innerHTML = `
        <div class="challenge-head">
          <div class="ch-badges">
            <span class="tile-pill">Tile #${tile.num}</span>
            ${runAsTrap ? `<span class="trap-pill">🚨 TRAP CHECK (+2 pts)</span>` : ''}
            <span class="stu-chip" style="border-color:${stu?.color || '#1ea866'}">
              <span class="dot" style="background:${stu?.color || '#1ea866'}"></span>
              ${UI.esc(stu?.name || 'Student')}
            </span>
          </div>
          <div class="timer-wrap ${timerSecs <= 0 ? 'timer-off' : ''}">
            <div class="timer-track"><div class="timer-fill" id="bp-timer-fill" style="width:100%"></div></div>
            <span class="timer-txt" id="bp-timer-txt">${timerSecs > 0 ? timerSecs + 's' : 'Practice'}</span>
          </div>
          <button class="icon-btn" id="bp-close-ch" aria-label="Close">✕</button>
        </div>

        <div class="challenge-layout">
          <div class="ch-art-box">
            ${tile.svg}
            ${showLabels ? `<div class="ch-noun-badge">${UI.esc(item.label)}</div>` : ''}
          </div>
          <div class="ch-side">
            ${runAsTrap ? `
              <h3 class="ch-prompt">Is this sentence RIGHT or a TRAP?</h3>
              <div class="claim-box">“There ${item.noun.be} <strong>${UI.esc(claimPhrase)}</strong> ${UI.esc(item.noun.place)}.”</div>
              <div class="ch-choices two-col">
                <button class="choice-btn ch-lot" data-trap-ans="right">
                  <strong>✅ Sounds Right!</strong>
                  <span>No mistake here</span>
                </button>
                <button class="choice-btn ch-trap" data-trap-ans="trap">
                  <strong>🚨 Trap! Wrong!</strong>
                  <span>Fix the quantifier</span>
                </button>
              </div>
            ` : `
              <h3 class="ch-prompt">Point & say: “There ${item.noun.be} <span class="blank">____</span> ${showLabels ? UI.esc(item.label) : '…'}!”</h3>
              <div class="ch-choices">
                ${D.QUANTIFIER_OPTIONS.map((opt) => `
                  <button class="choice-btn ch-${opt.id}" data-ans="${opt.id}">
                    <strong>${UI.esc(opt.label)}</strong>
                    <span>${UI.esc(opt.sub)}</span>
                  </button>
                `).join('')}
              </div>
            `}
            <div class="ch-feedback hidden" id="bp-feedback"></div>
          </div>
        </div>
      `;

      body.querySelector('#bp-close-ch').addEventListener('click', () => {
        clearTimer();
        modal.classList.add('hidden');
      });

      if (runAsTrap) {
        body.querySelectorAll('[data-trap-ans]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (turnLocked) return;
            const userSaysRight = btn.dataset.trapAns === 'right';
            const ok = userSaysRight === trapShowsCorrect;
            finishTurn(ok, ok ? 2 : 0, btn, true, trapShowsCorrect ? null : `The claim said “${claimPhrase}” — correct is “${item.correctPhrase}”.`, trapShowsCorrect);
          });
        });
      } else {
        body.querySelectorAll('[data-ans]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (turnLocked) return;
            const chosen = btn.dataset.ans;
            const ok = chosen === item.target;
            finishTurn(ok, ok ? 1 : 0, btn, false, null);
          });
        });
      }

      startTimer(() => {
        if (turnLocked) return;
        finishTurn(false, 0, null, runAsTrap, '⏰ Time is up! ' + item.tip, runAsTrap ? trapShowsCorrect : null);
      });
    }

    function finishTurn(ok, pts, clickedBtn, isTrap, customNote, expectedTrapRight = null) {
      turnLocked = true;
      clearTimer();
      const tile = tiles[activeTileIdx];
      const item = tile.item;
      const body = root.querySelector('#bp-challenge-body');
      const fb = body.querySelector('#bp-feedback');
      const modal = root.querySelector('#bp-challenge-modal');

      body.querySelectorAll('.choice-btn').forEach((b) => {
        b.disabled = true;
        if (!isTrap && b.dataset.ans === item.target) b.classList.add('is-correct');
        if (isTrap && expectedTrapRight !== null && ((b.dataset.trapAns === 'right') === expectedTrapRight)) b.classList.add('is-correct');
      });
      if (clickedBtn) clickedBtn.classList.add(ok ? 'is-correct' : 'is-wrong');

      const wasDone = tile.done;
      tile.done = true;
      tile.won = ok;

      // Record points to active individual student (only if not re-answering already cleared tile for farming)
      const stu = S.getSnapshot().active;
      if (!wasDone) {
        S.recordResult(stu?.id, ok, pts, true);
      }

      if (ok) {
        global.SFX.correct();
        if (pts >= 2 || (stu && stu.streak >= 2)) UI.confetti(30);
      } else {
        global.SFX.wrong();
      }

      fb.className = `ch-feedback ${ok ? 'fb-ok' : 'fb-err'}`;
      fb.innerHTML = `
        <div class="fb-main">
          <strong>${ok ? (wasDone ? '✓ Nice review!' : `✓ Correct! +${pts} pt${pts === 1 ? '' : 's'} for ${UI.esc(stu?.name || 'student')}`) : 'Not quite!'}</strong>
          <p class="fb-sentence">“${UI.esc(item.sentence)}”</p>
          <p class="fb-tip">${UI.esc(customNote || item.tip)}</p>
        </div>
        <div class="fb-actions">
          <button class="btn btn-sm btn-outline" id="bp-tts-btn">🔊 Listen</button>
          ${!wasDone ? `<button class="btn btn-sm btn-emerald-outline" id="bp-spk-btn">+1 Speaking</button>` : ''}
          <button class="btn btn-sm btn-primary" id="bp-done-btn">Next →</button>
        </div>
      `;

      fb.querySelector('#bp-tts-btn').addEventListener('click', () => {
        global.SFX.speak(item.sentence, 0.94);
      });

      const spk = fb.querySelector('#bp-spk-btn');
      if (spk) {
        spk.addEventListener('click', () => {
          S.adjustScore(stu?.id, 1);
          global.SFX.bonus();
          spk.disabled = true;
          spk.textContent = '✓ +1 Given';
          UI.toast(`+1 speaking bonus for ${stu?.name}!`, 'success');
        });
      }

      fb.querySelector('#bp-done-btn').addEventListener('click', () => {
        modal.classList.add('hidden');
        if (!wasDone && S.getSnapshot().autoAdvance) {
          S.nextStudent();
        }
        render();
        const allCleared = tiles.every((t) => t.done);
        if (allCleared && !wasDone) {
          global.SFX.win();
          UI.confetti(80);
        }
      });
    }

    buildDeck();
    return () => clearTimer();
  }

  global.Games = global.Games || {};
  global.Games['blind-point'] = { mount };
})(window);
