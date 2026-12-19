(function () {
  'use strict';

  const API_URL = '/api/admin/submissions';
  const POLL_INTERVAL_MS = 2000;
  const REQUEST_TIMEOUT_MS = 8000;

  const MC_META = {
    '1': {
      question: 'What caused Luca Parmitano’s helmet to fill with water?',
      options: {
        a: 'There was a crack in his helmet, which caused a leak.',
        b: 'A bag with drinking water inside his suit began to leak.',
        c: 'No one knows why it filled with water.',
        d: 'There was a problem with his suit’s liquid cooling system.'
      }
    },
    '2': {
      question: 'Who was the first person to go on a spacewalk?',
      options: {
        a: 'Luca Parmitano',
        b: 'Sunita Williams',
        c: 'Alexei Leonov',
        d: 'Misha Tyurin'
      }
    },
    '3': {
      question: 'How long does an astronaut need to practice in the water to prepare for a two-hour spacewalk?',
      options: {
        a: '10 hours',
        b: '30 hours',
        c: '20 hours',
        d: 'hundreds of hours'
      }
    },
    '4': {
      question: 'What does “it” refer to in the last sentence of paragraph E?',
      options: {
        a: 'the walk',
        b: 'the jetpack',
        c: 'the spacecraft',
        d: 'the spacesuit'
      }
    },
    '5': {
      question: 'What would Sunita Williams say was the most challenging aspect of her first spacewalk?',
      options: {
        a: 'the fear of falling from the solar array',
        b: 'the poor visibility through her helmet',
        c: 'the confusion caused by the northern lights',
        d: 'the difficulty of fixing the solar panels'
      }
    }
  };

  const refs = {
    liveStatus: document.getElementById('live-status'),
    liveText: document.getElementById('live-text'),
    studentCount: document.getElementById('student-count'),
    checkedCount: document.getElementById('checked-count'),
    lastUpdate: document.getElementById('last-update'),
    refreshBtn: document.getElementById('refresh-btn'),
    notice: document.getElementById('notice'),
    emptyState: document.getElementById('empty-state'),
    grid: document.getElementById('students-grid'),
    toast: document.getElementById('toast')
  };

  let etag = null;
  let inFlight = false;
  let stopped = false;
  let pollTimer = null;
  let toastTimer = null;
  let lastSuccessAt = 0;
  let currentData = null;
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

  function renderChoiceItem(item) {
    const meta = MC_META[item.id] || { question: 'Question ' + item.id, options: {} };
    const raw = typeof item.response === 'string' ? item.response.trim() : '';
    const key = raw.toLowerCase();
    const optionText = meta.options[key] || 'Option not recognised';
    const studentText = key ? '(' + key + ') ' + optionText : 'No answer selected';
    const expectedText = meta.options[item.expected] || item.expected || '';
    const stateClass = item.correct ? 'is-correct' : 'is-wrong';
    const badge = item.correct ? '✓' : '✕';
    let html = '<div class="answer-row ' + stateClass + '">' +
      '<span class="answer-num">' + esc(item.id) + '</span>' +
      '<div class="answer-main">' +
        '<div class="answer-prompt">' + esc(meta.question) + '</div>' +
        '<div class="answer-line">' +
          '<span class="response-label">Student</span>' +
          '<span class="student-response' + (key ? '' : ' is-blank') + '">' + esc(studentText) + '</span>' +
          '<span class="answer-badge" aria-label="' + (item.correct ? 'Correct' : 'Needs review') + '">' + badge + '</span>' +
        '</div>';
    if (!item.correct) {
      html += '<div class="answer-line">' +
        '<span class="response-label">Correct</span>' +
        '<span class="expected-answer">(' + esc(item.expected) + ') ' + esc(expectedText) + '</span>' +
      '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function renderTextItem(item) {
    const raw = typeof item.response === 'string' ? item.response.trim() : '';
    const stateClass = item.correct ? 'is-correct' : 'is-wrong';
    const badge = item.correct ? '✓' : '✕';
    let html = '<div class="answer-row ' + stateClass + '">' +
      '<span class="answer-num">' + esc(item.id) + '</span>' +
      '<div class="answer-main">' +
        '<div class="answer-line">' +
          '<span class="response-label">Student</span>' +
          '<span class="student-response' + (raw ? '' : ' is-blank') + '">' + esc(raw || 'No answer') + '</span>' +
          '<span class="answer-badge" aria-label="' + (item.correct ? 'Correct' : 'Needs review') + '">' + badge + '</span>' +
        '</div>';
    if (!item.correct) {
      html += '<div class="answer-line">' +
        '<span class="response-label">Correct</span>' +
        '<span class="expected-answer">' + esc(item.expected) + '</span>' +
      '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function renderSection(section, studentId) {
    const key = String(section.key || '');
    const total = Math.max(0, Number(section.total) || 0);
    const score = Math.max(0, Number(section.score) || 0);
    const title = '<span class="section-part">' + esc(section.part) + '</span>' +
      '<span class="section-name">' + esc(section.label) + '</span>';

    if (!section.checked) {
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
    const openKey = studentId + '::' + key;
    const items = Array.isArray(section.items) ? section.items : [];
    const body = items.map(item => key === 'mc' ? renderChoiceItem(item) : renderTextItem(item)).join('');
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

  function renderReflection(reflection) {
    if (!reflection || typeof reflection !== 'object') return '';
    const chips = Array.isArray(reflection.chips) ? reflection.chips.filter(chip => typeof chip === 'string' && chip.trim()) : [];
    const notes = typeof reflection.notes === 'string' ? reflection.notes.trim() : '';
    if (chips.length === 0 && !notes) return '';
    let html = '<section class="reflection" aria-label="Critical thinking reflection">' +
      '<div class="reflection-head"><span class="reflection-title">Critical Thinking</span>' +
      '<span class="reflection-note">Not scored</span></div>';
    if (chips.length > 0) {
      html += '<div class="reflection-chips">' + chips.map(chip => '<span class="reflection-chip">' + esc(chip) + '</span>').join('') + '</div>';
    }
    if (notes) html += '<p class="reflection-text">' + esc(notes) + '</p>';
    html += '</section>';
    return html;
  }

  function renderStudent(student) {
    const id = String(student.id || '');
    const name = String(student.name || 'Unnamed student');
    const revision = Number(student.revision) || 0;
    const oldRevision = previousRevisions.get(id);
    const changed = oldRevision !== undefined && oldRevision !== revision;
    const sections = Array.isArray(student.sections) ? student.sections : [];
    const totalCorrect = Math.max(0, Number(student.totalCorrect) || 0);
    const totalItems = Math.max(0, Number(student.totalItems) || 38);
    const checkedItems = Math.max(0, Number(student.checkedItems) || 0);
    const checkedSections = Math.max(0, Number(student.checkedSections) || 0);
    const percentage = Math.max(0, Math.min(100, Number(student.percentage) || 0));
    const updatedAt = student.updatedAt || student.createdAt || '';

    let sectionsHtml = '';
    let currentGroup = '';
    sections.forEach(section => {
      if (section.group !== currentGroup) {
        currentGroup = section.group;
        sectionsHtml += '<div class="group-heading">' + esc(currentGroup) + '</div>';
      }
      sectionsHtml += renderSection(section, id);
    });

    return '<article class="student-card' + (changed ? ' is-updated' : '') + '" data-student-id="' + esc(id) + '">' +
      '<header class="student-header">' +
        '<div class="avatar" aria-hidden="true">' + esc(initialsFor(name)) + '</div>' +
        '<div class="student-identity">' +
          '<h2>' + esc(name) + '</h2>' +
          '<p class="student-meta">Updated ' + timeTag(updatedAt) + ' · ' + checkedSections + ' of ' + sections.length + ' parts checked</p>' +
        '</div>' +
        '<div class="score-box" aria-label="' + totalCorrect + ' of ' + totalItems + ' correct, ' + percentage + ' percent">' +
          '<strong>' + totalCorrect + '<span>/' + totalItems + '</span></strong>' +
          '<small>' + percentage + '% correct</small>' +
        '</div>' +
      '</header>' +
      '<div class="progress-row">' +
        '<progress max="' + totalItems + '" value="' + totalCorrect + '" aria-label="Overall score">' + totalCorrect + ' of ' + totalItems + '</progress>' +
        '<span class="progress-note">' + checkedItems + ' answers submitted</span>' +
      '</div>' +
      '<div class="sections">' + sectionsHtml + '</div>' +
      renderReflection(student.reflection) +
      '<footer class="student-footer">' +
        '<span class="submitted-at">Last submitted: <time datetime="' + esc(updatedAt) + '" title="' + esc(exactTime(updatedAt)) + '">' + esc(exactTime(updatedAt)) + '</time></span>' +
        '<button type="button" class="remove-btn" data-remove-student="' + esc(id) + '" data-student-name="' + esc(name) + '">Remove from view</button>' +
      '</footer>' +
    '</article>';
  }

  function renderDashboard(data) {
    currentData = data;
    const students = Array.isArray(data.students) ? data.students : [];
    const maxStudents = Math.max(1, Number(data.maxStudents) || 4);
    const totalItems = Math.max(1, Number(data.totalItems) || 38);
    const ids = new Set(students.map(student => String(student.id)));

    Array.from(previousRevisions.keys()).forEach(id => {
      if (!ids.has(id)) previousRevisions.delete(id);
    });
    Array.from(openSections).forEach(key => {
      if (!ids.has(key.split('::')[0])) openSections.delete(key);
    });

    refs.grid.innerHTML = students.map(renderStudent).join('');
    students.forEach(student => previousRevisions.set(String(student.id), Number(student.revision) || 0));

    refs.emptyState.hidden = students.length > 0;
    refs.grid.hidden = students.length === 0;
    refs.studentCount.textContent = students.length + ' / ' + maxStudents;
    const totalChecked = students.reduce((sum, student) => sum + (Number(student.checkedItems) || 0), 0);
    refs.checkedCount.textContent = students.length === 0 ? '0' : totalChecked + ' / ' + (students.length * totalItems);
    refreshRelativeTimes();
  }

  function refreshRelativeTimes() {
    document.querySelectorAll('[data-relative-time]').forEach(el => {
      el.textContent = relativeTime(el.dataset.relativeTime);
    });
    if (lastSuccessAt > 0) {
      const seconds = Math.max(0, Math.floor((Date.now() - lastSuccessAt) / 1000));
      refs.lastUpdate.textContent = seconds <= 2 ? 'Just now' : seconds + ' seconds ago';
    }
  }

  function setLive(state, text) {
    refs.liveStatus.dataset.state = state;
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
    lastSuccessAt = Date.now();
    hideNotice();
    setLive('live', 'Live · updates every 2 seconds');
    refreshRelativeTimes();
  }

  function scheduleNext(delay) {
    if (stopped) return;
    clearTimeout(pollTimer);
    pollTimer = setTimeout(() => { poll(false); }, document.hidden ? Math.max(delay, 10000) : delay);
  }

  async function poll(force) {
    if (inFlight || stopped) return;
    inFlight = true;
    if (force) etag = null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const headers = { 'Accept': 'application/json' };
    if (etag) headers['If-None-Match'] = etag;

    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: headers,
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal
      });

      if (response.status === 401) {
        stopped = true;
        setLive('error', 'Sign in again');
        showNotice('Your teacher login has expired. Reload this page and sign in again.');
        return;
      }
      if (response.status === 304) {
        markSuccess();
        return;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);

      const data = await response.json();
      const nextEtag = response.headers.get('ETag');
      if (nextEtag) etag = nextEtag;
      renderDashboard(data);
      markSuccess();
    } catch (err) {
      setLive('error', 'Reconnecting…');
      showNotice('Live updates paused: the server could not be reached. Retrying automatically…');
    } finally {
      clearTimeout(timeout);
      inFlight = false;
      if (!stopped) scheduleNext(POLL_INTERVAL_MS);
    }
  }

  function showToast(message, kind) {
    clearTimeout(toastTimer);
    refs.toast.textContent = message;
    refs.toast.dataset.kind = kind || 'ok';
    refs.toast.hidden = false;
    toastTimer = setTimeout(() => { refs.toast.hidden = true; }, 4500);
  }

  function removeStudentLocally(id) {
    if (!currentData) return;
    const wasPresent = (currentData.students || []).some(student => String(student.id) === id);
    if (!wasPresent) return;
    const students = currentData.students.filter(student => String(student.id) !== id);
    previousRevisions.delete(id);
    Array.from(openSections).forEach(key => { if (key.startsWith(id + '::')) openSections.delete(key); });
    renderDashboard(Object.assign({}, currentData, { students: students, count: students.length }));
  }

  async function removeStudent(button) {
    const id = button.dataset.removeStudent;
    const name = button.dataset.studentName || 'this student';
    const message = 'Remove ' + name + ' from the teacher view?\n\n' +
      'This frees one of the four student slots. The answers stay on the student’s device until they click Clear All Answers.';
    if (!window.confirm(message)) return;

    button.disabled = true;
    button.textContent = 'Removing…';
    try {
      const response = await fetch(API_URL + '/' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin'
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      removeStudentLocally(id);
      etag = null;
      showToast(name + ' was removed from the teacher view. The student slot is now free.', 'ok');
      if (!inFlight && !stopped) {
        clearTimeout(pollTimer);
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
    const key = card.dataset.studentId + '::' + details.dataset.sectionKey;
    if (details.open) openSections.add(key);
    else openSections.delete(key);
  }, true);

  refs.refreshBtn.addEventListener('click', async () => {
    stopped = false;
    refs.refreshBtn.disabled = true;
    clearTimeout(pollTimer);
    if (!inFlight) await poll(true);
    refs.refreshBtn.disabled = false;
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !stopped) {
      clearTimeout(pollTimer);
      if (!inFlight) poll(false);
    }
  });

  window.addEventListener('online', () => {
    if (!stopped) {
      stopped = false;
      clearTimeout(pollTimer);
      if (!inFlight) poll(false);
    }
  });

  setInterval(refreshRelativeTimes, 1000);
  poll(false);
})();
