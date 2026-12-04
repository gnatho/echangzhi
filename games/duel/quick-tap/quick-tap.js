(function () {
  'use strict';

  var CONFIG = DuelEngine.CONFIG;
  var byId = function (id) { return document.getElementById(id); };
  var game = null;
  var tickTimer = null;
  var transitionTimer = null;
  var hpTrailTimers = { 1: null, 2: null };
  var secondsRemaining = CONFIG.QUESTION_TIME_SECONDS;
  var roundEnding = false;
  var announcerTimer = null;
  var renderedQuestionKey = null;
  var matchSettings = { separateQuestions: false, skipCountdown: false, noTimeLimit: false };

  function setText(id, value) { byId(id).textContent = value; }
  function clearTimers() {
    clearInterval(tickTimer);
    clearTimeout(transitionTimer);
    tickTimer = null;
    transitionTimer = null;
  }
  function playSound(name) {
    if (DuelSFX.isEnabled()) DuelSFX[name].apply(DuelSFX, Array.prototype.slice.call(arguments, 1));
  }
  function announce(message, powered) {
    var node = byId('game-announcer');
    node.textContent = message;
    node.classList.remove('show');
    if (powered) node.style.background = 'linear-gradient(135deg,#fde047,#fb923c)';
    else node.style.background = '';
    void node.offsetWidth;
    node.classList.add('show');
    clearTimeout(announcerTimer);
    announcerTimer = setTimeout(function () { node.classList.remove('show'); }, 1000);
  }

  function optionMarkup(option, playerId, snapshot) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-option';
    button.dataset.optionId = option.id;
    button.setAttribute('aria-label', option.label);
    button.disabled = snapshot.phase !== 'active' || snapshot.players[playerId].answeredThisRound;
    if (snapshot.players[playerId].eliminatedOptions.indexOf(option.id) !== -1) {
      button.classList.add('is-eliminated');
      button.disabled = true;
      button.setAttribute('aria-hidden', 'true');
    }

    var media = document.createElement('span');
    media.className = 'option-media';
    if (option.media.type === 'img') {
      var img = document.createElement('img');
      img.src = option.media.src;
      img.alt = '';
      img.draggable = false;
      img.onerror = function () {
        media.innerHTML = '<span class="missing-art" aria-hidden="true">' + emojiFor(option.label) + '</span>';
      };
      media.appendChild(img);
    } else {
      media.innerHTML = QuickTapIllustrations.getSVG(option.media.key);
    }
    var label = document.createElement('span');
    label.className = 'option-label';
    label.textContent = option.label;
    button.appendChild(media);
    button.appendChild(label);
    button.addEventListener('click', function () { answer(playerId, option.id); });
    return button;
  }

  function emojiFor(label) {
    var word = String(label).toLowerCase();
    if (/elephant|giraffe|lion|monkey|frog|duck|cat|dog|zebra|tiger/.test(word)) return '🐾';
    if (/apple|banana|grape|watermelon|pizza|cake|lemon|strawberr/.test(word)) return '🍎';
    if (/bus|train|plane|car|bicycle|bike/.test(word)) return '🚗';
    if (/book|pen|chair|clock|umbrella/.test(word)) return '📚';
    return '🌟';
  }

  function renderQuestion(snapshot) {
    var questionKey = snapshot.roundIndex + ':' + snapshot.questionsByPlayer[1].id + ':' + snapshot.questionsByPlayer[2].id;
    if (renderedQuestionKey !== questionKey) {
      renderedQuestionKey = questionKey;
      [1, 2].forEach(function (pid) {
        var options = byId('options-' + pid);
        options.replaceChildren();
        snapshot.roundOptions[pid].forEach(function (option) {
          options.appendChild(optionMarkup(option, pid, snapshot));
        });
      });
    }
    [1, 2].forEach(function (pid) {
      var q = snapshot.questionsByPlayer[pid] || snapshot.question;
      setText('question-' + pid, q.instruction);
      setText('difficulty-' + pid, q.category + ' · ' + q.difficulty);
      var options = byId('options-' + pid);
      var player = snapshot.players[pid];
      options.querySelectorAll('.answer-option').forEach(function (button) {
        var id = button.dataset.optionId;
        var eliminated = player.eliminatedOptions.indexOf(id) !== -1;
        button.disabled = snapshot.phase !== 'active' || player.answeredThisRound || eliminated;
        button.classList.toggle('is-eliminated', eliminated);
        button.classList.toggle('is-locked', player.selectedOptionId === id);
      });
    });
    setText('round-badge', 'ROUND\n' + (snapshot.roundIndex + 1) + ' / ' + snapshot.totalQuestions);
    byId('round-badge').innerHTML = 'ROUND<br>' + (snapshot.roundIndex + 1) + ' / ' + snapshot.totalQuestions;
  }

  function renderPlayer(snapshot, pid) {
    var player = snapshot.players[pid];
    var opponent = snapshot.players[pid === 1 ? 2 : 1];
    var fill = byId('hp-fill-' + pid);
    var trail = byId('hp-trail-' + pid);
    var previous = Number(fill.dataset.hp || CONFIG.STARTING_HP);
    var pct = player.hp / CONFIG.STARTING_HP;
    clearTimeout(hpTrailTimers[pid]);
    if (player.hp < previous) {
      trail.style.transform = 'scaleX(' + (previous / CONFIG.STARTING_HP) + ')';
      hpTrailTimers[pid] = setTimeout(function () { trail.style.transform = 'scaleX(' + pct + ')'; }, 220);
      byId('hp-frame-' + pid).classList.remove('hit-flash');
      void byId('hp-frame-' + pid).offsetWidth;
      byId('hp-frame-' + pid).classList.add('hit-flash');
    } else {
      trail.style.transform = 'scaleX(' + pct + ')';
    }
    fill.style.transform = 'scaleX(' + pct + ')';
    fill.dataset.hp = player.hp;
    fill.classList.remove('tier-green', 'tier-orange', 'tier-red');
    fill.classList.add('tier-' + player.healthTier);
    setText('hp-readout-' + pid, player.hp + ' HP');

    var pips = byId('combo-pips-' + pid);
    pips.replaceChildren();
    for (var i = 0; i < CONFIG.COMBO_REQUIREMENT; i++) {
      var pip = document.createElement('span');
      pip.className = 'combo-pip' + (player.comboCharges > 0 || i < player.streak ? ' filled' : '');
      pips.appendChild(pip);
    }
    var label = byId('combo-label-' + pid);
    label.classList.toggle('powered', player.comboCharges > 0);
    label.textContent = player.comboCharges > 0 ? 'POWER × ' + player.comboCharges : 'COMBO ' + player.streak + '/' + CONFIG.COMBO_REQUIREMENT;
    byId('hp-frame-' + pid).classList.toggle('combo-glow', player.comboCharges > 0);
    byId('avatar-' + pid).classList.toggle('combo-active', player.comboCharges > 0);

    var guard = byId('guard-' + pid);
    guard.classList.toggle('active', player.comebackGuard);
    var hintButton = byId('hint-' + pid);
    hintButton.disabled = snapshot.phase !== 'active' || player.answeredThisRound || player.hintsRemaining <= 0;
    setText('hint-count-' + pid, '✨ HINTS ' + player.hintsRemaining);
    byId('panel-' + pid).classList.toggle('answer-submitted', player.answeredThisRound);

    var state = player.answeredThisRound ? (player.lastOutcome === 'timeout' ? 'TIME’S UP' : 'ANSWER LOCKED') : (snapshot.phase === 'active' ? 'YOUR TURN!' : 'GET READY');
    setText('answer-state-' + pid, state);
    var feedback = player.lastOutcome === 'correct' ? 'Great tap! ✨' : player.lastOutcome === 'wrong' ? 'Not quite — keep going!' : player.lastOutcome === 'timeout' ? 'No answer this time.' : 'Choose one picture!';
    setText('feedback-' + pid, feedback);
    var avatar = byId('avatar-' + pid);
    if (player.lastOutcome === 'correct') avatar.innerHTML = DuelAvatars.getAvatarSVG(pid, player.comboCharges > 0 ? 'combo' : 'attack');
    else if (player.lastOutcome === 'wrong') avatar.innerHTML = DuelAvatars.getAvatarSVG(pid, 'oops');
    else if (player.lastOutcome === 'timeout') avatar.innerHTML = DuelAvatars.getAvatarSVG(pid, 'idle');
    else avatar.innerHTML = DuelAvatars.getAvatarSVG(pid, player.hp < opponent.hp ? 'hit' : 'idle');
  }

  function render(snapshot) {
    renderQuestion(snapshot);
    renderPlayer(snapshot, 1);
    renderPlayer(snapshot, 2);
  }

  function animateAvatar(pid, mood) {
    var node = byId('avatar-' + pid);
    node.innerHTML = DuelAvatars.getAvatarSVG(pid, mood);
    node.classList.remove('anim-attack', 'anim-hit', 'anim-oops');
    void node.offsetWidth;
    node.classList.add(mood === 'attack' || mood === 'combo' ? 'anim-attack' : mood === 'oops' ? 'anim-oops' : 'anim-hit');
    setTimeout(function () { node.classList.remove('anim-attack', 'anim-hit', 'anim-oops'); }, 440);
  }

  function floatingDamage(pid, text, powered, good) {
    var panel = byId('panel-' + pid);
    var shell = byId('arena-shell');
    var item = document.createElement('div');
    item.className = 'damage-float' + (powered ? ' power' : '') + (good ? ' good' : '');
    item.textContent = text;
    item.style.left = (panel.offsetLeft + panel.offsetWidth / 2) + 'px';
    item.style.top = (panel.offsetTop + Math.max(100, panel.offsetHeight * .36)) + 'px';
    byId('floating-effects').appendChild(item);
    setTimeout(function () { item.remove(); }, 900);
  }

  function playSlash(pid, powered) {
    var slash = byId('slash-effect');
    slash.className = 'slash-effect p' + pid + ' active' + (powered ? ' powered' : '');
    void slash.offsetWidth;
    setTimeout(function () { slash.className = 'slash-effect'; }, 500);
  }

  function shakeArena(powered) {
    var arena = byId('arena-shell');
    arena.classList.remove('shake-light', 'shake-heavy');
    void arena.offsetWidth;
    arena.classList.add(powered ? 'shake-heavy' : 'shake-light');
    setTimeout(function () { arena.classList.remove('shake-light', 'shake-heavy'); }, powered ? 360 : 280);
  }

  function answer(pid, optionId) {
    if (!game) return;
    var result = game.submitAnswer(pid, optionId);
    if (!result.accepted) return;
    playSound('unlock');
    if (result.isCorrect) {
      animateAvatar(pid, result.usedPowered ? 'combo' : 'attack');
      animateAvatar(result.targetId, 'hit');
      byId('panel-' + result.targetId).classList.remove('flash-damage');
      void byId('panel-' + result.targetId).offsetWidth;
      byId('panel-' + result.targetId).classList.add('flash-damage');
      playSlash(pid, result.usedPowered);
      shakeArena(result.usedPowered);
      floatingDamage(result.targetId, '−' + result.actualDamage + ' HP', result.usedPowered, false);
      playSound('attack', result.usedPowered, result.guardBlocked);
      if (result.usedPowered) announce('POWER ATTACK!', true);
      if (result.comboTriggered) {
        playSound('comboReady');
        announce('5 HIT COMBO!', true);
      }
    } else {
      animateAvatar(pid, 'oops');
      byId('panel-' + pid).classList.remove('flash-damage');
      void byId('panel-' + pid).offsetWidth;
      byId('panel-' + pid).classList.add('flash-damage');
      floatingDamage(pid, '−' + result.selfDamage + ' HP', false, false);
      playSound('oops');
    }
    Object.keys(result.comebackChanges).forEach(function (index) {
      var change = result.comebackChanges[index];
      var playerId = Number(index);
      if (change.changed && change.active) {
        byId('guard-' + playerId).classList.add('shield-pop');
        setTimeout(function () { byId('guard-' + playerId).classList.remove('shield-pop'); }, 600);
      }
    });
    render(game.getSnapshot());
    if (result.bothAnswered) revealRound();
  }

  function updateTimer(value, unit, urgent) {
    setText('timer-num', value);
    setText('timer-unit', unit);
    byId('timer-pill').classList.toggle('urgent', !!urgent);
  }

  function beginCountdown() {
    roundEnding = false;
    if (matchSettings.skipCountdown) {
      setText('center-caption', 'TAP WHEN READY!');
      updateTimer(matchSettings.noTimeLimit ? '∞' : CONFIG.QUESTION_TIME_SECONDS, matchSettings.noTimeLimit ? 'NO LIMIT' : 'SECONDS', false);
      activateRound();
      return;
    }
    var count = CONFIG.COUNTDOWN_SECONDS;
    setText('center-caption', 'GET READY!');
    updateTimer(count, 'READY', false);
    playSound('countdownTick', count);
    tickTimer = setInterval(function () {
      count -= 1;
      if (count > 0) {
        updateTimer(count, 'READY', false);
        playSound('countdownTick', count);
        return;
      }
      clearInterval(tickTimer);
      tickTimer = null;
      updateTimer('GO!', 'TAP', false);
      setText('center-caption', 'GOOD LUCK!');
      playSound('countdownTick', 0);
      transitionTimer = setTimeout(function () {
        activateRound();
      }, 380);
    }, 1000);
  }

  function activateRound() {
    if (!game || !game.beginActiveRound()) return;
    render(game.getSnapshot());
    if (matchSettings.noTimeLimit) {
      updateTimer('∞', 'NO LIMIT', false);
      setText('center-caption', 'TAKE YOUR TIME!');
      return;
    }
    secondsRemaining = CONFIG.QUESTION_TIME_SECONDS;
    updateTimer(secondsRemaining, 'SECONDS', false);
    setText('center-caption', 'TAP THE RIGHT PICTURE!');
    tickTimer = setInterval(function () {
      if (!game || game.getSnapshot().phase !== 'active') return;
      secondsRemaining -= 1;
      updateTimer(secondsRemaining, 'SECONDS', secondsRemaining <= 3);
      if (secondsRemaining <= 3 && secondsRemaining > 0) playSound('countdownTick', secondsRemaining);
      if (secondsRemaining <= 0) timeoutRound();
    }, 1000);
  }

  function revealRound() {
    if (!game || roundEnding) return;
    roundEnding = true;
    clearTimers();
    var snapshot = game.getSnapshot();
    if (snapshot.phase !== 'revealing') return;
    updateTimer('✓', 'REVEAL', false);
    setText('center-caption', 'ANSWERS REVEALED!');
    [1, 2].forEach(function (pid) {
      var q = snapshot.questionsByPlayer[pid] || snapshot.question;
      var correctOption = q.options.find(function (option) { return option.id === q.correctId; });
      var buttons = byId('options-' + pid).querySelectorAll('.answer-option');
      buttons.forEach(function (button) {
        button.disabled = true;
        if (button.dataset.optionId === q.correctId) button.classList.add('is-correct');
        else if (button.dataset.optionId === snapshot.players[pid].selectedOptionId && snapshot.players[pid].lastOutcome === 'wrong') button.classList.add('is-wrong');
      });
      if (snapshot.players[pid].lastOutcome === 'timeout') setText('feedback-' + pid, 'No answer. Correct: ' + correctOption.label);
      else setText('feedback-' + pid, q.explanation);
    });
    playSound('reveal');
    transitionTimer = setTimeout(function () {
      var step = game.advanceRound();
      if (step.finished) {
        showResults(step.results);
        return;
      }
      setText('center-caption', 'GET READY!');
      render(game.getSnapshot());
      beginCountdown();
    }, CONFIG.REVEAL_DELAY_MS);
  }

  function timeoutRound() {
    if (!game || roundEnding) return;
    var result = game.handleTimeout();
    if (!result.accepted) return;
    result.timedOutPlayers.forEach(function (pid) {
      setText('answer-state-' + pid, 'TIME’S UP');
      setText('feedback-' + pid, 'No answer this time.');
      floatingDamage(pid, 'TIME!', false, true);
    });
    render(game.getSnapshot());
    revealRound();
  }

  function useHint(pid) {
    if (!game) return;
    var result = game.useHint(pid);
    if (!result.accepted) return;
    playSound('hint');
    setText('feedback-' + pid, 'A tricky choice is hidden!');
    render(game.getSnapshot());
  }

  function showResults(results) {
    clearTimers();
    setText('center-caption', 'MATCH COMPLETE');
    setText('timer-num', '★');
    setText('timer-unit', 'FINISH');
    setText('results-title', results.headline);
    setText('result-mark', results.winner === 0 ? '🤝' : '🏆');
    var grid = byId('results-grid');
    grid.replaceChildren();
    [1, 2].forEach(function (pid) {
      var player = results.players[pid];
      var card = document.createElement('section');
      card.className = 'result-card' + (pid === 2 ? ' p2' : '');
      var heading = document.createElement('h2');
      heading.textContent = player.name;
      var hp = document.createElement('span');
      hp.className = 'result-hp';
      hp.textContent = player.hp + ' HP';
      heading.appendChild(hp);
      card.appendChild(heading);
      var stats = document.createElement('div');
      stats.className = 'result-stats';
      [
        [player.correctCount + ' / ' + player.totalQuestions, 'Correct'],
        [player.accuracyPercent + '%', 'Accuracy'],
        [player.longestStreak, 'Best streak'],
        [player.combosActivated, 'Combos']
      ].forEach(function (item) {
        var cell = document.createElement('div');
        cell.className = 'result-stat';
        var value = document.createElement('b');
        value.textContent = item[0];
        var caption = document.createElement('span');
        caption.textContent = item[1];
        cell.appendChild(value);
        cell.appendChild(caption);
        stats.appendChild(cell);
      });
      card.appendChild(stats);
      grid.appendChild(card);
    });
    byId('results-screen').classList.add('active');
    byId('result-mark').classList.remove('victory-pop');
    void byId('result-mark').offsetWidth;
    byId('result-mark').classList.add('victory-pop');
    playSound('victory');
  }

  function startMatch() {
    clearTimers();
    byId('results-screen').classList.remove('active');
    matchSettings.separateQuestions = byId('different-questions').checked;
    matchSettings.skipCountdown = byId('countdown-toggle').getAttribute('aria-pressed') !== 'true';
    matchSettings.noTimeLimit = byId('timer-toggle').getAttribute('aria-pressed') !== 'true';
    var questions = matchSettings.separateQuestions
      ? DuelEngine.selectDistinctPlayerQuestions(QuickTapQuestions.BANK)
      : DuelEngine.selectMatchQuestions(QuickTapQuestions.BANK);
    game = DuelEngine.createMatch(questions);
    game.startMatch();
    renderedQuestionKey = null;
    render(game.getSnapshot());
    byId('start-screen').classList.remove('active');
    [1, 2].forEach(function (pid) {
      setText('feedback-' + pid, 'Choose one picture!');
      setText('answer-state-' + pid, 'GET READY');
      byId('avatar-' + pid).innerHTML = DuelAvatars.getAvatarSVG(pid, 'idle');
    });
    beginCountdown();
  }

  byId('start-button').addEventListener('click', function () {
    playSound('unlock');
    startMatch();
  });
  byId('rematch-button').addEventListener('click', startMatch);
  byId('back-button').addEventListener('click', function () { window.location.href = '../../index.html'; });
  byId('hint-1').addEventListener('click', function () { useHint(1); });
  byId('hint-2').addEventListener('click', function () { useHint(2); });
  byId('countdown-toggle').addEventListener('click', function () {
    var enabled = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    this.querySelector('b').textContent = enabled ? 'ON · 3 sec' : 'OFF · instant';
  });
  byId('timer-toggle').addEventListener('click', function () {
    var enabled = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    this.querySelector('b').textContent = enabled ? 'ON · 10 sec' : 'OFF · no limit';
  });
  byId('sound-toggle').addEventListener('click', function () {
    var enabled = !DuelSFX.isEnabled();
    DuelSFX.setEnabled(enabled);
    this.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    this.textContent = enabled ? '🔊 SOUND ON' : '🔇 SOUND OFF';
    if (enabled) DuelSFX.unlock();
  });
  byId('fullscreen-toggle').addEventListener('click', function () {
    if (!document.fullscreenElement) {
      var request = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      if (request && request.catch) request.catch(function () {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  });

  [1, 2].forEach(function (pid) {
    byId('avatar-' + pid).innerHTML = DuelAvatars.getAvatarSVG(pid, 'idle');
    byId('hp-fill-' + pid).style.transform = 'scaleX(1)';
    byId('hp-trail-' + pid).style.transform = 'scaleX(1)';
    for (var pip = 0; pip < CONFIG.COMBO_REQUIREMENT; pip++) {
      var node = document.createElement('span');
      node.className = 'combo-pip';
      byId('combo-pips-' + pid).appendChild(node);
    }
  });
}());
