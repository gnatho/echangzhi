(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DuelEngine = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CONFIG = Object.freeze({
    STARTING_HP: 100,
    NORMAL_ATTACK_DAMAGE: 3,
    WRONG_SELF_DAMAGE: 1,
    COMBO_REQUIREMENT: 5,
    POWERED_ATTACK_DAMAGE: 4,
    POWERED_ATTACKS_PER_COMBO: 2,
    COMEBACK_GUARD_THRESHOLD: 20,
    GUARD_DAMAGE_REDUCTION: 1,
    QUESTIONS_PER_MATCH: 30,
    EASY_COUNT: 10,
    NORMAL_COUNT: 10,
    CHALLENGE_COUNT: 10,
    QUESTION_TIME_SECONDS: 10,
    COUNTDOWN_SECONDS: 3,
    REVEAL_DELAY_MS: 1200,
    HINTS_PER_PLAYER: 2
  });

  function shuffleArray(items, rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var arr = items.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function getHealthColorTier(hp) {
    if (hp >= 70) return 'green';
    if (hp >= 35) return 'orange';
    return 'red';
  }

  /**
   * Picks 30 unique questions (10 per difficulty) and shuffles match order.
   */
  function selectMatchQuestions(questionBank, rng) {
    if (!Array.isArray(questionBank) || questionBank.length === 0) {
      throw new Error('Question bank must be a non-empty array.');
    }

    var easyPool = shuffleArray(questionBank.filter(function (q) { return q.difficulty === 'easy'; }), rng);
    var normalPool = shuffleArray(questionBank.filter(function (q) { return q.difficulty === 'normal'; }), rng);
    var challengePool = shuffleArray(questionBank.filter(function (q) { return q.difficulty === 'challenge'; }), rng);

    var selected = [];
    var seenIds = {};

    function takeFrom(pool, count) {
      for (var i = 0; i < pool.length && count > 0; i++) {
        var q = pool[i];
        if (!seenIds[q.id]) {
          seenIds[q.id] = true;
          selected.push(q);
          count--;
        }
      }
      return count;
    }

    takeFrom(easyPool, CONFIG.EASY_COUNT);
    takeFrom(normalPool, CONFIG.NORMAL_COUNT);
    takeFrom(challengePool, CONFIG.CHALLENGE_COUNT);

    if (selected.length < CONFIG.QUESTIONS_PER_MATCH) {
      var fallback = shuffleArray(questionBank, rng);
      takeFrom(fallback, CONFIG.QUESTIONS_PER_MATCH - selected.length);
    }

    return shuffleArray(selected, rng);
  }

  /**
   * Builds two disjoint 30-question sets so the players can receive different prompts.
   * The bank needs at least 20 questions in each difficulty tier.
   */
  function selectDistinctPlayerQuestions(questionBank, rng) {
    if (!Array.isArray(questionBank) || questionBank.length === 0) {
      throw new Error('Question bank must be a non-empty array.');
    }
    var rand = typeof rng === 'function' ? rng : Math.random;
    var sets = { 1: [], 2: [] };
    ['easy', 'normal', 'challenge'].forEach(function (difficulty) {
      var pool = shuffleArray(questionBank.filter(function (q) { return q.difficulty === difficulty; }), rand);
      if (pool.length < CONFIG.EASY_COUNT * 2) {
        throw new Error('Question bank needs at least 20 ' + difficulty + ' questions for two different sets.');
      }
      sets[1] = sets[1].concat(pool.slice(0, CONFIG.EASY_COUNT));
      sets[2] = sets[2].concat(pool.slice(CONFIG.EASY_COUNT, CONFIG.EASY_COUNT * 2));
    });
    sets[1] = shuffleArray(sets[1], rand);
    sets[2] = shuffleArray(sets[2], rand);
    return sets;
  }

  function createPlayerState(id, name) {
    return {
      id: id,
      name: name,
      hp: CONFIG.STARTING_HP,
      streak: 0,
      rawStreak: 0,
      longestStreak: 0,
      comboCharges: 0,
      combosActivated: 0,
      hintsRemaining: CONFIG.HINTS_PER_PLAYER,
      comebackGuard: false,
      answeredCount: 0,
      correctCount: 0,
      wrongCount: 0,
      timeoutCount: 0,
      answeredThisRound: false,
      lastOutcome: null,
      selectedOptionId: null,
      eliminatedOptions: []
    };
  }

  function createMatch(questions, options) {
    var opts = options || {};
    var rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    var isSeparate = !!(questions && !Array.isArray(questions) && Array.isArray(questions[1]) && Array.isArray(questions[2]));
    var questionsByPlayer = isSeparate
      ? { 1: questions[1].slice(), 2: questions[2].slice() }
      : { 1: Array.isArray(questions) ? questions.slice() : [], 2: Array.isArray(questions) ? questions.slice() : [] };
    var matchQuestions = questionsByPlayer[1];

    if (matchQuestions.length === 0 || questionsByPlayer[2].length !== matchQuestions.length) {
      throw new Error('Cannot start a match without questions.');
    }

    var state = {
      phase: 'ready', // 'ready' | 'countdown' | 'active' | 'revealing' | 'finished'
      roundIndex: 0,
      questions: matchQuestions,
      questionsByPlayer: questionsByPlayer,
      separateQuestions: isSeparate,
      roundOptions: { 1: [], 2: [] },
      players: {
        1: createPlayerState(1, opts.p1Name || 'PLAYER 1'),
        2: createPlayerState(2, opts.p2Name || 'PLAYER 2')
      }
    };

    function getCurrentQuestion(playerId) {
      var pid = playerId === 2 ? 2 : 1;
      return state.questionsByPlayer[pid][state.roundIndex] || null;
    }

    function prepareRound(index) {
      state.roundIndex = index;
      [1, 2].forEach(function (pid) {
        var p = state.players[pid];
        var q = getCurrentQuestion(pid);
        p.answeredThisRound = false;
        p.lastOutcome = null;
        p.selectedOptionId = null;
        p.eliminatedOptions = [];
        state.roundOptions[pid] = shuffleArray(q.options, rng);
      });
    }

    function updateComebackGuards() {
      var p1 = state.players[1];
      var p2 = state.players[2];
      var prev1 = p1.comebackGuard;
      var prev2 = p2.comebackGuard;

      p1.comebackGuard = (p2.hp - p1.hp) >= CONFIG.COMEBACK_GUARD_THRESHOLD;
      p2.comebackGuard = (p1.hp - p2.hp) >= CONFIG.COMEBACK_GUARD_THRESHOLD;

      return {
        1: { active: p1.comebackGuard, changed: p1.comebackGuard !== prev1 },
        2: { active: p2.comebackGuard, changed: p2.comebackGuard !== prev2 }
      };
    }

    function startMatch() {
      state.players[1] = createPlayerState(1, opts.p1Name || 'PLAYER 1');
      state.players[2] = createPlayerState(2, opts.p2Name || 'PLAYER 2');
      prepareRound(0);
      state.phase = 'countdown';
      return getSnapshot();
    }

    function beginActiveRound() {
      if (state.phase !== 'countdown') {
        return false;
      }
      state.phase = 'active';
      return true;
    }

    function submitAnswer(playerId, optionId) {
      if (state.phase !== 'active') {
        return { accepted: false, reason: 'round_not_active' };
      }

      var player = state.players[playerId];
      var opponent = state.players[playerId === 1 ? 2 : 1];
      if (!player || !opponent) {
        return { accepted: false, reason: 'invalid_player' };
      }
      if (player.answeredThisRound) {
        return { accepted: false, reason: 'already_answered' };
      }
      if (player.eliminatedOptions.indexOf(optionId) !== -1) {
        return { accepted: false, reason: 'option_eliminated' };
      }

      var q = getCurrentQuestion(playerId);
      var validOption = q && q.options.some(function (o) { return o.id === optionId; });
      if (!validOption) {
        return { accepted: false, reason: 'invalid_option' };
      }

      // Lock this player's answer atomically before any calculations
      player.answeredThisRound = true;
      player.selectedOptionId = optionId;
      player.answeredCount += 1;

      var isCorrect = optionId === q.correctId;
      var isFinalQuestion = state.roundIndex >= state.questions.length - 1;
      var minHp = isFinalQuestion ? 0 : 1;

      var usedPowered = false;
      var comboTriggered = false;
      var rawDamage = 0;
      var actualDamage = 0;
      var selfDamage = 0;
      var guardBlocked = false;

      if (isCorrect) {
        player.correctCount += 1;
        player.rawStreak += 1;
        if (player.rawStreak > player.longestStreak) {
          player.longestStreak = player.rawStreak;
        }

        if (player.comboCharges > 0) {
          usedPowered = true;
          rawDamage = CONFIG.POWERED_ATTACK_DAMAGE;
          player.comboCharges -= 1;
          player.streak = 0;
        } else {
          rawDamage = CONFIG.NORMAL_ATTACK_DAMAGE;
          player.streak += 1;
          if (player.streak >= CONFIG.COMBO_REQUIREMENT) {
            comboTriggered = true;
            player.combosActivated += 1;
            player.comboCharges = CONFIG.POWERED_ATTACKS_PER_COMBO;
            player.streak = 0;
          }
        }

        guardBlocked = opponent.comebackGuard;
        actualDamage = guardBlocked
          ? Math.max(0, rawDamage - CONFIG.GUARD_DAMAGE_REDUCTION)
          : rawDamage;

        opponent.hp = Math.max(minHp, opponent.hp - actualDamage);
        player.lastOutcome = 'correct';
      } else {
        player.wrongCount += 1;
        player.rawStreak = 0;
        player.streak = 0;
        selfDamage = CONFIG.WRONG_SELF_DAMAGE;
        player.hp = Math.max(minHp, player.hp - selfDamage);
        player.lastOutcome = 'wrong';
      }

      var comebackChanges = updateComebackGuards();
      var bothAnswered = state.players[1].answeredThisRound && state.players[2].answeredThisRound;
      if (bothAnswered) {
        state.phase = 'revealing';
      }

      return {
        accepted: true,
        playerId: playerId,
        targetId: opponent.id,
        optionId: optionId,
        correctId: q.correctId,
        isCorrect: isCorrect,
        usedPowered: usedPowered,
        comboTriggered: comboTriggered,
        rawDamage: rawDamage,
        actualDamage: actualDamage,
        selfDamage: selfDamage,
        guardBlocked: guardBlocked,
        bothAnswered: bothAnswered,
        comebackChanges: comebackChanges,
        p1Hp: state.players[1].hp,
        p2Hp: state.players[2].hp
      };
    }

    function handleTimeout() {
      if (state.phase !== 'active') {
        return { accepted: false, timedOutPlayers: [] };
      }

      var timedOutPlayers = [];
      [1, 2].forEach(function (pid) {
        var p = state.players[pid];
        if (!p.answeredThisRound) {
          p.answeredThisRound = true;
          p.timeoutCount += 1;
          p.rawStreak = 0;
          p.streak = 0;
          p.lastOutcome = 'timeout';
          timedOutPlayers.push(pid);
        }
      });

      state.phase = 'revealing';
      return {
        accepted: true,
        timedOutPlayers: timedOutPlayers
      };
    }

    function useHint(playerId) {
      if (state.phase !== 'active') {
        return { accepted: false, reason: 'round_not_active' };
      }
      var player = state.players[playerId];
      if (!player) {
        return { accepted: false, reason: 'invalid_player' };
      }
      if (player.answeredThisRound) {
        return { accepted: false, reason: 'already_answered' };
      }
      if (player.hintsRemaining <= 0) {
        return { accepted: false, reason: 'no_hints_left' };
      }

      var q = getCurrentQuestion(playerId);
      var availableWrong = state.roundOptions[playerId].filter(function (opt) {
        return opt.id !== q.correctId && player.eliminatedOptions.indexOf(opt.id) === -1;
      });

      if (availableWrong.length === 0) {
        return { accepted: false, reason: 'no_wrong_options_left' };
      }

      var pick = availableWrong[Math.floor(rng() * availableWrong.length)];
      player.eliminatedOptions.push(pick.id);
      player.hintsRemaining -= 1;

      return {
        accepted: true,
        playerId: playerId,
        eliminatedOptionId: pick.id,
        hintsRemaining: player.hintsRemaining
      };
    }

    function advanceRound() {
      if (state.phase !== 'revealing') {
        return { advanced: false, reason: 'not_revealing' };
      }

      if (state.roundIndex + 1 >= state.questions.length) {
        state.phase = 'finished';
        return {
          advanced: true,
          finished: true,
          results: getResults()
        };
      }

      prepareRound(state.roundIndex + 1);
      state.phase = 'countdown';
      return {
        advanced: true,
        finished: false,
        roundIndex: state.roundIndex,
        question: getCurrentQuestion(1),
        questionsByPlayer: { 1: getCurrentQuestion(1), 2: getCurrentQuestion(2) }
      };
    }

    function getResults() {
      var p1 = state.players[1];
      var p2 = state.players[2];
      var total = state.questions.length;

      var winner = 0;
      var headline = "IT'S A DRAW! GREAT GAME!";
      if (p1.hp > p2.hp) {
        winner = 1;
        headline = 'PLAYER 1 WINS!';
      } else if (p2.hp > p1.hp) {
        winner = 2;
        headline = 'PLAYER 2 WINS!';
      }

      function summarize(p) {
        return {
          id: p.id,
          name: p.name,
          hp: p.hp,
          correctCount: p.correctCount,
          wrongCount: p.wrongCount,
          timeoutCount: p.timeoutCount,
          totalQuestions: total,
          accuracyPercent: total > 0 ? Math.round((p.correctCount / total) * 100) : 0,
          longestStreak: p.longestStreak,
          combosActivated: p.combosActivated,
          hintsRemaining: p.hintsRemaining,
          hintsUsed: CONFIG.HINTS_PER_PLAYER - p.hintsRemaining
        };
      }

      return {
        winner: winner,
        headline: headline,
        totalQuestions: total,
        players: {
          1: summarize(p1),
          2: summarize(p2)
        }
      };
    }

    function getSnapshot() {
      return {
        phase: state.phase,
        roundIndex: state.roundIndex,
        totalQuestions: state.questions.length,
        question: getCurrentQuestion(1),
        questionsByPlayer: { 1: getCurrentQuestion(1), 2: getCurrentQuestion(2) },
        separateQuestions: state.separateQuestions,
        roundOptions: {
          1: state.roundOptions[1].slice(),
          2: state.roundOptions[2].slice()
        },
        players: {
          1: Object.assign({}, state.players[1], {
            eliminatedOptions: state.players[1].eliminatedOptions.slice(),
            healthTier: getHealthColorTier(state.players[1].hp)
          }),
          2: Object.assign({}, state.players[2], {
            eliminatedOptions: state.players[2].eliminatedOptions.slice(),
            healthTier: getHealthColorTier(state.players[2].hp)
          })
        }
      };
    }

    return {
      startMatch: startMatch,
      beginActiveRound: beginActiveRound,
      submitAnswer: submitAnswer,
      handleTimeout: handleTimeout,
      useHint: useHint,
      advanceRound: advanceRound,
      getResults: getResults,
      getSnapshot: getSnapshot,
      getCurrentQuestion: getCurrentQuestion
    };
  }

  return {
    CONFIG: CONFIG,
    shuffleArray: shuffleArray,
    getHealthColorTier: getHealthColorTier,
    selectMatchQuestions: selectMatchQuestions,
    selectDistinctPlayerQuestions: selectDistinctPlayerQuestions,
    createMatch: createMatch
  };
}));
