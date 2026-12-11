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
    build: { round: 0, deck: [], lastCombo: null, character: null, selected: [], locked: false }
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
    if (game === 'build') gameState.selected = [];
  }

  function showCharacter(image, character) {
    image.src = character.image;
    image.alt = `Illustration of a ${character.gender} ${character.jobLabel}`;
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
      state.timer = window.setTimeout(nextWhoQuestion, 1500);
      return;
    }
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
    } else if (gameState.selected.length < 3) {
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
      return;
    }
    const [subject, article, job] = gameState.selected.map((word) => word.id);
    const character = gameState.character;
    const correctSubject = character.gender === 'male' ? 'he' : 'she';
    const correct = subject === correctSubject && article === 'article-a' && job === `job-${character.job}`;
    if (!correct) {
      setFeedback(byId('build-feedback'), 'Almost! Tap a word to change it.', 'gentle');
      return;
    }
    gameState.locked = true;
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

  document.addEventListener('click', (event) => {
    const actionTarget = event.target.closest('[data-action]');
    if (actionTarget && !actionTarget.disabled) {
      const action = actionTarget.dataset.action;
      if (action === 'start-who') beginWho();
      else if (action === 'start-build') beginBuild();
      else if (action === 'menu') setScreen('menu');
      else if (action === 'fullscreen') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.();
      } else if (action === 'clear' && !state.build.locked) {
        state.build.selected = [];
        renderBuild();
        setFeedback(byId('build-feedback'), 'Tap three words to make a sentence.', '');
      } else if (action === 'check') checkSentence();
      return;
    }

    const answer = event.target.closest('.answer-button');
    if (answer) handleWhoAnswer(answer);
    const removeToken = event.target.closest('[data-remove-token]');
    if (removeToken && !state.build.locked) toggleWord(removeToken.dataset.removeToken);
    const word = event.target.closest('[data-token]');
    if (word && !word.disabled) toggleWord(word.dataset.token);
  });
})();
