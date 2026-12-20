/* ==========================================================================
   js/app.js — Shared Topbar, Individual Student Switcher, Roster Modal,
   Leaderboard Drawer, Toast Messages & Confetti Burst (Zero Dependencies)
   ========================================================================== */
(function (global) {
  'use strict';

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function initials(name) {
    const parts = String(name || '?').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }

  function toast(msg, kind = 'info') {
    let host = document.getElementById('toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-host';
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = `toast toast-${kind}`;
    el.textContent = msg;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  /* Simple lightweight confetti celebration on canvas */
  function confetti(count = 48) {
    let canvas = document.getElementById('confetti-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'confetti-canvas';
      document.body.appendChild(canvas);
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const colors = ['#1ea866', '#2388d9', '#f5b700', '#ef476f', '#8338ec', '#06d6a0'];
    const parts = Array.from({ length: count }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 11,
      vy: -6 - Math.random() * 9,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      c: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));
    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vr;
        p.life -= 0.014;
        if (p.life > 0 && p.y < canvas.height + 20) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      if (alive > 0 && frame < 110) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    tick();
  }

  /* Mount shared roster modal & quick student bar */
  function buildModals() {
    if (document.getElementById('roster-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'roster-modal';
    modal.className = 'modal-backdrop hidden';
    modal.innerHTML = `
      <div class="modal-card roster-modal-card" role="dialog" aria-modal="true" aria-label="Individual Students Roster & Scores">
        <div class="modal-head">
          <div>
            <h2>Individual Students & Scoreboard</h2>
            <p class="modal-sub">Up to ${global.StudentManager.MAX_STUDENTS} students • Saved automatically on this device</p>
          </div>
          <button class="icon-btn" id="close-roster-btn" aria-label="Close">✕</button>
        </div>
        <div class="roster-tabs">
          <button class="tab-btn active" data-rtab="board">Scoreboard & Turn</button>
          <button class="tab-btn" data-rtab="edit">Edit Class List</button>
        </div>
        <div id="rtab-board" class="rtab-pane">
          <div class="roster-toolbar-row">
            <label class="toggle-chip">
              <input type="checkbox" id="auto-adv-toggle">
              <span>Auto-advance to next student after turn</span>
            </label>
            <div class="btn-group">
              <button class="btn btn-sm btn-outline" id="export-csv-btn">⬇ CSV</button>
              <button class="btn btn-sm btn-danger-outline" id="reset-scores-btn">↺ Reset Scores</button>
            </div>
          </div>
          <div class="student-add-row">
            <input type="text" id="quick-add-name" maxlength="28" placeholder="Add one student name…" />
            <button class="btn btn-sm btn-primary" id="quick-add-btn">+ Add</button>
          </div>
          <div id="roster-board-list" class="roster-board-list"></div>
        </div>
        <div id="rtab-edit" class="rtab-pane hidden">
          <p class="help-text">Paste or type one student name per line (or comma-separated). Existing students keep their scores if their name stays the same.</p>
          <textarea id="bulk-names-input" rows="8" placeholder="Aiden&#10;Albert&#10;Amber&#10;..."></textarea>
          <div class="modal-actions">
            <button class="btn btn-outline" id="cancel-bulk-btn">Cancel</button>
            <button class="btn btn-primary" id="save-bulk-btn">Save Class List</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Events
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeRoster();
    });
    modal.querySelector('#close-roster-btn').addEventListener('click', closeRoster);
    modal.querySelector('#cancel-bulk-btn').addEventListener('click', () => switchTab('board'));

    modal.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.rtab));
    });

    modal.querySelector('#auto-adv-toggle').addEventListener('change', () => {
      global.StudentManager.toggleAutoAdvance();
      if (global.SFX) global.SFX.click();
    });

    modal.querySelector('#export-csv-btn').addEventListener('click', () => {
      global.StudentManager.exportCSV();
      toast('Scoreboard exported as CSV', 'success');
    });

    modal.querySelector('#reset-scores-btn').addEventListener('click', () => {
      if (confirm('Reset all student scores and streaks to 0? Names will be kept.')) {
        global.StudentManager.resetScores();
        toast('All scores reset to 0', 'info');
      }
    });

    const addInput = modal.querySelector('#quick-add-name');
    const doAdd = () => {
      const res = global.StudentManager.addStudent(addInput.value);
      if (!res.ok) return toast(res.reason, 'error');
      addInput.value = '';
      if (global.SFX) global.SFX.correct();
      toast(`Added ${res.student.name}`, 'success');
    };
    modal.querySelector('#quick-add-btn').addEventListener('click', doAdd);
    addInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doAdd();
    });

    modal.querySelector('#save-bulk-btn').addEventListener('click', () => {
      const text = modal.querySelector('#bulk-names-input').value;
      const res = global.StudentManager.replaceAll(text);
      if (!res.ok) return toast(res.reason, 'error');
      toast(`Saved ${res.count} students`, 'success');
      switchTab('board');
    });

    function switchTab(tab) {
      modal.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.rtab === tab));
      modal.querySelector('#rtab-board').classList.toggle('hidden', tab !== 'board');
      modal.querySelector('#rtab-edit').classList.toggle('hidden', tab !== 'edit');
      if (tab === 'edit') {
        modal.querySelector('#bulk-names-input').value =
          global.StudentManager.getSnapshot().students.map((s) => s.name).join('\n');
      }
    }
  }

  function openRoster() {
    buildModals();
    document.getElementById('roster-modal').classList.remove('hidden');
    renderRosterModal(global.StudentManager.getSnapshot());
  }

  function closeRoster() {
    const m = document.getElementById('roster-modal');
    if (m) m.classList.add('hidden');
  }

  function renderRosterModal(snap) {
    const m = document.getElementById('roster-modal');
    if (!m || m.classList.contains('hidden')) return;
    const tog = m.querySelector('#auto-adv-toggle');
    if (tog) tog.checked = snap.autoAdvance;
    const list = m.querySelector('#roster-board-list');
    if (!list) return;
    list.innerHTML = snap.sorted.map((s, idx) => {
      const isAct = s.id === snap.activeId;
      const acc = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) + '%' : '—';
      const medal = idx === 0 && s.score > 0 ? '🥇' : (idx === 1 && s.score > 0 ? '🥈' : (idx === 2 && s.score > 0 ? '🥉' : (idx + 1)));
      return `
        <div class="rb-row ${isAct ? 'active-row' : ''}">
          <span class="rb-rank">${medal}</span>
          <button class="rb-select" data-pick-id="${esc(s.id)}" title="Set as active student">
            <span class="stu-avatar" style="background:${s.color}">${esc(initials(s.name))}</span>
            <span class="rb-info">
              <strong>${esc(s.name)}</strong>
              <small>${s.turns} turns • ${acc} ${s.streak >= 2 ? '• 🔥' + s.streak : ''}</small>
            </span>
          </button>
          <div class="rb-score-ctrl">
            <button class="score-step" data-adj-id="${esc(s.id)}" data-delta="-1" title="-1 pt">−</button>
            <span class="rb-pts">${s.score}</span>
            <button class="score-step" data-adj-id="${esc(s.id)}" data-delta="1" title="+1 pt">+</button>
          </div>
          <button class="rb-del" data-del-id="${esc(s.id)}" title="Remove student" ${snap.students.length <= 1 ? 'disabled' : ''}>✕</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-pick-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        global.StudentManager.setActive(btn.dataset.pickId);
        if (global.SFX) global.SFX.click();
        closeRoster();
      });
    });
    list.querySelectorAll('[data-adj-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = parseInt(btn.dataset.delta, 10);
        global.StudentManager.adjustScore(btn.dataset.adjId, d);
        if (global.SFX) d > 0 ? global.SFX.bonus() : global.SFX.click();
      });
    });
    list.querySelectorAll('[data-del-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (global.StudentManager.removeStudent(btn.dataset.delId)) {
          toast('Student removed', 'info');
        }
      });
    });
  }

  /* Mount interactive Individual Student Bar inside play.html */
  function mountStudentBar(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    buildModals();
    el.innerHTML = `
      <div class="student-bar">
        <button class="active-stu-pill" id="sb-active-btn" title="Tap to switch student or view scoreboard">
          <span class="stu-avatar" id="sb-avatar">?</span>
          <span class="stu-meta">
            <span class="stu-tag">ACTIVE STUDENT</span>
            <strong id="sb-name">—</strong>
          </span>
          <span class="stu-stats">
            <span class="stu-score" id="sb-score">0 pts</span>
            <span class="stu-streak" id="sb-streak"></span>
          </span>
        </button>
        <div class="sb-actions">
          <button class="btn btn-sm btn-gold" id="sb-random-btn" title="Pick a random student fairly">🎲 Pick</button>
          <button class="btn btn-sm btn-outline" id="sb-next-btn" title="Next student">Next →</button>
          <button class="btn btn-sm btn-emerald-outline" id="sb-bonus-btn" title="Award +1 speaking bonus">+1</button>
          <button class="btn btn-sm btn-outline" id="sb-roster-btn" title="Manage students & scoreboard">👥 Roster</button>
        </div>
      </div>
    `;

    el.querySelector('#sb-active-btn').addEventListener('click', openRoster);
    el.querySelector('#sb-roster-btn').addEventListener('click', openRoster);
    el.querySelector('#sb-next-btn').addEventListener('click', () => {
      const n = global.StudentManager.nextStudent();
      if (global.SFX) global.SFX.click();
      if (n) toast(`Turn: ${n.name}`, 'info');
    });
    el.querySelector('#sb-random-btn').addEventListener('click', () => {
      const btn = el.querySelector('#sb-random-btn');
      btn.disabled = true;
      global.StudentManager.spinRandom(null, (picked) => {
        btn.disabled = false;
        toast(`Selected: ${picked.name}!`, 'success');
      });
    });
    el.querySelector('#sb-bonus-btn').addEventListener('click', () => {
      const s = global.StudentManager.adjustScore(null, 1);
      if (global.SFX) global.SFX.bonus();
      if (s) toast(`+1 bonus for ${s.name}!`, 'success');
    });

    global.StudentManager.subscribe((snap) => {
      const act = snap.active;
      if (!act) return;
      const av = document.getElementById('sb-avatar');
      const nm = document.getElementById('sb-name');
      const sc = document.getElementById('sb-score');
      const st = document.getElementById('sb-streak');
      if (av) {
        av.textContent = initials(act.name);
        av.style.background = act.color;
      }
      if (nm) nm.textContent = act.name;
      if (sc) sc.textContent = `${act.score} pt${act.score === 1 ? '' : 's'}`;
      if (st) st.textContent = act.streak >= 2 ? `🔥 ${act.streak}` : '';
      renderRosterModal(snap);
    });
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function mountFullscreenButton(btnId) {
    const b = document.getElementById(btnId);
    if (!b) return;
    const sync = () => {
      const on = !!fullscreenElement();
      b.classList.toggle('on', on);
      b.title = on ? 'Exit fullscreen' : 'Fullscreen';
      b.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Enter fullscreen');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    b.addEventListener('click', () => {
      try {
        if (!fullscreenElement()) {
          const target = document.documentElement;
          const req = target.requestFullscreen || target.webkitRequestFullscreen;
          if (req) {
            const p = req.call(target);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        } else {
          const exit = document.exitFullscreen || document.webkitExitFullscreen;
          if (exit) {
            const p = exit.call(document);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        }
      } catch (_) {}
      if (global.SFX) global.SFX.click();
    });
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    sync();
  }

  function mountSoundButton(btnId) {
    const b = document.getElementById(btnId);
    if (!b) return;
    const sync = () => {
      const m = global.SFX.isMuted();
      b.textContent = m ? '🔇' : '🔊';
      b.title = m ? 'Unmute audio' : 'Mute audio';
    };
    sync();
    b.addEventListener('click', () => {
      global.SFX.toggleMute();
      sync();
    });
  }

  global.AppUI = {
    esc,
    initials,
    toast,
    confetti,
    openRoster,
    closeRoster,
    mountStudentBar,
    mountSoundButton,
    mountFullscreenButton,
    renderRosterModal
  };
})(window);
