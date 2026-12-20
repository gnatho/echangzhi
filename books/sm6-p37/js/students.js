/* ==========================================================================
   js/students.js — Individual Student Roster & Score Manager (NO TEAMS)
   Supports up to 60 individual students, fair random picker, streak/accuracy
   tracking, manual bonus +/-1, CSV export, and full localStorage persistence.
   ========================================================================== */
(function (global) {
  'use strict';

  const PFX = global.UNIT_CONFIG?.storagePrefix || 'sm6_p37_';
  const STORE_KEY = PFX + 'students_v1';
  const MAX_STUDENTS = global.UNIT_CONFIG?.maxStudents || 60;

  const AVATAR_COLORS = [
    '#1ea866', '#2388d9', '#e59219', '#d9486b',
    '#7c4dff', '#0097a7', '#e65c2e', '#5c8d27',
    '#c03982', '#3960d4', '#b87616', '#287a6a'
  ];

  // Fallback roster = the 25 single-name usernames from ../../data/students.js (A–Z),
  // matching the class roster used by Super Minds 6 Page 35.
  const DEFAULT_NAMES = ['Aiden', 'Albert', 'Amber', 'Amy', 'Angela', 'Anna', 'Clarence', 'Donnie', 'Draco', 'Emily', 'Emma', 'Ethan', 'Harry', 'Jason', 'Joy', 'Leo', 'Mia', 'Noah', 'Qiqi', 'Ridge', 'Stephen', 'Summer', 'Tiger', 'Vivian', 'Zoe'];

  // Real class roster comes from ../../data/students.js (single-name usernames, sorted A–Z).
  function rosterNames() {
    try {
      if (typeof students !== 'undefined' && Array.isArray(students) && students.length) {
        const names = students
          .map((s) => String(s && s.username != null ? s.username : '').trim())
          .filter((n) => n && !/\s/.test(n))
          .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
        if (names.length) return names;
      }
    } catch (_) {}
    return DEFAULT_NAMES;
  }

  const listeners = new Set();

  function makeStudent(name, idx) {
    const clean = String(name || '').trim().slice(0, 28);
    return {
      id: 'stu_' + Math.random().toString(36).slice(2, 9) + '_' + idx,
      name: clean,
      color: AVATAR_COLORS[idx % AVATAR_COLORS.length],
      score: 0,
      streak: 0,
      turns: 0,
      correct: 0,
      attempts: 0
    };
  }

  function defaultState() {
    const list = rosterNames().map((n, i) => makeStudent(n, i));
    return {
      students: list,
      activeId: list[0]?.id || null,
      autoAdvance: true,
      isDemo: false
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.students) || parsed.students.length === 0) {
        return defaultState();
      }
      if (!parsed.students.some((s) => s.id === parsed.activeId)) {
        parsed.activeId = parsed.students[0].id;
      }
      if (typeof parsed.autoAdvance !== 'boolean') parsed.autoAdvance = true;
      return parsed;
    } catch (_) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
    listeners.forEach((fn) => {
      try { fn(getSnapshot()); } catch (_) {}
    });
  }

  function getSnapshot() {
    const active = state.students.find((s) => s.id === state.activeId) || state.students[0] || null;
    const sorted = [...state.students].sort((a, b) => b.score - a.score || b.correct - a.correct || a.name.localeCompare(b.name));
    return {
      students: state.students,
      activeId: active ? active.id : null,
      active,
      sorted,
      autoAdvance: state.autoAdvance,
      isDemo: !!state.isDemo
    };
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(getSnapshot());
    return () => listeners.delete(fn);
  }

  function setActive(id) {
    if (!state.students.some((s) => s.id === id)) return;
    state.activeId = id;
    save();
  }

  function nextStudent() {
    if (state.students.length === 0) return null;
    const idx = state.students.findIndex((s) => s.id === state.activeId);
    const next = state.students[(idx + 1) % state.students.length];
    state.activeId = next.id;
    save();
    return next;
  }

  function pickFairRandomId() {
    if (state.students.length === 0) return null;
    if (state.students.length === 1) return state.students[0].id;
    const minTurns = Math.min(...state.students.map((s) => s.turns));
    let pool = state.students.filter((s) => s.turns === minTurns && s.id !== state.activeId);
    if (pool.length === 0) pool = state.students.filter((s) => s.turns === minTurns);
    if (pool.length === 0) pool = state.students;
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  function spinRandom(onTick, onDone) {
    if (state.students.length === 0) return;
    const targetId = pickFairRandomId();
    const steps = Math.min(18, Math.max(9, state.students.length + 5));
    let i = 0;
    function step() {
      i++;
      const isLast = i >= steps;
      const picked = isLast
        ? state.students.find((s) => s.id === targetId)
        : state.students[Math.floor(Math.random() * state.students.length)];
      state.activeId = picked.id;
      if (global.SFX) isLast ? global.SFX.bonus() : global.SFX.tick();
      save();
      if (onTick) onTick(picked, isLast);
      if (isLast) {
        if (onDone) onDone(picked);
        return;
      }
      const delay = 55 + Math.pow(i / steps, 2.2) * 185;
      setTimeout(step, delay);
    }
    step();
  }

  function recordResult(id, isCorrect, pts = 1, countTurn = true) {
    const stu = state.students.find((s) => s.id === (id || state.activeId));
    if (!stu) return null;
    stu.attempts += 1;
    if (countTurn) stu.turns += 1;
    if (isCorrect) {
      stu.correct += 1;
      stu.streak += 1;
      stu.score = Math.max(0, stu.score + pts);
    } else {
      stu.streak = 0;
    }
    save();
    return stu;
  }

  function adjustScore(id, delta) {
    const stu = state.students.find((s) => s.id === (id || state.activeId));
    if (!stu) return null;
    stu.score = Math.max(0, stu.score + delta);
    save();
    return stu;
  }

  function addStudent(name) {
    const clean = String(name || '').trim().slice(0, 28);
    if (!clean) return { ok: false, reason: 'Enter a student name.' };
    if (state.students.length >= MAX_STUDENTS) {
      return { ok: false, reason: `Maximum ${MAX_STUDENTS} students reached.` };
    }
    const stu = makeStudent(clean, state.students.length);
    state.students.push(stu);
    state.activeId = stu.id;
    state.isDemo = false;
    save();
    return { ok: true, student: stu };
  }

  function removeStudent(id) {
    if (state.students.length <= 1) return false;
    state.students = state.students.filter((s) => s.id !== id);
    if (state.activeId === id) {
      state.activeId = state.students[0].id;
    }
    state.isDemo = false;
    save();
    return true;
  }

  function replaceAll(rawText) {
    const names = String(rawText || '')
      .split(/[\n,;]+/)
      .map((s) => s.trim().slice(0, 28))
      .filter(Boolean)
      .slice(0, MAX_STUDENTS);
    if (names.length === 0) return { ok: false, reason: 'Add at least one student name.' };
    const existingByName = new Map(state.students.map((s) => [s.name.toLowerCase(), s]));
    state.students = names.map((name, i) => {
      const old = existingByName.get(name.toLowerCase());
      if (old) {
        return { ...old, name, color: AVATAR_COLORS[i % AVATAR_COLORS.length] };
      }
      return makeStudent(name, i);
    });
    state.activeId = state.students[0].id;
    state.isDemo = false;
    save();
    return { ok: true, count: state.students.length };
  }

  function resetScores() {
    state.students.forEach((s) => {
      s.score = 0;
      s.streak = 0;
      s.turns = 0;
      s.correct = 0;
      s.attempts = 0;
    });
    save();
  }

  function toggleAutoAdvance() {
    state.autoAdvance = !state.autoAdvance;
    save();
    return state.autoAdvance;
  }

  function exportCSV() {
    const rows = [['Rank', 'Student', 'Score', 'Correct', 'Attempts', 'Accuracy %', 'Streak']];
    const sorted = getSnapshot().sorted;
    sorted.forEach((s, i) => {
      const acc = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0;
      rows.push([i + 1, `"${s.name.replace(/"/g, '""')}"`, s.score, s.correct, s.attempts, acc, s.streak]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (global.UNIT_CONFIG?.unitId || 'sm6-p37') + '-scoreboard.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  global.StudentManager = {
    MAX_STUDENTS,
    getSnapshot,
    subscribe,
    setActive,
    nextStudent,
    spinRandom,
    recordResult,
    adjustScore,
    addStudent,
    removeStudent,
    replaceAll,
    resetScores,
    toggleAutoAdvance,
    exportCSV
  };
})(window);
