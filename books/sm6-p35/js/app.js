// Past Passive Studio - Main App Engine
(function () {
  const STORE_KEY = 'past_passive_studio_v1';
  const DATA = window.GAME_DATA;

  const defaultState = {
    view: 'home',
    players: [
      { name: 'Mia', score: 0 },
      { name: 'Chloe', score: 0 },
      { name: 'Zoe', score: 0 }
    ],
    activePlayer: 0,
    showGrammar: true,
    muted: false,
    useRasterImages: !!DATA.useRasterImagesDefault,
    // Game 1
    currentMysteryIdx: 0,
    solvedMysteries: {},
    // Game 2
    currentSceneIdx: 0,
    fixedHotspots: {}, // { sceneId: { hotspotId: true } }
    sceneBonusDone: {}, // { sceneId: true }
    // Game 3
    surgeonCat: 'all',
    surgeonStreak: 0,
    surgeonBest: 0,
    curedCount: 0,
    curedIds: {}
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign(structuredClone(defaultState), parsed, {
        players: parsed.players && parsed.players.length === 3 ? parsed.players : structuredClone(defaultState.players)
      });
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        players: state.players,
        activePlayer: state.activePlayer,
        showGrammar: state.showGrammar,
        muted: state.muted,
        useRasterImages: state.useRasterImages,
        solvedMysteries: state.solvedMysteries,
        fixedHotspots: state.fixedHotspots,
        sceneBonusDone: state.sceneBonusDone,
        surgeonBest: state.surgeonBest,
        curedCount: state.curedCount,
        curedIds: state.curedIds
      }));
    } catch {}
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function addPoints(pts) {
    state.players[state.activePlayer].score += pts;
    renderPlayersBar();
    saveState();
  }

  function nextTurn() {
    state.activePlayer = (state.activePlayer + 1) % 3;
    renderPlayersBar();
    saveState();
  }

  // ---------- Confetti ----------
  function fireConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#0e7c7b', '#e69b19', '#2d8a4e', '#d64662', '#3a86ff', '#ffbe0b'];
    const parts = Array.from({ length: 70 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 240,
      y: canvas.height * 0.42,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      size: Math.random() * 9 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 16,
      life: 1
    }));
    let raf;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.42;
        p.rot += p.vr;
        p.life -= 0.015;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) raf = requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (raf) cancelAnimationFrame(raf);
    step();
  }

  // ---------- Cute Inline SVG Avatar for Suspects ----------
  function suspectAvatarSVG(s) {
    return `<svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" fill="${s.bg}"/>
      <ellipse cx="40" cy="76" rx="28" ry="20" fill="${s.shirt}"/>
      <rect x="33" y="48" width="14" height="12" rx="4" fill="${s.skin}"/>
      <circle cx="40" cy="36" r="21" fill="${s.hair}"/>
      <ellipse cx="40" cy="39" rx="16" ry="17" fill="${s.skin}"/>
      <path d="M22,34 Q40,14 58,34 Q48,24 40,26 Q30,24 22,34 Z" fill="${s.hair}"/>
      <circle cx="34" cy="39" r="2.6" fill="#222"/>
      <circle cx="46" cy="39" r="2.6" fill="#222"/>
      <path d="M35,46 Q40,51 45,46" stroke="#7A4435" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="29" cy="43" r="3" fill="#FF8FA3" opacity="0.45"/>
      <circle cx="51" cy="43" r="3" fill="#FF8FA3" opacity="0.45"/>
    </svg>`;
  }

  // ---------- Global UI / Navigation ----------
  function switchView(viewName) {
    state.view = viewName;
    AudioFX.pop();
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('view-' + viewName).classList.add('active');
    const titles = {
      home: 'Past Passive Studio',
      mystery: '🕵️ Who Was It Framed By?',
      builders: '🐒 Monkey Builders',
      surgeon: '🩺 Sentence Surgeon'
    };
    document.getElementById('view-title').textContent = titles[viewName] || '';
    if (viewName === 'home') renderHome();
    if (viewName === 'mystery') renderMysteryView();
    if (viewName === 'builders') renderBuildersView();
    if (viewName === 'surgeon') renderSurgeonView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderPlayersBar() {
    const bar = document.getElementById('players-bar');
    bar.innerHTML = state.players.map((p, i) => `
      <button class="player-pill ${i === state.activePlayer ? 'active' : ''}" data-idx="${i}" title="Tap to switch active player">
        <span class="p-dot">${p.name.charAt(0).toUpperCase()}</span>
        <span>${escapeHtml(p.name)}</span>
        <span class="p-score">⭐ ${p.score}</span>
      </button>
    `).join('');
    bar.querySelectorAll('.player-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activePlayer = Number(btn.dataset.idx);
        AudioFX.pop();
        renderPlayersBar();
        saveState();
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  }

  function renderHome() {
    const solvedCount = Object.keys(state.solvedMysteries).length;
    const totalBuildingsDone = DATA.scenes.filter(s => {
      const fx = state.fixedHotspots[s.id] || {};
      return s.hotspots.every(h => fx[h.id]);
    }).length;
    const totalFixed = DATA.scenes.reduce((acc, s) => acc + Object.keys(state.fixedHotspots[s.id] || {}).length, 0);
    const totalSpots = DATA.scenes.reduce((acc, s) => acc + s.hotspots.length, 0);
    const curedUnique = Object.keys(state.curedIds).length;

    document.getElementById('home-p1').textContent = `${solvedCount} / ${DATA.mysteries.length} solved`;
    document.getElementById('home-p2').textContent = `${totalFixed} / ${totalSpots} fixed (${totalBuildingsDone} done)`;
    document.getElementById('home-p3').textContent = `${curedUnique} / ${DATA.surgeonCases.length} cured`;
    document.getElementById('img-mode-btn').textContent = state.useRasterImages ? '🖼️ Art: Custom JPG/PNG' : '🎨 Art: Built-in SVGs';
  }

  function syncTopToggles() {
    document.body.classList.toggle('show-grammar', state.showGrammar);
    const gb = document.getElementById('grammar-toggle');
    gb.classList.toggle('on', state.showGrammar);
    gb.textContent = state.showGrammar ? '✨ Grammar ON' : '✨ Grammar';
    AudioFX.setMuted(state.muted);
    const mb = document.getElementById('mute-toggle');
    mb.textContent = state.muted ? '🔇' : '🔊';
  }

  // =========================================================
  // GAME 1: WHO WAS IT FRAMED BY?
  // =========================================================
  let mysterySession = {
    mysteryId: null,
    shuffledSuspects: [],
    revealedClues: {},
    eliminated: {},
    accuseMode: false,
    solvedCulprit: false,
    builderPool: [],
    builderPlaced: [],
    builderDone: false
  };

  function initMysterySession(m) {
    if (mysterySession.mysteryId === m.id) return;
    mysterySession = {
      mysteryId: m.id,
      shuffledSuspects: shuffle(m.suspects),
      revealedClues: { 0: true }, // First clue open immediately for smooth start
      eliminated: {},
      accuseMode: false,
      solvedCulprit: false,
      builderPool: [],
      builderPlaced: [],
      builderDone: false
    };
  }

  function renderMysteryView() {
    const m = DATA.mysteries[state.currentMysteryIdx];
    initMysterySession(m);

    // Case strip
    const strip = document.getElementById('case-strip');
    strip.innerHTML = DATA.mysteries.map((c, idx) => {
      const active = idx === state.currentMysteryIdx ? 'active' : '';
      const solved = state.solvedMysteries[c.id] ? 'solved' : '';
      return `<button class="case-chip ${active} ${solved}" data-idx="${idx}">
        <span>${state.solvedMysteries[c.id] ? '✅' : c.emoji}</span>
        <span>Case ${idx + 1}</span>
      </button>`;
    }).join('');
    strip.querySelectorAll('.case-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.currentMysteryIdx = Number(btn.dataset.idx);
        mysterySession.mysteryId = null;
        AudioFX.pop();
        renderMysteryView();
      });
    });

    // Brief
    document.getElementById('m-title').textContent = `${m.emoji} Case ${state.currentMysteryIdx + 1}: ${m.title}`;
    document.getElementById('m-diff').textContent = m.difficulty;
    document.getElementById('m-setup').textContent = m.setup;

    // Clues
    const cluesEl = document.getElementById('m-clues');
    cluesEl.innerHTML = m.clues.map((c, idx) => {
      const open = !!mysterySession.revealedClues[idx];
      if (!open) {
        return `<button class="clue-card sealed" data-clue="${idx}">
          🔒 Tap to Reveal Clue #${idx + 1}
        </button>`;
      }
      return `<div class="clue-card open pop">
        <span class="clue-num">${idx + 1}</span>
        <span class="clue-text">${c.html}</span>
        <button class="btn-tts" data-say="${escapeHtml(c.html.replace(/<[^>]+>/g, ''))}" aria-label="Listen">🔊</button>
      </div>`;
    }).join('');

    cluesEl.querySelectorAll('.clue-card.sealed').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.clue);
        mysterySession.revealedClues[idx] = true;
        AudioFX.flip();
        renderMysteryView();
      });
    });
    cluesEl.querySelectorAll('.btn-tts').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        AudioFX.speak(btn.dataset.say);
      });
    });

    // Suspects
    const modeHint = document.getElementById('m-mode-hint');
    modeHint.textContent = mysterySession.solvedCulprit
      ? 'Culprit caught! Build the sentence!'
      : (mysterySession.accuseMode ? 'Tap the GUILTY suspect!' : 'Cross out innocent suspects');

    const grid = document.getElementById('m-suspects');
    grid.innerHTML = mysterySession.shuffledSuspects.map(s => {
      const isElim = !!mysterySession.eliminated[s.id];
      const isCulpritFound = mysterySession.solvedCulprit && s.id === m.culpritId;
      const cls = [
        'suspect-card',
        isElim && !isCulpritFound ? 'eliminated' : '',
        mysterySession.accuseMode && !mysterySession.solvedCulprit && !isElim ? 'accuse-highlight' : '',
        isCulpritFound ? 'culprit-found' : ''
      ].join(' ');

      const traitsHtml = Object.keys(s.traits).map(k =>
        `<div class="trait-chip"><span>${s.icons[k] || '•'}</span><span>${escapeHtml(s.traits[k])}</span></div>`
      ).join('');

      return `<div class="${cls}" data-sid="${s.id}">
        <div class="suspect-top">
          <div class="suspect-avatar">${suspectAvatarSVG(s)}</div>
          <div>
            <p class="suspect-name">${escapeHtml(s.name)}</p>
            ${isCulpritFound ? '<span style="color:#166534;font-weight:900;font-size:0.86rem;">🚨 GUILTY!</span>' : ''}
          </div>
        </div>
        <div class="traits-list">${traitsHtml}</div>
        ${!mysterySession.solvedCulprit ? `
        <div class="suspect-actions">
          <button class="s-btn elim-btn ${isElim ? 'is-out' : ''}" data-action="elim" data-sid="${s.id}">
            ${isElim ? '↩ Keep' : '✖ Cross Out'}
          </button>
          <button class="s-btn pick-btn" data-action="accuse" data-sid="${s.id}">
            👉 Accuse
          </button>
        </div>` : ''}
      </div>`;
    }).join('');

    grid.querySelectorAll('[data-action="elim"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.sid;
        mysterySession.eliminated[sid] = !mysterySession.eliminated[sid];
        mysterySession.accuseMode = false;
        AudioFX.pop();
        renderMysteryView();
      });
    });

    grid.querySelectorAll('[data-action="accuse"]').forEach(btn => {
      btn.addEventListener('click', () => handleAccuse(btn.dataset.sid, m));
    });

    // Footer buttons
    const revealAllBtn = document.getElementById('m-reveal-all');
    const allOpen = m.clues.every((_, i) => mysterySession.revealedClues[i]);
    revealAllBtn.disabled = allOpen;
    revealAllBtn.style.opacity = allOpen ? '0.5' : '1';

    // Builder Box
    const bWrap = document.getElementById('m-builder-wrap');
    if (mysterySession.solvedCulprit) {
      bWrap.style.display = 'block';
      renderMysteryBuilder(m);
    } else {
      bWrap.style.display = 'none';
    }
  }

  function setMysteryBanner(msg, type) {
    const el = document.getElementById('m-feedback');
    if (!msg) {
      el.className = 'feedback-banner';
      el.textContent = '';
      return;
    }
    el.className = `feedback-banner show ${type}`;
    el.innerHTML = msg;
  }

  function handleAccuse(sid, m) {
    const openCount = Object.keys(mysterySession.revealedClues).length;
    if (sid === m.culpritId) {
      mysterySession.solvedCulprit = true;
      mysterySession.accuseMode = false;
      mysterySession.builderPlaced = [];
      mysterySession.builderPool = shuffle([...m.builder.answer, ...m.builder.distractors]).map((w, i) => ({ id: i, text: w }));
      mysterySession.builderDone = false;
      AudioFX.correct();
      const bonus = openCount <= 3 ? 25 : 20;
      addPoints(bonus);
      setMysteryBanner(`🎉 Correct! It was <b>${escapeHtml(m.suspects.find(s=>s.id===sid).name)}</b>! (+${bonus} pts for ${escapeHtml(state.players[state.activePlayer].name)})`, 'ok');
      renderMysteryView();
    } else {
      AudioFX.wrong();
      const suspect = m.suspects.find(s => s.id === sid);
      // Find first clue that rules this suspect out!
      let clueTip = 'Check all the clues carefully and try again!';
      for (let i = 0; i < m.clues.length; i++) {
        for (const [k, v] of Object.entries(m.clues[i].check)) {
          if (suspect.traits[k] !== v) {
            if (!mysterySession.revealedClues[i]) {
              clueTip = `Not quite! Try revealing <b>Clue #${i + 1}</b> first!`;
            } else {
              clueTip = `Not <b>${escapeHtml(suspect.name)}</b>! Re-read <b>Clue #${i + 1}</b> carefully.`;
            }
            break;
          }
        }
        if (clueTip !== 'Check all the clues carefully and try again!') break;
      }
      setMysteryBanner(`🤔 ${clueTip}`, 'bad');
      const card = document.querySelector(`.suspect-card[data-sid="${sid}"]`);
      if (card) {
        card.classList.add('wrong-pick', 'shake');
        setTimeout(() => card.classList.remove('shake'), 400);
      }
    }
  }

  function renderMysteryBuilder(m) {
    const bWrap = document.getElementById('m-builder-wrap');
    if (mysterySession.builderDone) {
      const fullSent = m.builder.answer.join(' ');
      bWrap.innerHTML = `<div class="builder-box pop" style="border-color:var(--ok);background:#f3fcf6;">
        <h4 style="color:#166534;">✅ Case Closed!</h4>
        <p style="font-size:1.3rem;font-weight:900;margin:4px 0 10px;">${escapeHtml(fullSent)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button class="btn-tts" id="m-say-ans">🔊 Listen</button>
          <button class="btn btn-ok" id="m-next-case">Next Mystery →</button>
        </div>
        <div class="logic-proof"><strong>🔍 Logic Check:</strong> ${escapeHtml(m.proof)}</div>
      </div>`;
      document.getElementById('m-say-ans').addEventListener('click', () => AudioFX.speak(fullSent));
      document.getElementById('m-next-case').addEventListener('click', () => {
        nextTurn();
        state.currentMysteryIdx = (state.currentMysteryIdx + 1) % DATA.mysteries.length;
        mysterySession.mysteryId = null;
        setMysteryBanner('', '');
        AudioFX.pop();
        renderMysteryView();
      });
      return;
    }

    const usedIds = new Set(mysterySession.builderPlaced.map(x => x.id));
    bWrap.innerHTML = `<div class="builder-box pop">
      <h4>🧩 Step 2: ${escapeHtml(m.builder.prompt)}</h4>
      <div class="builder-slots" id="b-slots">
        ${mysterySession.builderPlaced.length
          ? mysterySession.builderPlaced.map(item => `<button class="word-tile placed" data-rm="${item.id}">${escapeHtml(item.text)}</button>`).join('')
          : '<span style="color:#a18345;font-weight:700;">Tap word tiles below in order...</span>'}
      </div>
      <div class="builder-bank" id="b-bank">
        ${mysterySession.builderPool.filter(x => !usedIds.has(x.id)).map(item =>
          `<button class="word-tile" data-add="${item.id}">${escapeHtml(item.text)}</button>`
        ).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary-g1" id="b-check">Check Sentence</button>
        <button class="btn btn-ghost" id="b-clear">Clear</button>
      </div>
    </div>`;

    bWrap.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.add);
        const item = mysterySession.builderPool.find(x => x.id === id);
        if (item) mysterySession.builderPlaced.push(item);
        AudioFX.pop();
        renderMysteryBuilder(m);
      });
    });
    bWrap.querySelectorAll('[data-rm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.rm);
        mysterySession.builderPlaced = mysterySession.builderPlaced.filter(x => x.id !== id);
        AudioFX.pop();
        renderMysteryBuilder(m);
      });
    });
    document.getElementById('b-clear').addEventListener('click', () => {
      mysterySession.builderPlaced = [];
      AudioFX.pop();
      renderMysteryBuilder(m);
    });
    document.getElementById('b-check').addEventListener('click', () => {
      const attempt = mysterySession.builderPlaced.map(x => x.text).join(' ');
      const target = m.builder.answer.join(' ');
      if (attempt === target) {
        mysterySession.builderDone = true;
        state.solvedMysteries[m.id] = true;
        addPoints(10);
        AudioFX.fanfare();
        fireConfetti();
        setMysteryBanner(`🏆 Brilliant! Bonus +10 pts for the Past Passive sentence!`, 'ok');
        renderMysteryView();
      } else {
        AudioFX.wrong();
        setMysteryBanner(`Almost! Remember: <b>Subject + was/were + past participle + by + person</b>.`, 'warn');
      }
    });
  }

  // =========================================================
  // GAME 2: MONKEY BUILDERS
  // =========================================================
  let activeHotspotId = null;

  function renderBuildersView() {
    const s = DATA.scenes[state.currentSceneIdx];
    const fixedMap = state.fixedHotspots[s.id] || {};
    const fixedCount = s.hotspots.filter(h => fixedMap[h.id]).length;
    const allFixed = fixedCount === s.hotspots.length;

    // Scene Tabs
    const tabs = document.getElementById('b-scene-tabs');
    tabs.innerHTML = DATA.scenes.map((sc, idx) => {
      const fm = state.fixedHotspots[sc.id] || {};
      const cnt = sc.hotspots.filter(h => fm[h.id]).length;
      return `<button class="scene-tab ${idx === state.currentSceneIdx ? 'active' : ''}" data-idx="${idx}">
        <span>${sc.emoji}</span>
        <span>${escapeHtml(sc.title)}</span>
        <span class="tab-count">${cnt}/${sc.hotspots.length}</span>
      </button>`;
    }).join('');
    tabs.querySelectorAll('.scene-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        state.currentSceneIdx = Number(btn.dataset.idx);
        activeHotspotId = null;
        AudioFX.pop();
        renderBuildersView();
      });
    });

    // Pick default active hotspot
    if (!activeHotspotId || !s.hotspots.some(h => h.id === activeHotspotId)) {
      const firstUnfixed = s.hotspots.find(h => !fixedMap[h.id]);
      activeHotspotId = firstUnfixed ? firstUnfixed.id : s.hotspots[0].id;
    }

    // Scene Stage Image & Pins
    const stage = document.getElementById('b-stage');
    const imgSrc = state.useRasterImages ? s.rasterPath : s.svgPath;
    stage.innerHTML = `
      <img src="${imgSrc}" alt="${escapeHtml(s.title)}" onerror="this.onerror=null;this.src='${s.svgPath}';" />
      ${s.hotspots.map((h, i) => {
        const isFixed = !!fixedMap[h.id];
        const isSel = h.id === activeHotspotId;
        return `<button class="hotspot-pin ${isFixed ? 'fixed' : ''} ${isSel ? 'selected' : ''}"
          style="left:${h.x}%;top:${h.y}%;"
          data-hid="${h.id}"
          aria-label="${escapeHtml(h.label)}">${isFixed ? '✓' : (i + 1)}</button>`;
      }).join('')}
    `;
    stage.querySelectorAll('.hotspot-pin').forEach(pin => {
      pin.addEventListener('click', () => {
        activeHotspotId = pin.dataset.hid;
        AudioFX.pop();
        renderBuildersView();
      });
    });

    // Right Panel
    document.getElementById('b-title').textContent = `${s.emoji} ${s.title}`;
    document.getElementById('b-count').textContent = `${fixedCount} / ${s.hotspots.length} fixed`;
    document.getElementById('b-progress-fill').style.width = `${(fixedCount / s.hotspots.length) * 100}%`;

    const body = document.getElementById('b-panel-body');

    if (allFixed && !state.sceneBonusDone[s.id]) {
      body.innerHTML = `<div class="pop">
        <div class="defect-badge" style="background:var(--ok-soft);color:#14532d;border-color:var(--ok);">🎉 All ${s.hotspots.length} Mistakes Found!</div>
        <h3 style="margin:6px 0 8px;font-size:1.35rem;">Bonus Speaking Round!</h3>
        <p style="font-size:1.12rem;font-weight:800;margin:0 0 6px;">${escapeHtml(s.whoQuestion)}</p>
        <p style="color:var(--ink-muted);margin:0 0 10px;font-size:0.95rem;">Say aloud: <i>"This building was built by ___!"</i></p>
        <div class="builder-bonus-grid">
          ${shuffle(s.whoOptions).map(opt =>
            `<button class="choice-btn" style="font-size:1.05rem;min-height:54px;" data-who="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`
          ).join('')}
        </div>
        <div id="b-feedback" class="feedback-banner"></div>
      </div>`;
      body.querySelectorAll('[data-who]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.who === s.whoAnswer) {
            state.sceneBonusDone[s.id] = true;
            addPoints(15);
            AudioFX.fanfare();
            fireConfetti();
            renderBuildersView();
          } else {
            AudioFX.wrong();
            btn.classList.add('wrong', 'shake');
            const fb = document.getElementById('b-feedback');
            fb.className = 'feedback-banner show warn';
            fb.textContent = 'Hmm, good silly guess! Try another one!';
          }
        });
      });
      return;
    }

    if (allFixed && state.sceneBonusDone[s.id]) {
      body.innerHTML = `<div class="pop">
        <div class="defect-badge" style="background:var(--ok-soft);color:#14532d;border-color:var(--ok);">🏆 Building Complete!</div>
        <p class="defect-sentence" style="background:var(--ok-soft);border-color:var(--ok);color:#14532d;">${escapeHtml(s.whoSentence)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-tts" id="b-say-final">🔊 Listen</button>
          <button class="btn btn-primary-g2" id="b-next-scene">Next Building →</button>
          <button class="btn btn-ghost" id="b-replay-scene">Play Again</button>
        </div>
      </div>`;
      document.getElementById('b-say-final').addEventListener('click', () => AudioFX.speak(s.whoSentence));
      document.getElementById('b-next-scene').addEventListener('click', () => {
        state.currentSceneIdx = (state.currentSceneIdx + 1) % DATA.scenes.length;
        activeHotspotId = null;
        AudioFX.pop();
        renderBuildersView();
      });
      document.getElementById('b-replay-scene').addEventListener('click', () => {
        delete state.fixedHotspots[s.id];
        delete state.sceneBonusDone[s.id];
        activeHotspotId = null;
        saveState();
        renderBuildersView();
      });
      return;
    }

    // Active Defect Card
    const hIdx = s.hotspots.findIndex(h => h.id === activeHotspotId);
    const h = s.hotspots[hIdx];
    const isFixed = !!fixedMap[h.id];
    const sentHtml = h.sentence.replace('____', isFixed
      ? `<span class="blank-slot filled">${escapeHtml(h.answer)}</span>`
      : `<span class="blank-slot">? ? ?</span>`);

    if (isFixed) {
      const fullSent = h.sentence.replace('____', h.answer);
      body.innerHTML = `<div class="pop">
        <div class="defect-badge" style="background:var(--ok-soft);color:#14532d;border-color:var(--ok);">✅ Spot #${hIdx+1}: ${escapeHtml(h.label)}</div>
        <p class="defect-sentence">${sentHtml}</p>
        <p style="font-weight:700;color:#14532d;background:var(--ok-soft);padding:10px 12px;border-radius:12px;">💡 ${escapeHtml(h.tip)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button class="btn-tts" id="b-say-spot">🔊 Listen</button>
          <button class="btn btn-primary-g2" id="b-next-spot">Next Mistake →</button>
        </div>
      </div>`;
      document.getElementById('b-say-spot').addEventListener('click', () => AudioFX.speak(fullSent));
      document.getElementById('b-next-spot').addEventListener('click', () => {
        const nxt = s.hotspots.find(x => !fixedMap[x.id]);
        activeHotspotId = nxt ? nxt.id : h.id;
        AudioFX.pop();
        renderBuildersView();
      });
      return;
    }

    // Shuffle options deterministically per hotspot render
    const opts = shuffle(h.options);
    body.innerHTML = `<div class="pop">
      <div class="defect-badge">${h.emoji} Spot #${hIdx+1}: ${escapeHtml(h.label)}</div>
      <p class="defect-sentence">${sentHtml}</p>
      <div class="choices-col">
        ${opts.map(opt => `<button class="choice-btn" data-opt="${escapeHtml(opt)}"><span>${escapeHtml(opt)}</span><span>→</span></button>`).join('')}
      </div>
      <div id="b-feedback" class="feedback-banner"></div>
    </div>`;

    body.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.opt;
        if (chosen === h.answer) {
          if (!state.fixedHotspots[s.id]) state.fixedHotspots[s.id] = {};
          state.fixedHotspots[s.id][h.id] = true;
          btn.classList.add('correct');
          AudioFX.correct();
          addPoints(10);
          nextTurn();
          saveState();
          // Brief celebrate then show next unfixed or bonus!
          setTimeout(() => {
            const fm = state.fixedHotspots[s.id] || {};
            const nxt = s.hotspots.find(x => !fm[x.id]);
            if (nxt) activeHotspotId = nxt.id;
            renderBuildersView();
          }, 520);
        } else {
          AudioFX.wrong();
          btn.classList.add('wrong', 'shake');
          setTimeout(() => btn.classList.remove('shake'), 380);
          const fb = document.getElementById('b-feedback');
          fb.className = 'feedback-banner show warn';
          fb.innerHTML = `💡 <b>Tip:</b> ${escapeHtml(h.tip)}`;
        }
      });
    });
  }

  // =========================================================
  // GAME 3: SENTENCE SURGEON (50 Cases)
  // =========================================================
  let surgeonDeck = [];
  let surgeonIdx = 0;
  let surgeonFixed = {}; // { wordIdx: chosenText }
  let surgeonHealthyTaps = {};
  let surgeonSelectedWord = null;
  let surgeonMistakeMade = false;

  function buildSurgeonDeck(cat, doShuffle) {
    let list = DATA.surgeonCases.map((c, globalIdx) => ({ ...c, globalIdx }));
    if (cat !== 'all') list = list.filter(c => c.cat === cat);
    surgeonDeck = doShuffle ? shuffle(list) : list;
    surgeonIdx = 0;
    resetCurrentSurgery();
  }

  function resetCurrentSurgery() {
    surgeonFixed = {};
    surgeonHealthyTaps = {};
    surgeonSelectedWord = null;
    surgeonMistakeMade = false;
  }

  function renderSurgeonView() {
    if (!surgeonDeck.length) buildSurgeonDeck(state.surgeonCat, true);
    const sc = surgeonDeck[surgeonIdx];
    const totalFixes = Object.keys(sc.fixes).length;
    const fixedSoFar = Object.keys(surgeonFixed).length;
    const isCured = fixedSoFar === totalFixes;

    const counts = {
      all: DATA.surgeonCases.length,
      everyday: DATA.surgeonCases.filter(x => x.cat === 'everyday').length,
      history: DATA.surgeonCases.filter(x => x.cat === 'history').length,
      negatives: DATA.surgeonCases.filter(x => x.cat === 'negatives').length,
      irregular: DATA.surgeonCases.filter(x => x.cat === 'irregular').length
    };
    const catLabels = {
      all: `All (${counts.all})`,
      everyday: `Everyday (${counts.everyday})`,
      history: `History & Egypt (${counts.history})`,
      negatives: `Negatives & ? (${counts.negatives})`,
      irregular: `Irregular (${counts.irregular})`
    };

    const catsEl = document.getElementById('s-cats');
    catsEl.innerHTML = Object.keys(catLabels).map(k =>
      `<button class="cat-pill ${state.surgeonCat === k ? 'active' : ''}" data-cat="${k}">${catLabels[k]}</button>`
    ).join('');
    catsEl.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.surgeonCat = btn.dataset.cat;
        buildSurgeonDeck(state.surgeonCat, true);
        AudioFX.pop();
        renderSurgeonView();
      });
    });

    document.getElementById('s-streak').textContent = `🔥 Streak: ${state.surgeonStreak}`;
    document.getElementById('s-best').textContent = `🏆 Best: ${state.surgeonBest}`;
    document.getElementById('s-progress').textContent = `Case ${surgeonIdx + 1} / ${surgeonDeck.length}`;

    const counter = document.getElementById('s-counter');
    if (isCured) {
      counter.className = 'mistake-counter done';
      counter.textContent = '✅ Patient Cured!';
    } else {
      const rem = totalFixes - fixedSoFar;
      counter.className = 'mistake-counter';
      counter.textContent = `🩺 Find ${rem} mistake${rem > 1 ? 's' : ''}!`;
    }

    const stage = document.getElementById('s-words');
    stage.innerHTML = sc.words.map((w, i) => {
      const fixedVal = surgeonFixed[i];
      const isHealthy = !!surgeonHealthyTaps[i];
      const isSel = surgeonSelectedWord === i;
      const display = fixedVal ? fixedVal : w;
      const cls = [
        'surg-word',
        fixedVal ? 'cured' : '',
        isHealthy ? 'healthy' : '',
        isSel ? 'selected' : ''
      ].join(' ');
      return `<button class="${cls}" data-wi="${i}">${escapeHtml(display)}</button>`;
    }).join('');

    stage.querySelectorAll('.surg-word').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isCured) return;
        const wi = Number(btn.dataset.wi);
        if (surgeonFixed[wi]) return;
        if (sc.fixes[wi]) {
          surgeonSelectedWord = wi;
          AudioFX.flip();
          setSurgeonFeedback('', '');
          renderSurgeonView();
        } else {
          surgeonHealthyTaps[wi] = true;
          AudioFX.healthy();
          btn.classList.add('healthy');
          setSurgeonFeedback(`💚 "<b>${escapeHtml(sc.words[wi])}</b>" is healthy! Keep looking for the wrong word.`, 'ok');
        }
      });
    });

    // Surgery Tray
    const tray = document.getElementById('s-tray');
    if (surgeonSelectedWord !== null && !isCured) {
      const wi = surgeonSelectedWord;
      const opts = shuffle(sc.fixes[wi]);
      tray.className = 'surgery-tray show';
      tray.innerHTML = `
        <p class="tray-title">Replace "<u>${escapeHtml(sc.words[wi])}</u>" with the healthy word:</p>
        <div class="tray-options">
          ${opts.map(opt => `<button class="tray-btn" data-rep="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`).join('')}
        </div>`;
      tray.querySelectorAll('.tray-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const correctWord = sc.fixes[wi][0];
          if (btn.dataset.rep === correctWord) {
            // Preserve trailing punctuation if original word had it
            let finalText = correctWord;
            const orig = sc.words[wi];
            const punct = orig.match(/[.,!?]+$/);
            if (punct && !/[.,!?]+$/.test(finalText)) finalText += punct[0];
            surgeonFixed[wi] = finalText;
            surgeonSelectedWord = null;
            const nowDone = Object.keys(surgeonFixed).length === Object.keys(sc.fixes).length;
            if (nowDone) {
              if (!surgeonMistakeMade) {
                state.surgeonStreak++;
                if (state.surgeonStreak > state.surgeonBest) state.surgeonBest = state.surgeonStreak;
              } else {
                state.surgeonStreak = 1;
              }
              state.curedIds[sc.globalIdx] = true;
              state.curedCount++;
              const pts = state.surgeonStreak >= 3 ? 15 : 10;
              addPoints(pts);
              AudioFX.correct();
              if (state.surgeonStreak > 0 && state.surgeonStreak % 5 === 0) fireConfetti();
              const curedSentence = sc.words.map((w, idx) => surgeonFixed[idx] || w).join(' ');
              setSurgeonFeedback(`🎉 <b>Fixed!</b> ${escapeHtml(sc.explain)} (+${pts} pts for ${escapeHtml(state.players[state.activePlayer].name)})`, 'ok');
              document.getElementById('s-listen-btn').dataset.say = curedSentence;
            } else {
              AudioFX.pop();
              setSurgeonFeedback(`👍 Great fix! Now find the <b>other</b> mistake in this sentence.`, 'warn');
            }
            saveState();
            renderSurgeonView();
          } else {
            surgeonMistakeMade = true;
            state.surgeonStreak = 0;
            AudioFX.wrong();
            btn.classList.add('wrong', 'shake');
            setTimeout(() => btn.classList.remove('shake'), 380);
            setSurgeonFeedback(`Not quite! Remember: <b>was/were + past participle</b>.`, 'bad');
            document.getElementById('s-streak').textContent = `🔥 Streak: 0`;
          }
        });
      });
    } else {
      tray.className = 'surgery-tray';
      tray.innerHTML = '';
    }

    const listenBtn = document.getElementById('s-listen-btn');
    listenBtn.style.display = isCured ? 'inline-flex' : 'none';
    if (isCured) {
      listenBtn.dataset.say = sc.words.map((w, idx) => surgeonFixed[idx] || w).join(' ');
    }
    document.getElementById('s-next-btn').textContent = isCured ? 'Next Patient →' : 'Skip →';
    document.getElementById('s-next-btn').className = isCured ? 'btn btn-ok btn-lg' : 'btn btn-ghost';
  }

  function setSurgeonFeedback(html, type) {
    const el = document.getElementById('s-feedback');
    if (!html) { el.className = 'feedback-banner'; el.innerHTML = ''; return; }
    el.className = `feedback-banner show ${type}`;
    el.innerHTML = html;
  }

  // ---------- Modals ----------
  function openNamesModal() {
    const body = document.getElementById('names-modal-body');
    body.innerHTML = state.players.map((p, i) => `
      <div class="name-edit-row">
        <span class="p-dot" style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:900;background:${i===0?'var(--p1)':i===1?'var(--p2)':'var(--p3)'};">${i+1}</span>
        <input type="text" maxlength="14" value="${escapeHtml(p.name)}" id="name-inp-${i}" />
      </div>
    `).join('') + `
      <p style="font-size:0.88rem;color:var(--ink-muted);margin:6px 0 6px;font-weight:700;">Quick tap presets (fills next empty/selected slot):</p>
      <div class="preset-chips">
        ${DATA.presetNames.map(n => `<button class="preset-chip" data-pname="${escapeHtml(n)}">${escapeHtml(n)}</button>`).join('')}
      </div>`;
    let targetSlot = 0;
    body.querySelectorAll('input').forEach((inp, idx) => {
      inp.addEventListener('focus', () => targetSlot = idx);
    });
    body.querySelectorAll('.preset-chip').forEach(ch => {
      ch.addEventListener('click', () => {
        document.getElementById('name-inp-' + targetSlot).value = ch.dataset.pname;
        targetSlot = (targetSlot + 1) % 3;
        AudioFX.pop();
      });
    });
    document.getElementById('names-modal').classList.add('open');
  }

  // ---------- Wire Events ----------
  document.addEventListener('DOMContentLoaded', () => {
    syncTopToggles();
    renderPlayersBar();
    renderHome();

    document.getElementById('btn-home').addEventListener('click', () => switchView('home'));
    document.getElementById('card-g1').addEventListener('click', () => switchView('mystery'));
    document.getElementById('card-g2').addEventListener('click', () => switchView('builders'));
    document.getElementById('card-g3').addEventListener('click', () => {
      if (!surgeonDeck.length) buildSurgeonDeck(state.surgeonCat, true);
      switchView('surgeon');
    });

    document.getElementById('grammar-toggle').addEventListener('click', () => {
      state.showGrammar = !state.showGrammar;
      syncTopToggles();
      saveState();
      AudioFX.pop();
    });

    document.getElementById('mute-toggle').addEventListener('click', () => {
      state.muted = !state.muted;
      syncTopToggles();
      saveState();
      if (!state.muted) AudioFX.pop();
    });

    document.getElementById('fs-toggle').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      AudioFX.pop();
    });

    document.getElementById('edit-names-btn').addEventListener('click', openNamesModal);
    document.getElementById('names-cancel').addEventListener('click', () => {
      document.getElementById('names-modal').classList.remove('open');
    });
    document.getElementById('names-save').addEventListener('click', () => {
      for (let i = 0; i < 3; i++) {
        const val = document.getElementById('name-inp-' + i).value.trim();
        if (val) state.players[i].name = val;
      }
      saveState();
      renderPlayersBar();
      document.getElementById('names-modal').classList.remove('open');
      AudioFX.correct();
    });

    document.getElementById('img-mode-btn').addEventListener('click', () => {
      state.useRasterImages = !state.useRasterImages;
      saveState();
      renderHome();
      AudioFX.pop();
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
      document.getElementById('reset-modal').classList.add('open');
    });
    document.getElementById('reset-cancel').addEventListener('click', () => {
      document.getElementById('reset-modal').classList.remove('open');
    });
    document.getElementById('reset-confirm').addEventListener('click', () => {
      localStorage.removeItem(STORE_KEY);
      state = structuredClone(defaultState);
      mysterySession.mysteryId = null;
      activeHotspotId = null;
      surgeonDeck = [];
      syncTopToggles();
      renderPlayersBar();
      renderHome();
      document.getElementById('reset-modal').classList.remove('open');
      AudioFX.pop();
    });

    // Game 1 controls
    document.getElementById('m-say-setup').addEventListener('click', () => {
      AudioFX.speak(DATA.mysteries[state.currentMysteryIdx].setup);
    });
    document.getElementById('m-reveal-all').addEventListener('click', () => {
      const m = DATA.mysteries[state.currentMysteryIdx];
      m.clues.forEach((_, i) => mysterySession.revealedClues[i] = true);
      AudioFX.flip();
      renderMysteryView();
    });
    document.getElementById('m-hint-btn').addEventListener('click', () => {
      const m = DATA.mysteries[state.currentMysteryIdx];
      setMysteryBanner(`💡 <b>Hint:</b> ${escapeHtml(m.hint)}`, 'warn');
      AudioFX.pop();
    });
    document.getElementById('m-random-btn').addEventListener('click', () => {
      const unsolved = DATA.mysteries.map((m, i) => state.solvedMysteries[m.id] ? -1 : i).filter(i => i >= 0);
      const pool = unsolved.length ? unsolved : DATA.mysteries.map((_, i) => i);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      state.currentMysteryIdx = pick;
      mysterySession.mysteryId = null;
      setMysteryBanner('', '');
      AudioFX.flip();
      renderMysteryView();
    });

    // Game 3 controls
    document.getElementById('s-shuffle-btn').addEventListener('click', () => {
      buildSurgeonDeck(state.surgeonCat, true);
      setSurgeonFeedback('', '');
      AudioFX.flip();
      renderSurgeonView();
    });
    document.getElementById('s-listen-btn').addEventListener('click', (e) => {
      if (e.currentTarget.dataset.say) AudioFX.speak(e.currentTarget.dataset.say);
    });
    document.getElementById('s-hint-btn').addEventListener('click', () => {
      const sc = surgeonDeck[surgeonIdx];
      const nextWrongIdx = Object.keys(sc.fixes).map(Number).find(i => !surgeonFixed[i]);
      if (nextWrongIdx !== undefined) {
        surgeonSelectedWord = nextWrongIdx;
        AudioFX.pop();
        setSurgeonFeedback(`💡 Look closely at the highlighted word: "<b>${escapeHtml(sc.words[nextWrongIdx])}</b>"`, 'warn');
        renderSurgeonView();
      }
    });
    document.getElementById('s-next-btn').addEventListener('click', () => {
      const sc = surgeonDeck[surgeonIdx];
      if (Object.keys(surgeonFixed).length === Object.keys(sc.fixes).length) {
        nextTurn();
      }
      surgeonIdx = (surgeonIdx + 1) % surgeonDeck.length;
      resetCurrentSurgery();
      setSurgeonFeedback('', '');
      AudioFX.pop();
      renderSurgeonView();
    });
  });
})();
