/* ==========================================================================
   js/game-memory-match.js — Game 3: Memory Match: Big vs. Small Pairs
   Robust CSS Grid + explicit aspect-ratio so cards NEVER collapse on tablets.
   Flip numbered cards, pair BIG <-> SMALL of the same noun, then lock in the
   contrast sentence for +2 pts for the active individual student!
   ========================================================================== */
(function (global) {
  'use strict';

  function mount(root) {
    const D = global.GameData;
    const S = global.StudentManager;
    const UI = global.AppUI;

    let pairCount = 6; // 6 pairs = 12 cards (4x3) | 8 pairs = 16 cards (4x4)
    let showLabels = true;
    let keepTurnOnMatch = false;
    let cards = [];
    let flipped = [];
    let lockBoard = false;
    let moves = 0;
    let matchedPairs = 0;
    let hideTimer = null;

    function newGame() {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      const half = Math.floor(pairCount / 2);
      const unc = D.shuffle(D.NOUNS.filter((n) => n.type === 'uncountable')).slice(0, half);
      const cnt = D.shuffle(D.NOUNS.filter((n) => n.type === 'countable')).slice(0, pairCount - half);
      const chosen = D.shuffle([...unc, ...cnt]);

      const raw = [];
      chosen.forEach((noun) => {
        raw.push({ item: D.buildItem(noun, 'big'), matched: false, faceUp: false });
        raw.push({ item: D.buildItem(noun, 'small'), matched: false, faceUp: false });
      });

      cards = D.shuffle(raw).map((c, idx) => ({
        ...c,
        num: idx + 1,
        svg: global.SVGFactory.render(c.item.key, c.item.size)
      }));
      flipped = [];
      lockBoard = false;
      moves = 0;
      matchedPairs = 0;
      render();
    }

    function render() {
      const snap = S.getSnapshot();
      const stu = snap.active;
      const done = matchedPairs === pairCount;

      root.innerHTML = `
        <section class="game-shell">
          <div class="game-ctrl-strip">
            <div class="ctrl-group">
              <span class="ctrl-label">Board</span>
              <button class="pill-btn ${pairCount === 6 ? 'active' : ''}" data-pairs="6">12 Cards (6 Pairs)</button>
              <button class="pill-btn ${pairCount === 8 ? 'active' : ''}" data-pairs="8">16 Cards (8 Pairs)</button>
            </div>
            <div class="ctrl-group">
              <button class="pill-btn ${showLabels ? 'active' : ''}" id="mm-labels-btn">
                ${showLabels ? '🏷 Labels: ON' : 'Labels: OFF'}
              </button>
              <button class="pill-btn ${keepTurnOnMatch ? 'active' : ''}" id="mm-keep-btn">
                ${keepTurnOnMatch ? 'Keep Turn on Match' : 'Rotate Every Turn'}
              </button>
            </div>
            <div class="ctrl-group">
              <span class="progress-badge">Pairs ${matchedPairs} / ${pairCount} • ${moves} tries</span>
              <button class="btn btn-sm btn-outline" id="mm-new-btn">↻ Shuffle</button>
            </div>
          </div>

          <div class="mm-turn-strip">
            <span class="dot" style="background:${stu?.color || '#1ea866'}"></span>
            <strong>${UI.esc(stu?.name || 'Student')}</strong> — flip two cards to match a <em>BIG ↔ SMALL</em> pair of the same word!
          </div>

          <div class="mm-grid mm-cols-4 ${pairCount === 8 ? 'mm-rows-4' : 'mm-rows-3'}" id="mm-grid">
            ${cards.map((c, i) => `
              <button class="mem-card ${c.faceUp ? 'is-flipped' : ''} ${c.matched ? 'is-matched' : ''}" data-idx="${i}" aria-label="Card ${c.num}">
                <div class="mem-inner">
                  <div class="mem-face mem-back">
                    <div class="mem-leaf-ring">
                      <span class="mem-num">${c.num}</span>
                    </div>
                    <span class="mem-back-sub">TAP</span>
                  </div>
                  <div class="mem-face mem-front">
                    <span class="mem-corner-num">${c.num}</span>
                    <span class="mem-size-dot ${c.item.size}">${c.item.size === 'big' ? 'BIG' : 'SMALL'}</span>
                    <div class="mem-art">${c.svg}</div>
                    <span class="mem-label">${showLabels ? UI.esc(c.item.noun.label) : '&nbsp;'}</span>
                  </div>
                </div>
              </button>
            `).join('')}
          </div>

          ${done ? `
            <div class="victory-banner">
              <div>
                <h3>🎉 All ${pairCount} Pairs Matched in ${moves} Tries!</h3>
                <p>Winner: <strong>${UI.esc(snap.sorted[0]?.name || '—')}</strong> (${snap.sorted[0]?.score || 0} pts)</p>
              </div>
              <div class="btn-group">
                <button class="btn btn-outline" id="mm-board-btn">Leaderboard</button>
                <button class="btn btn-primary" id="mm-again-btn">↻ Play Again</button>
              </div>
            </div>
          ` : ''}
        </section>

        <div class="modal-backdrop hidden" id="mm-lock-modal">
          <div class="modal-card challenge-card" id="mm-lock-body"></div>
        </div>
      `;

      root.querySelectorAll('[data-pairs]').forEach((b) => {
        b.addEventListener('click', () => {
          pairCount = parseInt(b.dataset.pairs, 10);
          global.SFX.click();
          newGame();
        });
      });
      root.querySelector('#mm-labels-btn').addEventListener('click', () => {
        showLabels = !showLabels; global.SFX.click(); render();
      });
      root.querySelector('#mm-keep-btn').addEventListener('click', () => {
        keepTurnOnMatch = !keepTurnOnMatch; global.SFX.click(); render();
      });
      root.querySelector('#mm-new-btn').addEventListener('click', () => {
        global.SFX.click(); newGame();
      });
      const ag = root.querySelector('#mm-again-btn');
      if (ag) ag.addEventListener('click', () => { global.SFX.click(); newGame(); });
      const bb = root.querySelector('#mm-board-btn');
      if (bb) bb.addEventListener('click', UI.openRoster);

      root.querySelectorAll('[data-idx]').forEach((el) => {
        el.addEventListener('click', () => onCardClick(parseInt(el.dataset.idx, 10)));
      });
    }

    function syncCardDom(idx) {
      const btn = root.querySelector(`[data-idx="${idx}"]`);
      if (!btn) return;
      btn.classList.toggle('is-flipped', cards[idx].faceUp);
      btn.classList.toggle('is-matched', cards[idx].matched);
    }

    function onCardClick(idx) {
      if (lockBoard) {
        // Allow tapping to speed up hiding a mismatched pair
        if (hideTimer && flipped.length === 2) {
          clearTimeout(hideTimer);
          hideTimer = null;
          finishMismatch();
        }
        return;
      }
      const card = cards[idx];
      if (!card || card.faceUp || card.matched) return;
      global.SFX.flip();
      card.faceUp = true;
      syncCardDom(idx);
      flipped.push(idx);

      if (flipped.length === 2) {
        moves++;
        const [aIdx, bIdx] = flipped;
        const a = cards[aIdx];
        const b = cards[bIdx];
        if (a.item.key === b.item.key && a.item.size !== b.item.size) {
          // Match found! Open Sentence Lock-In modal
          lockBoard = true;
          setTimeout(() => openSentenceLock(aIdx, bIdx), 450);
        } else {
          // Mismatch
          lockBoard = true;
          global.SFX.wrong();
          hideTimer = setTimeout(finishMismatch, 1550);
        }
      }
    }

    function finishMismatch() {
      const [aIdx, bIdx] = flipped;
      if (aIdx !== undefined) { cards[aIdx].faceUp = false; syncCardDom(aIdx); }
      if (bIdx !== undefined) { cards[bIdx].faceUp = false; syncCardDom(bIdx); }
      flipped = [];
      lockBoard = false;
      S.recordResult(null, false, 0, true);
      if (S.getSnapshot().autoAdvance) S.nextStudent();
      const strip = root.querySelector('.mm-turn-strip');
      const stu = S.getSnapshot().active;
      if (strip && stu) {
        strip.innerHTML = `<span class="dot" style="background:${stu.color}"></span><strong>${UI.esc(stu.name)}</strong> — flip two cards to match a <em>BIG ↔ SMALL</em> pair of the same word!`;
      }
      const prog = root.querySelector('.progress-badge');
      if (prog) prog.textContent = `Pairs ${matchedPairs} / ${pairCount} • ${moves} tries`;
    }

    function openSentenceLock(aIdx, bIdx) {
      const bigCard = cards[aIdx].item.size === 'big' ? cards[aIdx] : cards[bIdx];
      const smallCard = cards[aIdx].item.size === 'small' ? cards[aIdx] : cards[bIdx];
      const noun = bigCard.item.noun;
      const stu = S.getSnapshot().active;
      const correctSmall = noun.type === 'countable' ? 'a few' : 'a little';
      const wrongSmall = noun.type === 'countable' ? 'a little' : 'a few';

      const options = D.shuffle([
        { id: 'ok', text: `a lot of … ${correctSmall}`, correct: true },
        { id: 'swap', text: `a lot of … ${wrongSmall}`, correct: false },
        { id: 'tiny', text: `${wrongSmall} … ${correctSmall}`, correct: false }
      ]);

      const fullSentence = `There ${noun.be} lots of ${noun.label} here, and ${correctSmall} ${noun.label} there.`;

      const modal = root.querySelector('#mm-lock-modal');
      const body = root.querySelector('#mm-lock-body');
      modal.classList.remove('hidden');

      body.innerHTML = `
        <div class="challenge-head">
          <div class="ch-badges">
            <span class="tile-pill">🎉 Pair Found!</span>
            <span class="stu-chip" style="border-color:${stu?.color || '#1ea866'}">
              <span class="dot" style="background:${stu?.color || '#1ea866'}"></span>
              ${UI.esc(stu?.name || 'Student')}
            </span>
          </div>
          <span class="trap-pill ok-pill">+2 pts Lock-In</span>
        </div>

        <div class="mm-pair-preview">
          <div class="mm-prev-box">
            <span class="mm-size-tag big">BIG</span>
            <div class="mm-prev-art">${bigCard.svg}</div>
            <strong>${UI.esc(noun.label)}</strong>
          </div>
          <span class="mm-vs">↔</span>
          <div class="mm-prev-box">
            <span class="mm-size-tag small">SMALL</span>
            <div class="mm-prev-art">${smallCard.svg}</div>
            <strong>${UI.esc(noun.label)}</strong>
          </div>
        </div>

        <h3 class="ch-prompt mm-fill-prompt">
          “There ${noun.be} <span class="blank">____</span> ${UI.esc(noun.label)} here, and <span class="blank">____</span> ${UI.esc(noun.label)} there.”
        </h3>

        <div class="mm-lock-opts">
          ${options.map((o) => `
            <button class="choice-btn mm-opt-btn" data-ok="${o.correct ? '1' : '0'}">
              <strong>${UI.esc(o.text)}</strong>
            </button>
          `).join('')}
        </div>

        <div class="ch-feedback hidden" id="mm-lock-fb"></div>
      `;

      let answered = false;
      body.querySelectorAll('.mm-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const ok = btn.dataset.ok === '1';
          body.querySelectorAll('.mm-opt-btn').forEach((b) => {
            b.disabled = true;
            if (b.dataset.ok === '1') b.classList.add('is-correct');
          });
          if (!ok) btn.classList.add('is-wrong');

          cards[aIdx].matched = true;
          cards[bIdx].matched = true;
          matchedPairs++;

          const pts = ok ? 2 : 1;
          S.recordResult(stu?.id, true, pts, true);
          if (ok) {
            global.SFX.correct();
            UI.confetti(35);
          } else {
            global.SFX.wrong();
          }

          const fb = body.querySelector('#mm-lock-fb');
          fb.className = `ch-feedback ${ok ? 'fb-ok' : 'fb-err'}`;
          fb.innerHTML = `
            <div class="fb-main">
              <strong>${ok ? `✓ Perfect! +2 pts for ${UI.esc(stu?.name || 'student')}!` : `Pair saved (+1 pt)! Watch the rule:`}</strong>
              <p class="fb-sentence">“${UI.esc(fullSentence)}”</p>
              <p class="fb-tip">${UI.esc(noun.tip)}</p>
            </div>
            <div class="fb-actions">
              <button class="btn btn-sm btn-outline" id="mm-tts">🔊 Listen</button>
              <button class="btn btn-sm btn-emerald-outline" id="mm-spk">+1 Speaking</button>
              <button class="btn btn-sm btn-primary" id="mm-cont">Continue →</button>
            </div>
          `;
          fb.querySelector('#mm-tts').addEventListener('click', () => global.SFX.speak(fullSentence, 0.94));
          const spk = fb.querySelector('#mm-spk');
          spk.addEventListener('click', () => {
            S.adjustScore(stu?.id, 1);
            global.SFX.bonus();
            spk.disabled = true;
            spk.textContent = '✓ +1 Given';
            UI.toast(`+1 speaking bonus for ${stu?.name}!`, 'success');
          });
          fb.querySelector('#mm-cont').addEventListener('click', () => {
            modal.classList.add('hidden');
            flipped = [];
            lockBoard = false;
            if (!keepTurnOnMatch && S.getSnapshot().autoAdvance && matchedPairs < pairCount) {
              S.nextStudent();
            }
            render();
            if (matchedPairs === pairCount) {
              global.SFX.win();
              UI.confetti(90);
            }
          });
        });
      });
    }

    newGame();
    return () => { if (hideTimer) clearTimeout(hideTimer); };
  }

  global.Games = global.Games || {};
  global.Games['memory-match'] = { mount };
})(window);
