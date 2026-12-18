/* Comparatives & Superlatives — shared teacher-operated engine.
   Students answer aloud; the teacher only taps REVEAL / PREVIOUS / NEXT /
   RESTART / MENU. No audio, scoring, timers or student touch input.
   Question banks live in data.js. */
(function () {
  'use strict';

  var LETTERS = ['A', 'B', 'C', 'D'];
  var $ = function (id) { return document.getElementById(id); };

  var els = {
    menuScreen: $('menu-screen'),
    gameScreen: $('game-screen'),
    menuGrid: $('menu-grid'),
    stage: $('stage'),
    titlePill: $('game-title-pill'),
    counter: $('q-counter'),
    question: $('question-text'),
    statement: $('statement-box'),
    itemsRow: $('items-row'),
    choicesRow: $('choices-row'),
    orderStrip: $('order-strip'),
    sampleLine: $('sample-line'),
    explanation: $('explanation-bar'),
    celebration: $('celebration'),
    prevBtn: $('prev-btn'),
    nextBtn: $('next-btn'),
    revealBtn: $('reveal-btn'),
    restartBtn: $('restart-btn'),
    menuBtn: $('menu-btn')
  };

  var state = { gameId: null, index: 0, revealed: false };
  var current = null; /* { game, q, mode, correctChoice, correctItem } */

  function game() { return window.COMPARATIVE_GAMES[state.gameId]; }
  function question() { return game().questions[state.index]; }

  /* ── helpers ──────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function itemsAreChoices(type) {
    return type === 'pick' || type === 'definite' || type === 'opinion' || type === 'order';
  }

  function defaultQuestion(type) {
    if (type === 'truefalse') return 'True or false? 🤔';
    if (type === 'fix') return 'Can you find the correct sentence? 🔍';
    if (type === 'compvssuper') return 'Comparative or superlative? ⚖️';
    return '';
  }

  function compVsSuperExplanation(q) {
    if (q.answer === 'comparative') {
      return '🔵 <b>Comparative</b> = comparing <b>TWO</b> things — we use <b>than</b>.' +
        (q.tip ? '<br>' + q.tip : '');
    }
    return '🟢 <b>Superlative</b> = number <b>ONE</b> in a group — we use <b>the</b> + adjective.' +
      (q.tip ? '<br>' + q.tip : '');
  }

  /* ── rendering ────────────────────────────────────────────────────── */
  function renderStatement(q) {
    var box = els.statement;
    box.replaceChildren();
    box.hidden = true;
    box.classList.remove('wrong-sentence');

    if (q.type === 'truefalse') {
      box.textContent = '“' + q.statement + '”';
      box.hidden = false;
    } else if (q.type === 'fill') {
      var parts = q.sentence.split('______');
      parts.forEach(function (part, i) {
        if (i > 0) box.appendChild(el('span', 'blank', '______'));
        if (part) box.appendChild(document.createTextNode(part));
      });
      box.hidden = false;
    } else if (q.type === 'fix') {
      box.appendChild(document.createTextNode(q.wrong.pre));
      var bad = el('span', 'bad-word-pending', q.wrong.bad);
      bad.id = 'bad-word';
      box.appendChild(bad);
      box.appendChild(document.createTextNode(q.wrong.post));
      box.hidden = false;
    } else if (q.type === 'compvssuper') {
      box.textContent = '“' + q.sentence + '”';
      box.hidden = false;
    }
  }

  function highlightStatement(q) {
    var box = els.statement;
    var text = '“' + q.sentence + '”';
    var phrase = q.highlight;
    var at = text.toLowerCase().indexOf(phrase.toLowerCase());
    if (at === -1) return;
    box.replaceChildren();
    box.appendChild(document.createTextNode(text.slice(0, at)));
    var cls = q.answer === 'comparative' ? 'hl-word hl-comp' : 'hl-word hl-super';
    box.appendChild(el('span', cls, text.slice(at, at + phrase.length)));
    box.appendChild(document.createTextNode(text.slice(at + phrase.length)));
  }

  function renderItems(q) {
    var row = els.itemsRow;
    row.replaceChildren();
    row.classList.toggle('few', q.items.length <= 2);

    q.items.forEach(function (item, i) {
      var card = el('div', 'item-card');
      card.dataset.index = String(i);

      if (itemsAreChoices(q.type)) {
        card.appendChild(el('span', 'letter-badge', LETTERS[i]));
      }
      if (q.type === 'order') {
        var rank = q.order.indexOf(i) + 1;
        card.appendChild(el('span', 'rank-badge', String(rank)));
      }

      var wrap = el('div', 'item-emoji-wrap');
      if (item.fx === 'speed') wrap.appendChild(el('span', 'speed-fx', '💨'));
      var emoji = el('span', 'item-emoji', item.emoji);
      emoji.style.setProperty('--s', String(item.scale || 1));
      wrap.appendChild(emoji);
      card.appendChild(wrap);

      card.appendChild(el('div', 'item-label', item.label));
      if (item.tag) card.appendChild(el('div', 'item-tag', item.tag));
      row.appendChild(card);
    });
  }

  function renderChoices(q) {
    var row = els.choicesRow;
    row.replaceChildren();
    row.className = 'choices';
    row.hidden = true;

    function addChoice(cls, mainText, subText, letter) {
      var c = el('div', 'choice ' + cls);
      if (letter) c.appendChild(el('span', 'choice-letter', letter));
      c.appendChild(el('span', '', mainText));
      if (subText) c.appendChild(el('span', 'choice-sub', subText));
      row.appendChild(c);
      return c;
    }

    if (q.type === 'sentence' || q.type === 'fix') {
      row.classList.add('sentences');
      row.hidden = false;
      q.choices.forEach(function (text, i) { addChoice('', text, '', LETTERS[i]); });
    } else if (q.type === 'fill') {
      row.classList.add('words');
      row.hidden = false;
      q.choices.forEach(function (text, i) { addChoice('', text, '', LETTERS[i]); });
    } else if (q.type === 'truefalse') {
      row.classList.add('truefalse');
      row.hidden = false;
      addChoice('choice-true', '✅ TRUE');
      addChoice('choice-false', '❌ FALSE');
    } else if (q.type === 'compvssuper') {
      row.classList.add('compvssuper');
      row.hidden = false;
      addChoice('choice-comp', '🔵 COMPARATIVE', '… than · TWO things');
      addChoice('choice-super', '🟢 SUPERLATIVE', 'the …-est · number ONE');
    }
    /* pick / definite / opinion / order: the item cards are the choices */
  }

  function renderQuestion() {
    var g = game();
    var q = question();
    state.revealed = false;

    document.body.dataset.accent = g.accent;
    els.titlePill.textContent = g.icon + ' ' + g.title;
    els.counter.textContent = (state.index + 1) + ' / ' + g.questions.length;
    els.question.innerHTML = q.question || defaultQuestion(q.type);

    els.stage.classList.remove('revealed', 'has-winner');
    els.stage.dataset.mode = itemsAreChoices(q.type) ? (q.type === 'order' ? 'order' : 'items') : 'sentences';
    els.celebration.replaceChildren();

    renderStatement(q);
    renderItems(q);
    renderChoices(q);

    /* Order strip */
    els.orderStrip.hidden = q.type !== 'order';
    els.orderStrip.classList.remove('answer');
    if (q.type === 'order') {
      els.orderStrip.textContent = '🔢 ' + q.direction + ' — say the letters!';
    }

    /* Opinion sample sentence */
    els.sampleLine.hidden = true;
    els.sampleLine.replaceChildren();

    /* Explanation placeholder (keeps layout stable) */
    els.explanation.classList.remove('answer');
    els.explanation.innerHTML = '💬 Talk together… then the teacher taps <b>REVEAL ANSWER</b> 👩‍🏫';

    /* Teacher controls */
    els.revealBtn.disabled = false;
    els.revealBtn.textContent = '👁️ REVEAL ANSWER';
    els.prevBtn.disabled = state.index === 0;
    els.nextBtn.classList.remove('next-ready');
    els.nextBtn.textContent = state.index === g.questions.length - 1 ? '↺ Restart ▶' : 'Next ▶';

    current = {
      correctItem: (q.type === 'pick' || q.type === 'definite') ? q.correct : null,
      correctChoice: q.type === 'truefalse' ? (q.answer ? 0 : 1)
        : q.type === 'compvssuper' ? (q.answer === 'comparative' ? 0 : 1)
        : (q.type === 'sentence' || q.type === 'fill' || q.type === 'fix') ? q.correct : null
    };
  }

  /* ── reveal ───────────────────────────────────────────────────────── */
  function celebrate() {
    var bits = ['🎉', '⭐', '✨', '🎊', '💛'];
    els.celebration.replaceChildren();
    for (var i = 0; i < 16; i++) {
      var b = el('span', 'celeb-bit', bits[i % bits.length]);
      b.style.left = (4 + Math.random() * 92) + '%';
      b.style.top = (30 + Math.random() * 45) + '%';
      b.style.animationDelay = (Math.random() * 0.25) + 's';
      els.celebration.appendChild(b);
    }
    window.setTimeout(function () { els.celebration.replaceChildren(); }, 1700);
  }

  function reveal() {
    if (state.revealed) return;
    state.revealed = true;
    var q = question();
    els.stage.classList.add('revealed');

    if (current.correctItem != null) {
      els.stage.classList.add('has-winner');
      var card = els.itemsRow.children[current.correctItem];
      if (card) card.classList.add('winner');
    }
    if (current.correctChoice != null) {
      var choice = els.choicesRow.children[current.correctChoice];
      if (choice) choice.classList.add('correct');
    }
    if (q.type === 'fix') {
      var bad = $('bad-word');
      if (bad) bad.className = 'bad-word';
    }
    if (q.type === 'compvssuper') highlightStatement(q);

    if (q.type === 'order') {
      var seq = q.order.map(function (i) { return LETTERS[i]; }).join(' → ');
      els.orderStrip.textContent = '🏅 ' + seq;
      els.orderStrip.classList.add('answer');
    }

    if (q.type === 'opinion') {
      els.sampleLine.replaceChildren();
      els.sampleLine.appendChild(el('span', 'sample-say', '🗣️ Say it like this:'));
      els.sampleLine.appendChild(document.createTextNode('“' + q.sample + '”'));
      els.sampleLine.hidden = false;
    }

    els.explanation.classList.add('answer');
    els.explanation.innerHTML = q.type === 'compvssuper' ? compVsSuperExplanation(q) : q.explanation;

    els.revealBtn.disabled = true;
    els.revealBtn.textContent = '✓ Answer shown';
    els.nextBtn.classList.add('next-ready');
    celebrate();
  }

  /* ── navigation ───────────────────────────────────────────────────── */
  function showMenu() {
    els.gameScreen.classList.remove('active');
    els.menuScreen.classList.add('active');
    document.body.removeAttribute('data-accent');
    state.gameId = null;
  }

  function startGame(id) {
    if (!window.COMPARATIVE_GAMES[id]) return;
    state.gameId = id;
    state.index = 0;
    els.menuScreen.classList.remove('active');
    els.gameScreen.classList.add('active');
    renderQuestion();
  }

  /* ── menu ─────────────────────────────────────────────────────────── */
  function buildMenu() {
    els.menuGrid.replaceChildren();
    window.COMPARATIVE_GAME_ORDER.forEach(function (id) {
      var g = window.COMPARATIVE_GAMES[id];
      var btn = el('button', 'menu-card');
      btn.type = 'button';
      btn.dataset.game = id;
      btn.appendChild(el('span', 'mc-icon', g.icon));
      btn.appendChild(el('span', 'mc-name', g.title));
      btn.appendChild(el('span', 'mc-tag', g.tag));
      btn.addEventListener('click', function () { startGame(id); });
      els.menuGrid.appendChild(btn);
    });
  }

  /* ── wiring ───────────────────────────────────────────────────────── */
  els.revealBtn.addEventListener('click', reveal);
  els.prevBtn.addEventListener('click', function () {
    if (state.index > 0) { state.index--; renderQuestion(); }
  });
  els.nextBtn.addEventListener('click', function () {
    var total = game().questions.length;
    state.index = state.index >= total - 1 ? 0 : state.index + 1;
    renderQuestion();
  });
  els.restartBtn.addEventListener('click', function () {
    state.index = 0;
    renderQuestion();
  });
  els.menuBtn.addEventListener('click', showMenu);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen();
    }
  }
  ['fs-btn-menu', 'fs-btn-game'].forEach(function (id) {
    var b = $(id);
    if (b) b.addEventListener('click', toggleFullscreen);
  });

  buildMenu();

  /* Deep link from the games hub: ?game=ranking etc. */
  var start = new URLSearchParams(window.location.search).get('game');
  if (start && window.COMPARATIVE_GAMES[start]) startGame(start);
})();
