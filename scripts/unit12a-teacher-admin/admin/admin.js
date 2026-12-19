(function () {
  'use strict';

  const API_ROOT = '/api';
  const POLL_INTERVAL_MS = 2000;
  const UNITS_REFRESH_MS = 15000;
  const REQUEST_TIMEOUT_MS = 8000;

  const refs = {
    liveStatus: document.getElementById('live-status'),
    liveText: document.getElementById('live-text'),
    dashboardEyebrow: document.getElementById('dashboard-eyebrow'),
    unitTitle: document.getElementById('unit-title'),
    unitSelect: document.getElementById('unit-select'),
    sessionSelect: document.getElementById('session-select'),
    unitDescription: document.getElementById('unit-description'),
    capacityHint: document.getElementById('capacity-hint'),
    studentCount: document.getElementById('student-count'),
    checkedCount: document.getElementById('checked-count'),
    lastUpdate: document.getElementById('last-update'),
    refreshBtn: document.getElementById('refresh-btn'),
    notice: document.getElementById('notice'),
    mistakesPanel: document.getElementById('mistakes-panel'),
    mistakesNote: document.getElementById('mistakes-note'),
    mistakesList: document.getElementById('mistakes-list'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyText: document.getElementById('empty-text'),
    emptySmall: document.getElementById('empty-small'),
    grid: document.getElementById('students-grid'),
    toast: document.getElementById('toast')
  };

  const state = {
    units: [],
    currentUnitId: null,
    currentSessionId: null,
    data: null,
    etag: null,
    inFlight: false,
    unitsInFlight: false,
    stopped: false,
    authExpired: false,
    pollTimer: null,
    retryUnitsTimer: null,
    toastTimer: null,
    pollController: null,
    requestId: 0,
    lastSuccessAt: 0
  };

  const previousRevisions = new Map();
  const openSections = new Set();

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ESCAPES[ch]);
  }

  function validDate(iso) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function exactTime(iso) {
    const date = validDate(iso);
    if (!date) return 'Unknown time';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' +
      date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function relativeTime(iso) {
    const date = validDate(iso);
    if (!date) return 'unknown time';
    const seconds = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000));
    if (seconds < 5) return 'just now';
    if (seconds < 60) return seconds + ' seconds ago';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + (minutes === 1 ? ' minute ago' : ' minutes ago');
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function initialsFor(name) {
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '?';
    const first = Array.from(words[0])[0] || '';
    const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] || '') : '';
    return (first + last).toUpperCase() || '?';
  }

  function timeTag(iso) {
    const exact = exactTime(iso);
    return '<time datetime="' + esc(iso) + '" data-relative-time="' + esc(iso) + '" title="' + esc(exact) + '">' +
      esc(relativeTime(iso)) + '</time>';
  }

  function studentKey(student) {
    return String(student.sessionId || 'default') + '::' + String(student.id || '');
  }

  function optionsFor(item) {
    if (!item || !item.options || typeof item.options !== 'object' || Array.isArray(item.options)) return {};
    return item.options;
  }

  function formatToken(token, item) {
    const key = String(token == null ? '' : token).trim().toLowerCase();
    const options = optionsFor(item);
    const text = options[key];
    return typeof text === 'string' && text !== '' ? '(' + key + ') ' + text : String(token == null ? '' : token);
  }

  function displayItemResponse(item, response) {
    const type = String(item.type || '');
    if (type === 'multi_choice') {
      let tokens;
      if (Array.isArray(response)) tokens = response;
      else if (typeof response === 'string' && response.trim()) tokens = response.split(/\s*,\s*/);
      else tokens = [];
      tokens = tokens.filter(token => typeof token === 'string' && token.trim());
      return tokens.length ? tokens.map(token => formatToken(token, item)).join(', ') : '';
    }
    if (type === 'order') {
      if (Array.isArray(response)) return response.filter(token => typeof token === 'string').join(' ');
      return typeof response === 'string' ? response : '';
    }
    if (type === 'choice' || type === 'inline_pill') {
      const value = typeof response === 'string' ? response.trim() : '';
      return value ? formatToken(value, item) : '';
    }
    return typeof response === 'string' ? response : '';
  }

  function expectedForItem(item) {
    const tokens = Array.isArray(item.expectedTokens) ? item.expectedTokens.filter(token => typeof token === 'string') : [];
    if (tokens.length > 0) {
      return tokens.map(token => formatToken(token, item)).join(', ');
    }
    const type = String(item.type || '');
    const expected = String(item.expected == null ? '' : item.expected);
    if (type === 'choice' || type === 'inline_pill') {
      return formatToken(expected, item);
    }
    return expected;
  }

  function renderItemRow(item) {
    const responseText = displayItemResponse(item, item.response);
    const correct = item.correct === true;
    const stateClass = correct ? 'is-correct' : 'is-wrong';
    const badge = correct ? '✓' : '✕';
    let html = '<div class="answer-row ' + stateClass + '">' +
      '<span class="answer-num">' + esc(item.id) + '</span>' +
      '<div class="answer-main">';
    if (item.prompt) {
      html += '<div class="answer-prompt">' + esc(item.prompt) + '</div>';
    }
    html += '<div class="answer-line">' +
      '<span class="response-label">Student</span>' +
      '<span class="student-response' + (responseText ? '' : ' is-blank') + '">' +
        esc(responseText || 'No answer') +
      '</span>' +
      '<span class="answer-badge" aria-label="' + (correct ? 'Correct' : 'Needs review') + '">' + badge + '</span>' +
    '</div>';
    if (!correct) {
      html += '<div class="answer-line">' +
        '<span class="response-label">Correct</span>' +
        '<span class="expected-answer">' + esc(expectedForItem(item)) + '</span>' +
      '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function renderSection(section, cardKey) {
    const key = String(section.key || '');
    const total = Math.max(0, Number(section.total) || 0);
    const score = Math.max(0, Number(section.score) || 0);
    const part = section.part ? '<span class="section-part">' + esc(section.part) + '</span>' : '';
    const title = part + '<span class="section-name">' + esc(section.label) + '</span>';

    if (section.checked !== true) {
      return '<div class="answer-section is-unchecked">' +
        '<div class="unchecked-row">' +
          '<span class="section-state" aria-hidden="true">–</span>' +
          '<span class="section-title">' + title + '</span>' +
          '<span class="section-score">Not checked yet</span>' +
        '</div>' +
      '</div>';
    }

    const perfect = total > 0 && score === total;
    const stateClass = perfect ? 'is-perfect' : 'needs-review';
    const openKey = cardKey + '::' + key;
    const items = Array.isArray(section.items) ? section.items : [];
    const body = items.map(renderItemRow).join('');
    return '<details class="answer-section is-checked ' + stateClass + '" data-section-key="' + esc(key) + '"' +
      (openSections.has(openKey) ? ' open' : '') + '>' +
      '<summary>' +
        '<span class="section-state" aria-hidden="true">' + (perfect ? '✓' : '!') + '</span>' +
        '<span class="section-title">' + title + '</span>' +
        '<span class="section-score">' + score + ' / ' + total + '</span>' +
        '<span class="chevron" aria-hidden="true"></span>' +
      '</summary>' +
      '<div class="answer-body"><div class="answer-list">' + body + '</div></div>' +
    '</details>';
  }

  function renderOpenResponses(student) {
    const opens = Array.isArray(student.openResponses) ? student.openResponses : [];
    if (opens.length === 0) return '';
    let html = '<section class="open-responses" aria-label="Unscored responses">' +
      '<div class="reflection-head">' +
        '<span class="reflection-title">Unscored responses</span>' +
        '<span class="reflection-note">Saved for the teacher · not scored</span>' +
      '</div>';
    opens.forEach(open => {
      const type = String(open.type || '');
      const label = String(open.label || open.key || 'Open response');
      html += '<div class="open-response">' +
        '<div class="open-title">' +
          (open.part ? '<span class="open-part">' + esc(open.part) + '</span>' : '') +
          '<span>' + esc(label) + '</span>' +
          '<span class="open-score">Not scored</span>' +
        '</div>';
      if (open.prompt) {
        html += '<p class="open-prompt">' + esc(open.prompt) + '</p>';
      }
      if (type === 'open_chips') {
        const chips = Array.isArray(open.value) ? open.value.filter(chip => typeof chip === 'string' && chip.trim()) : [];
        if (chips.length > 0) {
          html += '<div class="reflection-chips">' +
            chips.map(chip => '<span class="reflection-chip">' + esc(chip) + '</span>').join('') +
          '</div>';
        } else {
          html += '<p class="open-empty">No ideas added yet.</p>';
        }
      } else {
        const text = typeof open.value === 'string' ? open.value : '';
        if (text.trim()) {
          html += '<p class="reflection-text">' + esc(text) + '</p>';
        } else {
          html += '<p class="open-empty">No response yet.</p>';
        }
      }
      html += '</div>';
    });
    html += '</section>';
    return html;
  }

  function renderStudent(student) {
    const id = String(student.id || '');
    const sessionId = String(student.sessionId || 'default');
    const name = String(student.name || 'Unnamed student');
    const cardKey = sessionId + '::' + id;
    const revision = Number(student.revision) || 0;
    const oldRevision = previousRevisions.get(cardKey);
    const changed = oldRevision !== undefined && oldRevision !== revision;
    const sections = Array.isArray(student.sections) ? student.sections : [];
    const totalCorrect = Math.max(0, Number(student.totalCorrect) || 0);
    const totalItems = Math.max(0, Number(student.totalItems) || 0);
    const checkedItems = Math.max(0, Number(student.checkedItems) || 0);
    const checkedSections = Math.max(0, Number(student.checkedSections) || 0);
    const percentage = Math.max(0, Math.min(100, Number(student.percentage) || 0));
    const updatedAt = student.updatedAt || student.createdAt || '';

    let sectionsHtml = '';
    let currentGroup = '';
    sections.forEach(section => {
      const group = String(section.group || 'Exercises');
      if (group !== currentGroup) {
        currentGroup = group;
        sectionsHtml += '<div class="group-heading">' + esc(currentGroup) + '</div>';
      }
      sectionsHtml += renderSection(section, cardKey);
    });

    return '<article class="student-card' + (changed ? ' is-updated' : '') + '"' +
      ' data-student-id="' + esc(id) + '" data-student-session="' + esc(sessionId) + '">' +
      '<header class="student-header">' +
        '<div class="avatar" aria-hidden="true">' + esc(initialsFor(name)) + '</div>' +
        '<div class="student-identity">' +
          '<h2>' + esc(name) + '<span class="session-badge" title="Class session">' + esc(sessionId) + '</span></h2>' +
          '<p class="student-meta">Updated ' + timeTag(updatedAt) + ' · ' + checkedSections + ' of ' + sections.length + ' parts checked</p>' +
        '</div>' +
        '<div class="score-box" aria-label="' + totalCorrect + ' of ' + totalItems + ' correct, ' + percentage + ' percent">' +
          '<strong>' + totalCorrect + '<span>/' + totalItems + '</span></strong>' +
          '<small>' + percentage + '% correct</small>' +
        '</div>' +
      '</header>' +
      '<div class="progress-row">' +
        '<progress max="' + Math.max(1, totalItems) + '" value="' + totalCorrect + '" aria-label="Overall score">' +
          totalCorrect + ' of ' + totalItems + '</progress>' +
        '<span class="progress-note">' + checkedItems + ' answers submitted</span>' +
      '</div>' +
      '<div class="sections">' + sectionsHtml + '</div>' +
      renderOpenResponses(student) +
      '<footer class="student-footer">' +
        '<span class="submitted-at">Last submitted: <time datetime="' + esc(updatedAt) + '" title="' + esc(exactTime(updatedAt)) + '">' +
          esc(exactTime(updatedAt)) + '</time></span>' +
        '<button type="button" class="remove-btn" data-remove-student="' + esc(id) + '"' +
          ' data-student-name="' + esc(name) + '" data-student-session="' + esc(sessionId) + '">Remove from view</button>' +
      '</footer>' +
    '</article>';
  }

  function collectMistakes(students) {
    const stats = new Map();
    students.forEach(student => {
      const sections = Array.isArray(student.sections) ? student.sections : [];
      sections.forEach(section => {
        if (!section || section.checked !== true) return;
        const items = Array.isArray(section.items) ? section.items : [];
        items.forEach(item => {
          if (!item) return;
          const key = String(section.key || '') + '::' + String(item.id || '');
          let stat = stats.get(key);
          if (!stat) {
            stat = {
              sectionKey: String(section.key || ''),
              sectionLabel: String(section.label || section.key || 'Section'),
              sectionPart: String(section.part || ''),
              itemId: String(item.id || ''),
              item: item,
              attempted: 0,
              wrong: 0,
              choices: new Map()
            };
            stats.set(key, stat);
          }
          stat.attempted++;
          if (item.correct === true) return;
          stat.wrong++;
          const responseKey = JSON.stringify(item.response === undefined ? null : item.response);
          let choice = stat.choices.get(responseKey);
          if (!choice) {
            choice = { count: 0, response: item.response };
            stat.choices.set(responseKey, choice);
          }
          choice.count++;
        });
      });
    });
    return Array.from(stats.values())
      .filter(stat => stat.wrong > 0)
      .sort((a, b) => b.wrong - a.wrong || a.sectionLabel.localeCompare(b.sectionLabel) || a.itemId.localeCompare(b.itemId));
  }

  function renderMistakes(students) {
    const stats = collectMistakes(students);
    refs.mistakesPanel.hidden = stats.length === 0;
    refs.mistakesList.innerHTML = '';
    if (stats.length === 0) {
      refs.mistakesNote.textContent = '';
      return;
    }
    refs.mistakesNote.textContent = students.length + (students.length === 1 ? ' student' : ' students') +
      ' · ' + stats.length + (stats.length === 1 ? ' item needs review' : ' items need review');
    refs.mistakesList.innerHTML = stats.slice(0, 8).map(stat => {
      const sortedChoices = Array.from(stat.choices.values()).sort((a, b) => b.count - a.count);
      const most = sortedChoices[0] || { response: '', count: 0 };
      let mostText = displayItemResponse(stat.item, most.response);
      if (!mostText) mostText = 'No answer';
      if (most.count > 1) mostText += ' ×' + most.count;
      const title = (stat.sectionPart ? stat.sectionPart + ' · ' : '') + stat.sectionLabel + ' · Item ' + stat.itemId;
      return '<div class="mistake-row">' +
        '<div class="mistake-top">' +
          '<span class="mistake-title">' + esc(title) + '</span>' +
          '<span class="mistake-count">' + stat.wrong + ' of ' + stat.attempted + ' wrong</span>' +
        '</div>' +
        (stat.item.prompt ? '<p class="mistake-prompt">' + esc(stat.item.prompt) + '</p>' : '') +
        '<p class="mistake-detail">Most chosen: <strong>' + esc(mostText) + '</strong> · Correct: ' +
          '<span class="correct">' + esc(expectedForItem(stat.item)) + '</span></p>' +
      '</div>';
    }).join('');
  }

  function sessionSummaryFrom(data, sessionId) {
    const sessions = Array.isArray(data && data.sessions) ? data.sessions : [];
    return sessions.find(session => String(session.sessionId) === String(sessionId)) || null;
  }

  function sessionOptionLabel(summary) {
    const label = String(summary.label || summary.sessionId || 'Session');
    return label + ' · ' + Number(summary.count || 0) + '/' + Number(summary.maxStudents || 0);
  }

  function updateSessionOptionLabels(sessions) {
    if (!Array.isArray(sessions)) return;
    const byId = new Map(sessions.map(session => [String(session.sessionId), session]));
    Array.from(refs.sessionSelect.options).forEach(option => {
      if (option.value === '*') return;
      const summary = byId.get(option.value);
      if (summary) option.textContent = sessionOptionLabel(summary);
    });
  }

  function updateCapacityHint(data) {
    const unit = state.units.find(candidate => candidate.unitId === state.currentUnitId);
    const sessions = Array.isArray(data && data.sessions) ? data.sessions : (unit ? unit.sessions : []);
    if (state.currentSessionId === '*') {
      const count = Array.isArray(data && data.students) ? data.students.length : sessions.reduce((sum, s) => sum + Number(s.count || 0), 0);
      refs.capacityHint.textContent = 'All sessions · ' + count + ' submission' + (count === 1 ? '' : 's') +
        ' · each session has its own student cap';
      return;
    }
    const summary = (sessions || []).find(session => session.sessionId === state.currentSessionId);
    if (summary) {
      refs.capacityHint.textContent = String(summary.label || summary.sessionId) + ' · up to ' +
        Number(summary.maxStudents || 0) + ' students · ' + Number(summary.count || 0) + ' submitted';
    } else {
      refs.capacityHint.textContent = 'Session: ' + state.currentSessionId;
    }
  }

  function renderDashboard(data) {
    state.data = data;
    const students = Array.isArray(data.students) ? data.students : [];
    const totalItems = Math.max(0, Number(data.totalItems) || 0);
    const summary = sessionSummaryFrom(data, state.currentSessionId);
    const maxStudents = summary ? Number(summary.maxStudents) || 0 : Number(data.maxStudents) || 0;
    const liveKeys = new Set(students.map(studentKey));

    Array.from(previousRevisions.keys()).forEach(key => {
      if (!liveKeys.has(key)) previousRevisions.delete(key);
    });
    Array.from(openSections).forEach(key => {
      let keep = false;
      liveKeys.forEach(cardKey => {
        if (key.startsWith(cardKey + '::')) keep = true;
      });
      if (!keep) openSections.delete(key);
    });

    refs.grid.innerHTML = students.map(renderStudent).join('');
    students.forEach(student => previousRevisions.set(studentKey(student), Number(student.revision) || 0));

    refs.emptyState.hidden = students.length > 0;
    refs.grid.hidden = students.length === 0;
    refs.emptyTitle.textContent = state.currentSessionId === '*'
      ? 'Waiting for the first submission in this unit'
      : 'Waiting for the first submission in this session';
    refs.emptyText.textContent = 'As soon as a student types their name and clicks Check Answers, their work will appear here automatically.';
    refs.emptySmall.textContent = state.currentSessionId === '*'
      ? 'Select a class session to see its student limit.'
      : 'Up to ' + maxStudents + ' students can submit in this session.';

    if (state.currentSessionId === '*') {
      const usedSessions = new Set(students.map(student => String(student.sessionId || 'default'))).size;
      refs.studentCount.textContent = students.length + ' across ' + usedSessions + (usedSessions === 1 ? ' session' : ' sessions');
    } else {
      refs.studentCount.textContent = students.length + ' / ' + maxStudents;
    }
    const totalChecked = students.reduce((sum, student) => sum + (Number(student.checkedItems) || 0), 0);
    refs.checkedCount.textContent = students.length === 0
      ? '0'
      : totalChecked + ' / ' + (students.length * totalItems);

    renderMistakes(students);
    if (Array.isArray(data.sessions)) updateSessionOptionLabels(data.sessions);
    updateCapacityHint(data);
    refreshRelativeTimes();
  }

  function renderLoadingState() {
    refs.grid.innerHTML = '';
    refs.grid.hidden = true;
    refs.emptyState.hidden = true;
    refs.mistakesPanel.hidden = true;
    refs.mistakesList.innerHTML = '';
    refs.studentCount.textContent = '…';
    refs.checkedCount.textContent = '…';
    refs.lastUpdate.textContent = 'Waiting…';
  }

  function refreshRelativeTimes() {
    document.querySelectorAll('[data-relative-time]').forEach(el => {
      el.textContent = relativeTime(el.dataset.relativeTime);
    });
    if (state.lastSuccessAt > 0) {
      const seconds = Math.max(0, Math.floor((Date.now() - state.lastSuccessAt) / 1000));
      refs.lastUpdate.textContent = seconds <= 2 ? 'Just now' : seconds + ' seconds ago';
    }
  }

  function setLive(status, text) {
    refs.liveStatus.dataset.state = status;
    refs.liveText.textContent = text;
  }

  function showNotice(message) {
    refs.notice.textContent = message;
    refs.notice.hidden = false;
  }

  function hideNotice() {
    refs.notice.hidden = true;
    refs.notice.textContent = '';
  }

  function markSuccess() {
    state.lastSuccessAt = Date.now();
    hideNotice();
    setLive('live', 'Live · updates every 2 seconds');
    refreshRelativeTimes();
  }

  function onAuthExpired() {
    state.authExpired = true;
    state.stopped = true;
    clearTimeout(state.pollTimer);
    clearTimeout(state.retryUnitsTimer);
    setLive('error', 'Sign in again');
    showNotice('Your teacher login has expired. Reload this page and sign in again.');
  }

  function scheduleNext(delay) {
    if (state.stopped) return;
    clearTimeout(state.pollTimer);
    state.pollTimer = setTimeout(() => { poll(false); }, document.hidden ? Math.max(delay, 10000) : delay);
  }

  function currentSelectionKey() {
    return String(state.currentUnitId || '') + '::' + String(state.currentSessionId || '');
  }

  function resetFeedForSelection() {
    state.requestId++;
    if (state.pollController) {
      try { state.pollController.abort(); } catch (err) { /* already aborted */ }
    }
    state.pollController = null;
    state.inFlight = false;
    clearTimeout(state.pollTimer);
    state.pollTimer = null;
    state.etag = null;
    state.data = null;
    previousRevisions.clear();
    openSections.clear();
    renderLoadingState();
  }

  async function poll(force) {
    if (state.inFlight || state.stopped || !state.currentUnitId || !state.currentSessionId) return;
    if (force) state.etag = null;
    const requestId = ++state.requestId;
    const selectionKey = currentSelectionKey();
    const unitId = state.currentUnitId;
    const sessionId = state.currentSessionId;
    const controller = new AbortController();
    state.pollController = controller;
    state.inFlight = true;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const headers = { 'Accept': 'application/json' };
    if (state.etag) headers['If-None-Match'] = state.etag;
    const query = new URLSearchParams({ session: sessionId });

    try {
      const response = await fetch(API_ROOT + '/units/' + encodeURIComponent(unitId) + '/submissions?' + query.toString(), {
        method: 'GET',
        headers: headers,
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal
      });
      if (requestId !== state.requestId || selectionKey !== currentSelectionKey()) return;
      if (response.status === 401) {
        onAuthExpired();
        return;
      }
      if (response.status === 304) {
        markSuccess();
        return;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (requestId !== state.requestId || selectionKey !== currentSelectionKey()) return;
      const nextEtag = response.headers.get('ETag');
      state.etag = nextEtag || null;
      renderDashboard(data);
      markSuccess();
    } catch (err) {
      if (requestId !== state.requestId || selectionKey !== currentSelectionKey() || state.stopped) return;
      setLive('error', 'Reconnecting…');
      showNotice('Live updates paused: the server could not be reached. Retrying automatically…');
    } finally {
      clearTimeout(timeout);
      if (requestId === state.requestId) {
        state.inFlight = false;
        state.pollController = null;
        if (!state.stopped) scheduleNext(POLL_INTERVAL_MS);
      }
    }
  }

  function showToast(message, kind) {
    clearTimeout(state.toastTimer);
    refs.toast.textContent = message;
    refs.toast.dataset.kind = kind || 'ok';
    refs.toast.hidden = false;
    state.toastTimer = setTimeout(() => { refs.toast.hidden = true; }, 4500);
  }

  function syncSelectors(preferredUnit, preferredSession) {
    const units = state.units;
    if (!Array.isArray(units) || units.length === 0) return false;
    const previousUnit = state.currentUnitId;
    const previousSession = state.currentSessionId;
    const params = new URLSearchParams(window.location.search);
    let savedUnit = null;
    try { savedUnit = window.localStorage.getItem('teacherDashboard.lastUnit'); } catch (err) { savedUnit = null; }

    let wantedUnit = preferredUnit || previousUnit || params.get('unit') || savedUnit || units[0].unitId;
    let unit = units.find(candidate => candidate.unitId === wantedUnit);
    if (!unit) {
      wantedUnit = units[0].unitId;
      unit = units[0];
    }

    Array.from(refs.unitSelect.options).forEach(option => option.remove());
    units.forEach(candidate => refs.unitSelect.add(new Option(candidate.title, candidate.unitId)));
    refs.unitSelect.value = unit.unitId;

    const sessions = Array.isArray(unit.sessions) ? unit.sessions : [];
    Array.from(refs.sessionSelect.options).forEach(option => option.remove());
    sessions.forEach(session => {
      refs.sessionSelect.add(new Option(sessionOptionLabel(session), session.sessionId));
    });
    refs.sessionSelect.add(new Option('All sessions', '*'));

    const availableSessions = sessions.map(session => session.sessionId).concat('*');
    let wantedSession = preferredSession;
    if (!wantedSession) {
      if (preferredUnit && previousUnit !== null && preferredUnit !== previousUnit) {
        wantedSession = null;
      } else if (previousUnit !== null && previousUnit !== unit.unitId) {
        wantedSession = null;
      } else {
        wantedSession = previousSession || params.get('session');
      }
    }
    if (wantedSession && !availableSessions.includes(wantedSession)) wantedSession = null;
    if (!wantedSession) {
      wantedSession = availableSessions.includes('default') ? 'default' : availableSessions[0];
    }

    refs.sessionSelect.value = wantedSession;
    state.currentUnitId = unit.unitId;
    state.currentSessionId = wantedSession;
    try { window.localStorage.setItem('teacherDashboard.lastUnit', unit.unitId); } catch (err) { /* storage unavailable */ }
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('unit', unit.unitId);
      nextUrl.searchParams.set('session', wantedSession);
      window.history.replaceState(null, '', nextUrl.pathname + nextUrl.search + nextUrl.hash);
    } catch (err) { /* history unavailable */ }

    refs.dashboardEyebrow.textContent = 'Multi-unit teacher dashboard · ' + unit.unitId;
    refs.unitTitle.textContent = unit.title;
    refs.unitDescription.textContent = unit.description || 'Choose a class session to see its submissions.';
    document.title = unit.title + ' · Teacher Answers';
    updateCapacityHint(null);
    return unit.unitId !== previousUnit || wantedSession !== previousSession;
  }

  function scheduleUnitsRetry() {
    if (state.authExpired) return;
    clearTimeout(state.retryUnitsTimer);
    state.retryUnitsTimer = setTimeout(() => { loadUnits(); }, 5000);
  }

  async function loadUnits() {
    if (state.unitsInFlight || state.authExpired) return;
    state.unitsInFlight = true;
    try {
      const response = await fetch(API_ROOT + '/units', {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin'
      });
      if (response.status === 401) {
        onAuthExpired();
        return;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (!data || !Array.isArray(data.units)) throw new Error('Invalid unit list');
      state.units = data.units;
      if (state.units.length === 0) {
        setLive('error', 'No units configured');
        showNotice('No valid unit JSON files are configured on the server.');
        return;
      }
      const changed = syncSelectors();
      if (changed) {
        resetFeedForSelection();
        poll(true);
      }
    } catch (err) {
      if (!state.authExpired) {
        setLive('error', 'Reconnecting…');
        showNotice('The unit list could not be loaded. Retrying automatically…');
        if (!state.currentUnitId) scheduleUnitsRetry();
      }
    } finally {
      state.unitsInFlight = false;
    }
  }

  function selectChanged() {
    clearTimeout(state.retryUnitsTimer);
    resetFeedForSelection();
    poll(true);
  }

  refs.unitSelect.addEventListener('change', () => {
    syncSelectors(refs.unitSelect.value, null);
    selectChanged();
  });

  refs.sessionSelect.addEventListener('change', () => {
    syncSelectors(state.currentUnitId, refs.sessionSelect.value);
    selectChanged();
  });

  function removeStudentLocally(id, sessionId) {
    if (!state.data) return;
    const wasPresent = (state.data.students || []).some(student =>
      String(student.id) === id && String(student.sessionId || 'default') === sessionId);
    if (!wasPresent) return;
    const students = state.data.students.filter(student =>
      !(String(student.id) === id && String(student.sessionId || 'default') === sessionId));
    const key = sessionId + '::' + id;
    previousRevisions.delete(key);
    Array.from(openSections).forEach(openKey => {
      if (openKey.startsWith(key + '::')) openSections.delete(openKey);
    });
    renderDashboard(Object.assign({}, state.data, { students: students, count: students.length }));
  }

  function sessionLimitFor(sessionId) {
    if (!state.data) return null;
    const summary = sessionSummaryFrom(state.data, sessionId);
    return summary ? Number(summary.maxStudents) || null : null;
  }

  async function removeStudent(button) {
    const id = button.dataset.removeStudent || '';
    const sessionId = button.dataset.studentSession || state.currentSessionId || 'default';
    const name = button.dataset.studentName || 'this student';
    const limit = sessionLimitFor(sessionId);
    const message = 'Remove ' + name + ' from the teacher view?\n\n' +
      'This frees one student slot' + (limit ? ' in the ' + sessionId + ' session' : '') + '. ' +
      'The answers stay on the student’s device until they click Clear All Answers.';
    if (!window.confirm(message)) return;

    button.disabled = true;
    button.textContent = 'Removing…';
    const url = API_ROOT + '/admin/units/' + encodeURIComponent(state.currentUnitId) +
      '/submissions/' + encodeURIComponent(id) + '?session=' + encodeURIComponent(sessionId);
    try {
      const response = await fetch(url, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin'
      });
      if (response.status === 401) {
        onAuthExpired();
        return;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      removeStudentLocally(id, sessionId);
      state.etag = null;
      showToast(name + ' was removed from the teacher view. The student slot is now free.', 'ok');
      if (!state.inFlight && !state.stopped) {
        clearTimeout(state.pollTimer);
        poll(false);
      }
    } catch (err) {
      button.disabled = false;
      button.textContent = 'Remove from view';
      showToast('Could not remove ' + name + '. Please try again.', 'error');
    }
  }

  refs.grid.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-student]');
    if (button) removeStudent(button);
  });

  refs.grid.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.matches || !details.matches('details.answer-section')) return;
    const card = details.closest('[data-student-id]');
    if (!card) return;
    const key = String(card.dataset.studentSession || 'default') + '::' + card.dataset.studentId + '::' + details.dataset.sectionKey;
    if (details.open) openSections.add(key);
    else openSections.delete(key);
  }, true);

  refs.refreshBtn.addEventListener('click', async () => {
    if (state.authExpired) {
      window.location.reload();
      return;
    }
    state.stopped = false;
    refs.refreshBtn.disabled = true;
    clearTimeout(state.retryUnitsTimer);
    try {
      await loadUnits();
      if (!state.inFlight && state.currentUnitId && !state.authExpired) {
        await poll(true);
      }
    } finally {
      refs.refreshBtn.disabled = false;
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !state.stopped && !state.authExpired) {
      clearTimeout(state.pollTimer);
      if (!state.inFlight) poll(false);
    }
  });

  window.addEventListener('online', () => {
    if (state.authExpired) return;
    state.stopped = false;
    clearTimeout(state.pollTimer);
    if (!state.inFlight) poll(false);
    loadUnits();
  });

  setInterval(refreshRelativeTimes, 1000);
  setInterval(() => {
    if (!document.hidden && !state.authExpired) loadUnits();
  }, UNITS_REFRESH_MS);

  loadUnits();
})();
