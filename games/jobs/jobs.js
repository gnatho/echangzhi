(() => {
  const JOBS = JOB_DEFINITIONS;
  const PRONOUNS = [
    { id: 'he', text: "He's", gender: 'male' },
    { id: 'she', text: "She's", gender: 'female' }
  ];
  const ANSWER_PRAISE = ['Great!', 'Well done!', 'Super!'];
  const state = {
    timer: null,
    who: { round: 0, deck: [], lastCombo: null, character: null, locked: false },
    build: { round: 0, deck: [], lastCombo: null, character: null, selected: [], locked: false },
    ask: { round: 0, deck: [], lastCombo: null, character: null, locked: false, polarityDeck: [] },
    buildq: { round: 0, deck: [], lastCombo: null, character: null, selected: [], locked: false }
  };

  const byId = (id) => document.getElementById(id);
  const screens = [...document.querySelectorAll('.screen')];
  const randomItem = (items) => items[Math.floor(Math.random() * items.length)];
  const shuffle = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  function makeDeck(lastCombo) {
    const deck = shuffle(JOBS.flatMap((job) => ['male', 'female'].map((gender) => ({
      job: job.id,
      gender,
      key: `${job.id}:${gender}`
    }))));
    if (lastCombo && deck[0].key === lastCombo) {
      const other = deck.findIndex((entry) => entry.key !== lastCombo);
      [deck[0], deck[other]] = [deck[other], deck[0]];
    }
    return deck;
  }

  function drawCharacter(gameState) {
    if (gameState.round === 0 || gameState.round % 12 === 0) {
      gameState.deck = makeDeck(gameState.lastCombo);
    }
    const combo = gameState.deck[gameState.round % 12];
    const available = CHARACTERS.filter((character) =>
      character.job === combo.job && character.gender === combo.gender &&
      character.id !== gameState.character?.id
    );
    const character = randomItem(available.length ? available : CHARACTERS.filter((item) =>
      item.job === combo.job && item.gender === combo.gender
    ));
    gameState.character = character;
    gameState.lastCombo = combo.key;
    gameState.round += 1;
    return character;
  }

  function setProgress(prefix, round) {
    const position = ((round - 1) % 12) + 1;
    byId(`${prefix}-progress-label`).textContent = `${position} / 12`;
    byId(`${prefix}-progress-fill`).style.width = `${(position / 12) * 100}%`;
    byId(`${prefix}-progress-fill`).parentElement.setAttribute('aria-label', `Question ${position} of 12`);
  }

  function setScreen(id) {
    clearTimeout(state.timer);
    state.timer = null;
    screens.forEach((screen) => {
      const active = screen.id === `screen-${id}`;
      screen.classList.toggle('active', active);
      screen.hidden = !active;
    });
  }

  function resetGame(game) {
    clearTimeout(state.timer);
    const gameState = state[game];
    gameState.round = 0;
    gameState.deck = [];
    gameState.lastCombo = null;
    gameState.character = null;
    gameState.locked = false;
    if (game === 'build' || game === 'buildq') gameState.selected = [];
    if (game === 'ask') gameState.polarityDeck = [];
  }

  function showCharacter(image, character) {
    image.src = character.image;
    image.alt = `Illustration of a ${character.gender} ${character.jobLabel}`;
  }

  /* Simple synthesized sound effects (no audio files, works offline). */
  let audioCtx = null;
  let soundOn = true;
  try {
    soundOn = window.localStorage.getItem('jobs-sound-on') !== 'false';
  } catch (e) { /* Keep sound on if storage is unavailable. */ }

  function audioContext() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try {
        audioCtx = new Ctx();
      } catch (e) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur, type, vol, delay) {
    const ctx = audioContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  const sfx = {
    tap() { tone(620, 0.07, 'triangle', 0.05); },
    pop() { tone(360, 0.08, 'sine', 0.05); },
    clear() {
      tone(520, 0.09, 'triangle', 0.05);
      tone(340, 0.12, 'triangle', 0.05, 0.08);
    },
    correct() {
      tone(659, 0.12, 'triangle', 0.07);
      tone(880, 0.14, 'triangle', 0.07, 0.09);
      tone(1047, 0.22, 'triangle', 0.06, 0.18);
    },
    wrong() {
      tone(220, 0.16, 'sine', 0.05);
      tone(185, 0.22, 'sine', 0.045, 0.12);
    }
  };

  function updateSoundButtons() {
    document.querySelectorAll('[data-action="sound"]').forEach((btn) => {
      btn.textContent = soundOn ? '🔊' : '🔇';
      btn.setAttribute('aria-pressed', String(soundOn));
      btn.setAttribute('aria-label', soundOn ? 'Sound on. Tap to turn sound off' : 'Sound off. Tap to turn sound on');
    });
  }

  function toggleSound() {
    soundOn = !soundOn;
    try {
      window.localStorage.setItem('jobs-sound-on', String(soundOn));
    } catch (e) { /* Ignore unavailable storage. */ }
    updateSoundButtons();
    if (soundOn) sfx.tap();
  }

  function beginWho() {
    resetGame('who');
    setScreen('who');
    nextWhoQuestion();
  }

  function nextWhoQuestion() {
    const gameState = state.who;
    gameState.locked = false;
    const character = drawCharacter(gameState);
    showCharacter(byId('who-character'), character);
    setProgress('who', gameState.round);

    const otherJob = randomItem(JOBS.filter((job) => job.id !== character.job));
    const options = shuffle([
      { text: `${character.gender === 'male' ? "He's" : "She's"} a ${character.jobLabel}.`, correct: true },
      { text: `${character.gender === 'male' ? "He's" : "She's"} a ${otherJob.label}.`, correct: false },
      { text: `${character.gender === 'male' ? "She's" : "He's"} a ${character.jobLabel}.`, correct: false }
    ]);

    const list = byId('who-answers');
    list.replaceChildren();
    options.forEach((option) => {
      const button = document.createElement('button');
      button.className = 'answer-button';
      button.type = 'button';
      button.dataset.correct = String(option.correct);
      button.textContent = option.text;
      list.append(button);
    });
    setFeedback(byId('who-feedback'), 'Tap one answer!', '');
  }

  function setFeedback(element, text, kind) {
    element.className = `feedback${kind ? ` ${kind}` : ''}`;
    element.textContent = text;
  }

  function handleWhoAnswer(button) {
    const gameState = state.who;
    if (gameState.locked) return;
    if (button.dataset.correct === 'true') {
      gameState.locked = true;
      byId('who-answers').querySelectorAll('button').forEach((answer) => {
        answer.disabled = true;
        if (answer === button) answer.classList.add('correct');
      });
      setFeedback(byId('who-feedback'), `✓ ${randomItem(ANSWER_PRAISE)}`, 'success');
      sfx.correct();
      state.timer = window.setTimeout(nextWhoQuestion, 1500);
      return;
    }
    if (!button.classList.contains('try-again')) sfx.wrong();
    button.classList.add('try-again');
    setFeedback(byId('who-feedback'), 'Almost! Try another one.', 'gentle');
  }

  function beginBuild() {
    resetGame('build');
    setScreen('build');
    nextBuildQuestion();
  }

  function nextBuildQuestion() {
    const gameState = state.build;
    gameState.locked = false;
    gameState.selected = [];
    byId('sentence-slots').classList.remove('sentence-correct');
    const character = drawCharacter(gameState);
    showCharacter(byId('build-character'), character);
    setProgress('build', gameState.round);
    setFeedback(byId('build-feedback'), 'Tap three words to make a sentence.', '');
    renderBuild();
  }

  function renderBuild() {
    const selected = state.build.selected;
    const slots = byId('sentence-slots');
    slots.replaceChildren();
    for (let i = 0; i < 3; i += 1) {
      const token = selected[i];
      if (!token) {
        const empty = document.createElement('span');
        empty.className = 'sentence-slot empty-slot';
        empty.textContent = ['Who?', 'a', 'job'][i];
        slots.append(empty);
        continue;
      }
      const chosen = document.createElement('button');
      chosen.className = 'sentence-slot selected-slot';
      chosen.type = 'button';
      chosen.dataset.removeToken = token.id;
      chosen.setAttribute('aria-label', `Remove ${token.text}`);
      chosen.textContent = token.text;
      slots.append(chosen);
    }

    const words = [
      ...PRONOUNS.map((item) => ({ id: item.id, text: item.text, type: 'pronoun' })),
      { id: 'article-a', text: 'a', type: 'article' },
      ...JOBS.map((job) => ({ id: `job-${job.id}`, text: job.label, type: 'job', job: job.id }))
    ];
    const bank = byId('word-bank');
    bank.replaceChildren();
    words.forEach((word) => {
      const button = document.createElement('button');
      button.className = 'word-button';
      button.type = 'button';
      button.dataset.token = word.id;
      button.textContent = word.text;
      const isSelected = selected.some((token) => token.id === word.id);
      button.setAttribute('aria-pressed', String(isSelected));
      if (isSelected) button.classList.add('word-selected');
      button.disabled = gameStateLocked();
      bank.append(button);
    });
    byId('build-character').classList.toggle('character-success', state.build.locked);
    byId('build-character').parentElement.classList.toggle('is-success', state.build.locked);
    byId('build-character').parentElement.querySelector('.look-badge').textContent = state.build.locked ? '✓ Well done!' : '👀 Look carefully!';
    byId('build-character').parentElement.querySelector('.look-badge').classList.toggle('success-badge', state.build.locked);
    document.querySelector('[data-action="clear"]').disabled = state.build.locked;
    document.querySelector('[data-action="check"]').disabled = state.build.locked;
  }

  function gameStateLocked() {
    return state.build.locked;
  }

  function toggleWord(id) {
    const gameState = state.build;
    if (gameState.locked) return;
    const index = gameState.selected.findIndex((word) => word.id === id);
    if (index >= 0) {
      gameState.selected.splice(index, 1);
      sfx.pop();
    } else if (gameState.selected.length < 3) {
      sfx.tap();
      const button = byId('word-bank').querySelector(`[data-token="${CSS.escape(id)}"]`);
      if (!button) return;
      gameState.selected.push({
        id,
        text: button.textContent
      });
    }
    renderBuild();
    setFeedback(byId('build-feedback'), 'Tap three words to make a sentence.', '');
  }

  function checkSentence() {
    const gameState = state.build;
    if (gameState.locked) return;
    if (gameState.selected.length !== 3) {
      setFeedback(byId('build-feedback'), 'Choose 3 words first.', 'gentle');
      sfx.wrong();
      return;
    }
    const [subject, article, job] = gameState.selected.map((word) => word.id);
    const character = gameState.character;
    const correctSubject = character.gender === 'male' ? 'he' : 'she';
    const correct = subject === correctSubject && article === 'article-a' && job === `job-${character.job}`;
    if (!correct) {
      setFeedback(byId('build-feedback'), 'Almost! Tap a word to change it.', 'gentle');
      sfx.wrong();
      return;
    }
    gameState.locked = true;
    sfx.correct();
    const sentence = `${character.gender === 'male' ? "He's" : "She's"} a ${character.jobLabel}.`;
    const feedback = byId('build-feedback');
    feedback.className = 'feedback success build-success';
    feedback.replaceChildren();
    const tick = document.createElement('span');
    tick.className = 'success-tick';
    tick.textContent = '✓';
    const text = document.createElement('strong');
    text.textContent = `${sentence} Great!`;
    feedback.append(tick, text);
    byId('sentence-slots').classList.add('sentence-correct');
    renderBuild();
    state.timer = window.setTimeout(() => {
      byId('sentence-slots').classList.remove('sentence-correct');
      nextBuildQuestion();
    }, 1800);
  }

  function beginAsk() {
    resetGame('ask');
    setScreen('ask');
    nextAskQuestion();
  }

  function nextAskQuestion() {
    const gameState = state.ask;
    gameState.locked = false;
    const character = drawCharacter(gameState);
    showCharacter(byId('ask-character'), character);
    setProgress('ask', gameState.round);

    const badge = byId('ask-look-badge');
    badge.textContent = '👀 Look carefully!';
    badge.classList.remove('success-badge');
    byId('ask-character').parentElement.classList.remove('is-success');

    const position = (gameState.round - 1) % 12;
    if (position === 0 || gameState.polarityDeck.length !== 12) {
      gameState.polarityDeck = shuffle([true, true, true, true, true, true, false, false, false, false, false, false]);
    }
    const askCorrectJob = gameState.polarityDeck[position];
    const askedJob = askCorrectJob
      ? JOBS.find((job) => job.id === character.job)
      : randomItem(JOBS.filter((job) => job.id !== character.job));
    const pronoun = character.gender === 'male' ? 'he' : 'she';
    const otherPronoun = pronoun === 'he' ? 'she' : 'he';

    byId('ask-question').textContent = `Is ${pronoun} a ${askedJob.label}?`;
    const options = shuffle([
      { text: askCorrectJob ? `Yes, ${pronoun} is.` : `No, ${pronoun} isn't.`, correct: true },
      { text: askCorrectJob ? `No, ${pronoun} isn't.` : `Yes, ${pronoun} is.`, correct: false },
      { text: askCorrectJob ? `Yes, ${otherPronoun} is.` : `No, ${otherPronoun} isn't.`, correct: false }
    ]);

    const list = byId('ask-answers');
    list.replaceChildren();
    options.forEach((option) => {
      const button = document.createElement('button');
      button.className = 'answer-button';
      button.type = 'button';
      button.dataset.correct = String(option.correct);
      button.textContent = option.text;
      list.append(button);
    });
    setFeedback(byId('ask-feedback'), 'Tap one answer!', '');
  }

  function handleAskAnswer(button) {
    const gameState = state.ask;
    if (gameState.locked) return;
    if (button.dataset.correct === 'true') {
      gameState.locked = true;
      byId('ask-answers').querySelectorAll('button').forEach((answer) => {
        answer.disabled = true;
        if (answer === button) answer.classList.add('correct');
      });
      const badge = byId('ask-look-badge');
      badge.textContent = `✓ ${randomItem(ANSWER_PRAISE)}`;
      badge.classList.add('success-badge');
      byId('ask-character').parentElement.classList.add('is-success');
      setFeedback(byId('ask-feedback'), `✓ ${button.textContent} Great!`, 'success');
      sfx.correct();
      state.timer = window.setTimeout(nextAskQuestion, 1700);
      return;
    }
    if (!button.classList.contains('try-again')) sfx.wrong();
    button.classList.add('try-again');
    setFeedback(byId('ask-feedback'), 'Almost! Try another one.', 'gentle');
  }

  function beginBuildQ() {
    resetGame('buildq');
    setScreen('buildq');
    nextBuildQQuestion();
  }

  function nextBuildQQuestion() {
    const gameState = state.buildq;
    gameState.locked = false;
    gameState.selected = [];
    byId('question-slots').classList.remove('sentence-correct');
    const answerBubble = byId('buildq-answer');
    answerBubble.textContent = '';
    answerBubble.hidden = true;
    const character = drawCharacter(gameState);
    showCharacter(byId('buildq-character'), character);
    setProgress('buildq', gameState.round);
    setFeedback(byId('buildq-feedback'), 'Tap four words to ask a question.', '');
    renderBuildQ();
  }

  function renderBuildQ() {
    const selected = state.buildq.selected;
    const slots = byId('question-slots');
    slots.replaceChildren();
    for (let i = 0; i < 4; i += 1) {
      const token = selected[i];
      if (!token) {
        const empty = document.createElement('span');
        empty.className = 'sentence-slot empty-slot';
        empty.textContent = ['Is', 'Who?', 'a', 'job'][i];
        slots.append(empty);
        continue;
      }
      const chosen = document.createElement('button');
      chosen.className = 'sentence-slot selected-slot';
      chosen.type = 'button';
      chosen.dataset.removeToken = token.id;
      chosen.setAttribute('aria-label', `Remove ${token.text}`);
      chosen.textContent = token.text;
      slots.append(chosen);
    }
    const mark = document.createElement('span');
    mark.className = 'question-mark';
    mark.textContent = '?';
    slots.append(mark);

    const words = [
      { id: 'word-is', text: 'Is', type: 'is' },
      { id: 'he', text: 'he', type: 'pronoun' },
      { id: 'she', text: 'she', type: 'pronoun' },
      { id: 'article-a', text: 'a', type: 'article' },
      ...JOBS.map((job) => ({ id: `job-${job.id}`, text: job.label, type: 'job', job: job.id }))
    ];
    const bank = byId('question-word-bank');
    bank.replaceChildren();
    words.forEach((word) => {
      const button = document.createElement('button');
      button.className = 'word-button';
      button.type = 'button';
      button.dataset.token = word.id;
      button.textContent = word.text;
      const isSelected = selected.some((token) => token.id === word.id);
      button.setAttribute('aria-pressed', String(isSelected));
      if (isSelected) button.classList.add('word-selected');
      button.disabled = state.buildq.locked;
      bank.append(button);
    });
    byId('buildq-answer').hidden = !state.buildq.locked;
    byId('buildq-character').classList.toggle('character-success', state.buildq.locked);
    byId('buildq-character').parentElement.classList.toggle('is-success', state.buildq.locked);
    const badge = byId('buildq-look-badge');
    badge.textContent = state.buildq.locked ? '✓ Well done!' : '👀 Look carefully!';
    badge.classList.toggle('success-badge', state.buildq.locked);
    document.querySelector('[data-action="clearq"]').disabled = state.buildq.locked;
    document.querySelector('[data-action="checkq"]').disabled = state.buildq.locked;
  }

  function toggleQuestionWord(id) {
    const gameState = state.buildq;
    if (gameState.locked) return;
    const index = gameState.selected.findIndex((word) => word.id === id);
    if (index >= 0) {
      gameState.selected.splice(index, 1);
      sfx.pop();
    } else if (gameState.selected.length < 4) {
      const button = byId('question-word-bank').querySelector(`[data-token="${CSS.escape(id)}"]`);
      if (!button) return;
      sfx.tap();
      gameState.selected.push({
        id,
        text: button.textContent
      });
    }
    renderBuildQ();
    setFeedback(byId('buildq-feedback'), 'Tap four words to ask a question.', '');
  }

  function checkQuestion() {
    const gameState = state.buildq;
    if (gameState.locked) return;
    if (gameState.selected.length !== 4) {
      setFeedback(byId('buildq-feedback'), 'Choose 4 words first.', 'gentle');
      sfx.wrong();
      return;
    }
    const [isWord, pronounWord, article, jobWord] = gameState.selected.map((word) => word.id);
    const character = gameState.character;
    const correctPronoun = character.gender === 'male' ? 'he' : 'she';
    const correct = isWord === 'word-is' && pronounWord === correctPronoun && article === 'article-a' && jobWord === `job-${character.job}`;
    if (!correct) {
      setFeedback(byId('buildq-feedback'), 'Almost! Tap a word to change it.', 'gentle');
      sfx.wrong();
      return;
    }
    gameState.locked = true;
    sfx.correct();
    const question = `Is ${correctPronoun} a ${character.jobLabel}?`;
    const answer = `Yes, ${correctPronoun} is.`;
    byId('buildq-answer').textContent = answer;
    const feedback = byId('buildq-feedback');
    feedback.className = 'feedback success build-success';
    feedback.replaceChildren();
    const tick = document.createElement('span');
    tick.className = 'success-tick';
    tick.textContent = '✓';
    const text = document.createElement('strong');
    text.textContent = `${question} ${answer} Great!`;
    feedback.append(tick, text);
    byId('question-slots').classList.add('sentence-correct');
    renderBuildQ();
    state.timer = window.setTimeout(() => {
      byId('question-slots').classList.remove('sentence-correct');
      nextBuildQQuestion();
    }, 2000);
  }

  updateSoundButtons();

  document.addEventListener('click', (event) => {
    const actionTarget = event.target.closest('[data-action]');
    if (actionTarget && !actionTarget.disabled) {
      const action = actionTarget.dataset.action;
      if (action === 'start-who') { sfx.tap(); beginWho(); }
      else if (action === 'start-build') { sfx.tap(); beginBuild(); }
      else if (action === 'start-ask') { sfx.tap(); beginAsk(); }
      else if (action === 'start-buildq') { sfx.tap(); beginBuildQ(); }
      else if (action === 'menu') { sfx.tap(); setScreen('menu'); }
      else if (action === 'sound') toggleSound();
      else if (action === 'fullscreen') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.();
      } else if (action === 'clear' && !state.build.locked) {
        if (state.build.selected.length) sfx.clear();
        state.build.selected = [];
        renderBuild();
        setFeedback(byId('build-feedback'), 'Tap three words to make a sentence.', '');
      } else if (action === 'check') checkSentence();
      else if (action === 'clearq' && !state.buildq.locked) {
        if (state.buildq.selected.length) sfx.clear();
        state.buildq.selected = [];
        renderBuildQ();
        setFeedback(byId('buildq-feedback'), 'Tap four words to ask a question.', '');
      } else if (action === 'checkq') checkQuestion();
      return;
    }

    const answer = event.target.closest('.answer-button');
    if (answer) {
      if (answer.closest('#ask-answers')) handleAskAnswer(answer);
      else handleWhoAnswer(answer);
    }
    const removeToken = event.target.closest('[data-remove-token]');
    if (removeToken) {
      if (removeToken.closest('#question-slots')) {
        if (!state.buildq.locked) toggleQuestionWord(removeToken.dataset.removeToken);
      } else if (!state.build.locked) toggleWord(removeToken.dataset.removeToken);
    }
    const word = event.target.closest('[data-token]');
    if (word && !word.disabled) {
      if (word.closest('#question-word-bank')) toggleQuestionWord(word.dataset.token);
      else toggleWord(word.dataset.token);
    }
  });
})();
