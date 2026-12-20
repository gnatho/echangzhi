/* ==========================================================================
   js/game-save-jungle.js — Game 2: Save the Jungle! (Countable/Uncountable Sorter)
   Animated 10-tree SVG canopy that regrows with each correct sort, collapsible
   Chant card, tap OR drag-and-drop into 3 buckets, Guided/Challenge modes.
   ========================================================================== */
(function (global) {
  'use strict';

  function mount(root) {
    const D = global.GameData;
    const S = global.StudentManager;
    const UI = global.AppUI;

    const GOAL_TREES = 10;
    let treesPlanted = 3; // Starts like the chant ("just a few left")!
    let deck = [];
    let cardIdx = 0;
    let sprintMode = false; // false = 1 card per student, true = 3-card streak per student
    let sprintCount = 0;
    let guided = true;
    let chantOpen = false;
    let locked = false;
    let currentSvg = '';

    function newRound() {
      treesPlanted = 3;
      deck = D.balancedJungleDeck(24);
      cardIdx = 0;
      sprintCount = 0;
      locked = false;
      currentSvg = global.SVGFactory.render(deck[0].key, deck[0].size);
      render();
    }

    function currentItem() {
      if (cardIdx >= deck.length) {
        deck = deck.concat(D.balancedJungleDeck(18));
      }
      return deck[cardIdx];
    }

    function render() {
      const item = currentItem();
      const snap = S.getSnapshot();
      const stu = snap.active;
      const saved = treesPlanted >= GOAL_TREES;

      root.innerHTML = `
        <section class="game-shell">
          <div class="game-ctrl-strip">
            <div class="ctrl-group">
              <button class="pill-btn ${guided ? 'active' : ''}" id="sj-guided-btn">
                ${guided ? '💡 Hints: ON' : 'Hints: OFF'}
              </button>
              <button class="pill-btn ${sprintMode ? 'active' : ''}" id="sj-sprint-btn">
                ${sprintMode ? '⚡ Turn: 3 Cards' : 'Turn: 1 Card'}
              </button>
              <button class="pill-btn ${chantOpen ? 'active' : ''}" id="sj-chant-btn">
                📜 Chant
              </button>
            </div>
            <div class="ctrl-group">
              <span class="progress-badge tree-badge">🌳 ${treesPlanted} / ${GOAL_TREES} Trees</span>
              <button class="btn btn-sm btn-outline" id="sj-reset-btn">↻ Restart</button>
            </div>
          </div>

          ${chantOpen ? `
            <div class="chant-drawer">
              <div class="chant-lines">
                ${D.JUNGLE_CHANT.map((l) => `<p>${highlightQuantifiers(l.text)}</p>`).join('')}
              </div>
              <button class="btn btn-sm btn-primary" id="sj-read-chant">🔊 Read Chant</button>
            </div>
          ` : ''}

          <div class="jungle-banner" id="sj-panorama">
            ${global.SVGFactory.renderJungleScene(treesPlanted, GOAL_TREES)}
            <div class="jungle-overlay-tag">
              ${saved
                ? '🌈 Jungle Saved! Every tree is back!'
                : treesPlanted <= 3
                  ? 'Only a few trees left — sort right to regrow them!'
                  : `Keep going! ${GOAL_TREES - treesPlanted} more to save the jungle!`}
            </div>
          </div>

          ${saved ? `
            <div class="victory-banner">
              <div>
                <h3>🌳 The Jungle Is Alive Again!</h3>
                <p>Top ranger: <strong>${UI.esc(snap.sorted[0]?.name || '—')}</strong> (${snap.sorted[0]?.score || 0} pts)</p>
              </div>
              <div class="btn-group">
                <button class="btn btn-outline" id="sj-continue-btn">Keep Sorting</button>
                <button class="btn btn-primary" id="sj-play-again">↻ Play Again</button>
              </div>
            </div>
          ` : ''}

          <div class="sj-stage">
            <div class="sj-card-zone">
              <div class="sj-turn-note">
                <span class="dot" style="background:${stu?.color || '#1ea866'}"></span>
                <strong>${UI.esc(stu?.name || 'Student')}</strong>’s turn
                ${sprintMode ? `<span class="sprint-pill">${sprintCount + 1} / 3</span>` : ''}
                <span class="drag-hint">• Tap a bucket or drag card</span>
              </div>
              <div class="sj-item-card" id="sj-drag-card" draggable="true">
                <div class="sj-item-art">${currentSvg}</div>
                <div class="sj-item-meta">
                  <span class="sj-noun">${UI.esc(item.label)}</span>
                  ${guided
                    ? `<span class="sj-type-tag ${item.type}">${item.type === 'countable' ? 'Countable (1, 2, 3…)' : 'Uncountable'}</span>`
                    : `<span class="sj-type-tag hidden-type">Tap the right bucket!</span>`}
                </div>
              </div>
              <div class="sj-feedback hidden" id="sj-feedback"></div>
            </div>

            <div class="sj-buckets" id="sj-buckets">
              <button class="bucket-btn bk-few" data-bucket="few">
                <span class="bk-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 40" width="56" height="35"><circle cx="14" cy="22" r="9" fill="#2388d9"/><circle cx="32" cy="14" r="9" fill="#4aa7f0"/><circle cx="50" cy="24" r="9" fill="#1d6fb3"/></svg>
                </span>
                <strong class="bk-title">a few</strong>
                <span class="bk-sub">SMALL • countable</span>
              </button>
              <button class="bucket-btn bk-little" data-bucket="little">
                <span class="bk-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 40" width="56" height="35"><path d="M32,4 C32,4 45,20 45,27 A13,13 0 1,1 19,27 C19,20 32,4 32,4 Z" fill="#e59219"/><ellipse cx="27" cy="25" rx="3" ry="6" fill="#fff" opacity="0.55"/></svg>
                </span>
                <strong class="bk-title">a little</strong>
                <span class="bk-sub">SMALL • uncountable</span>
              </button>
              <button class="bucket-btn bk-lot" data-bucket="lot">
                <span class="bk-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 40" width="56" height="35"><circle cx="12" cy="28" r="7" fill="#1ea866"/><circle cx="24" cy="28" r="7" fill="#168a52"/><circle cx="36" cy="28" r="7" fill="#1ea866"/><circle cx="48" cy="28" r="7" fill="#168a52"/><circle cx="18" cy="18" r="7" fill="#32c980"/><circle cx="30" cy="18" r="7" fill="#1ea866"/><circle cx="42" cy="18" r="7" fill="#32c980"/><circle cx="24" cy="9" r="6.5" fill="#5fe0a0"/><circle cx="36" cy="9" r="6.5" fill="#32c980"/></svg>
                </span>
                <strong class="bk-title">a lot of / lots of</strong>
                <span class="bk-sub">BIG pile • any noun</span>
              </button>
            </div>
          </div>
        </section>
      `;

      // Controls
      root.querySelector('#sj-guided-btn').addEventListener('click', () => {
        guided = !guided; global.SFX.click(); render();
      });
      root.querySelector('#sj-sprint-btn').addEventListener('click', () => {
        sprintMode = !sprintMode; sprintCount = 0; global.SFX.click(); render();
      });
      root.querySelector('#sj-chant-btn').addEventListener('click', () => {
        chantOpen = !chantOpen; global.SFX.click(); render();
      });
      root.querySelector('#sj-reset-btn').addEventListener('click', () => {
        global.SFX.click(); newRound();
      });
      const rc = root.querySelector('#sj-read-chant');
      if (rc) rc.addEventListener('click', () => {
        global.SFX.speak(D.JUNGLE_CHANT.map((l) => l.speech).join(' '), 0.9);
      });
      const pa = root.querySelector('#sj-play-again');
      if (pa) pa.addEventListener('click', () => { global.SFX.click(); newRound(); });
      const cont = root.querySelector('#sj-continue-btn');
      if (cont) cont.addEventListener('click', () => {
        const b = root.querySelector('.victory-banner');
        if (b) b.remove();
      });

      // Drag and drop (desktop) + Tap (tablet & desktop)
      const card = root.querySelector('#sj-drag-card');
      card.addEventListener('dragstart', (e) => {
        if (locked) { e.preventDefault(); return; }
        e.dataTransfer.setData('text/plain', 'card');
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));

      root.querySelectorAll('[data-bucket]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!locked) checkSort(btn.dataset.bucket, btn);
        });
        btn.addEventListener('dragover', (e) => {
          e.preventDefault();
          btn.classList.add('drag-over');
        });
        btn.addEventListener('dragleave', () => btn.classList.remove('drag-over'));
        btn.addEventListener('drop', (e) => {
          e.preventDefault();
          btn.classList.remove('drag-over');
          if (!locked) checkSort(btn.dataset.bucket, btn);
        });
      });
    }

    function highlightQuantifiers(line) {
      return UI.esc(line)
        .replace(/\b(lots of|a lot of)\b/gi, '<mark class="q-lot">$1</mark>')
        .replace(/\b(a few)\b/gi, '<mark class="q-few">$1</mark>')
        .replace(/\b(a little)\b/gi, '<mark class="q-little">$1</mark>');
    }

    function checkSort(chosen, btnEl) {
      locked = true;
      const item = currentItem();
      const stu = S.getSnapshot().active;
      const ok = chosen === item.target;

      root.querySelectorAll('[data-bucket]').forEach((b) => {
        b.disabled = true;
        if (b.dataset.bucket === item.target) b.classList.add('is-correct');
      });
      if (!ok) btnEl.classList.add('is-wrong');

      const card = root.querySelector('#sj-drag-card');
      card.classList.add(ok ? 'card-pop-ok' : 'card-shake');

      if (ok) {
        treesPlanted = Math.min(GOAL_TREES, treesPlanted + 1);
        S.recordResult(stu?.id, true, 1, !sprintMode || sprintCount === 2);
        global.SFX.plant();
        if (treesPlanted === GOAL_TREES) {
          setTimeout(() => { global.SFX.win(); UI.confetti(95); }, 180);
        }
      } else {
        if (treesPlanted > 0) treesPlanted -= 1;
        S.recordResult(stu?.id, false, 0, !sprintMode || sprintCount === 2);
        global.SFX.wrong();
      }

      // Immediately animate panorama tree count
      const pano = root.querySelector('#sj-panorama');
      if (pano) {
        const badge = root.querySelector('.tree-badge');
        if (badge) badge.textContent = `🌳 ${treesPlanted} / ${GOAL_TREES} Trees`;
        pano.innerHTML = global.SVGFactory.renderJungleScene(treesPlanted, GOAL_TREES) +
          `<div class="jungle-overlay-tag">${treesPlanted >= GOAL_TREES ? '🌈 Jungle Saved!' : (ok ? '🌱 A new tree grew!' : '🪵 Oops — a tree fell! Check the rule below.')}</div>`;
      }

      const fb = root.querySelector('#sj-feedback');
      fb.className = `sj-feedback ${ok ? 'fb-ok' : 'fb-err'}`;
      fb.innerHTML = `
        <div class="fb-main">
          <strong>${ok ? `✓ +1 pt for ${UI.esc(stu?.name || 'student')}!` : 'Careful!'} ${UI.esc(item.correctPhrase)}</strong>
          <p class="fb-tip">${UI.esc(item.tip)}</p>
        </div>
        <div class="fb-actions">
          <button class="btn btn-sm btn-outline" id="sj-listen-btn">🔊 Listen</button>
          <button class="btn btn-sm btn-primary" id="sj-next-btn">Next Card →</button>
        </div>
      `;
      fb.querySelector('#sj-listen-btn').addEventListener('click', () => {
        global.SFX.speak(item.sentence, 0.94);
      });
      fb.querySelector('#sj-next-btn').addEventListener('click', () => {
        cardIdx += 1;
        currentSvg = global.SVGFactory.render(currentItem().key, currentItem().size);
        locked = false;
        if (sprintMode) {
          sprintCount++;
          if (sprintCount >= 3) {
            sprintCount = 0;
            if (S.getSnapshot().autoAdvance) S.nextStudent();
          }
        } else {
          if (S.getSnapshot().autoAdvance) S.nextStudent();
        }
        render();
      });
    }

    newRound();
  }

  global.Games = global.Games || {};
  global.Games['save-jungle'] = { mount };
})(window);
