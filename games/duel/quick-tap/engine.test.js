'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const DuelEngine = require('../shared/duel-engine.js');
const Questions = require('./questions.js').BANK;

function matchWith(bank) {
  const selected = bank || DuelEngine.selectMatchQuestions(Questions, () => 0.37);
  const match = DuelEngine.createMatch(selected, { rng: () => 0.37 });
  match.startMatch();
  match.beginActiveRound();
  return match;
}

function correctOption(match) {
  return match.getCurrentQuestion().correctId;
}

function wrongOption(match) {
  return match.getCurrentQuestion().options.find((option) => option.id !== correctOption(match)).id;
}

function closeRoundAndStartNext(match) {
  if (match.getSnapshot().phase === 'active') match.handleTimeout();
  const advanced = match.advanceRound();
  if (!advanced.finished) match.beginActiveRound();
  return advanced;
}

test('a correct answer deals 3 HP and a wrong answer costs 1 HP', () => {
  const correct = matchWith();
  const result = correct.submitAnswer(1, correctOption(correct));
  assert.equal(result.actualDamage, 3);
  assert.equal(correct.getSnapshot().players[2].hp, 97);

  const wrong = matchWith();
  const missed = wrong.submitAnswer(1, wrongOption(wrong));
  assert.equal(missed.selfDamage, 1);
  assert.equal(wrong.getSnapshot().players[1].hp, 99);
});

test('both correct answers resolve independently; a correct plus wrong answer costs 4 HP total', () => {
  const simultaneous = matchWith();
  simultaneous.submitAnswer(1, correctOption(simultaneous));
  const second = simultaneous.submitAnswer(2, correctOption(simultaneous));
  assert.equal(second.accepted, true);
  assert.equal(simultaneous.getSnapshot().players[1].hp, 97);
  assert.equal(simultaneous.getSnapshot().players[2].hp, 97);
  assert.equal(simultaneous.getSnapshot().phase, 'revealing');

  const mixed = matchWith();
  mixed.submitAnswer(1, correctOption(mixed));
  mixed.submitAnswer(2, wrongOption(mixed));
  assert.equal(mixed.getSnapshot().players[2].hp, 96);
});

test('a timeout deals no damage and resets the unanswered player streak', () => {
  const match = matchWith();
  match.submitAnswer(1, correctOption(match));
  const timedOut = match.handleTimeout();
  assert.deepEqual(timedOut.timedOutPlayers, [2]);
  assert.equal(match.getSnapshot().players[1].hp, 100);
  assert.equal(match.getSnapshot().players[2].hp, 97);
  assert.equal(match.getSnapshot().players[2].streak, 0);
});

test('five consecutive correct answers grant two 4 HP powered attacks', () => {
  const match = matchWith();
  for (let i = 0; i < 5; i++) {
    const outcome = match.submitAnswer(1, correctOption(match));
    match.submitAnswer(2, correctOption(match));
    if (i === 4) assert.equal(outcome.comboTriggered, true);
    closeRoundAndStartNext(match);
  }
  let player = match.getSnapshot().players[1];
  assert.equal(player.comboCharges, 2);
  assert.equal(player.combosActivated, 1);

  const first = match.submitAnswer(1, correctOption(match));
  assert.equal(first.usedPowered, true);
  assert.equal(first.actualDamage, 4);
  match.submitAnswer(2, correctOption(match));
  closeRoundAndStartNext(match);
  const second = match.submitAnswer(1, correctOption(match));
  assert.equal(second.usedPowered, true);
  assert.equal(second.actualDamage, 4);
  assert.equal(match.getSnapshot().players[1].comboCharges, 0);
});

test('a wrong answer resets the streak without consuming an earned power charge', () => {
  const match = matchWith();
  for (let i = 0; i < 5; i++) {
    match.submitAnswer(1, correctOption(match));
    closeRoundAndStartNext(match);
  }
  match.submitAnswer(1, wrongOption(match));
  assert.equal(match.getSnapshot().players[1].streak, 0);
  assert.equal(match.getSnapshot().players[1].comboCharges, 2);
});

test('a player cannot answer twice and the opponent still can retaliate', () => {
  const match = matchWith();
  const first = match.submitAnswer(1, correctOption(match));
  const duplicate = match.submitAnswer(1, wrongOption(match));
  assert.equal(first.accepted, true);
  assert.equal(duplicate.accepted, false);
  const opponent = match.submitAnswer(2, correctOption(match));
  assert.equal(opponent.accepted, true);
  assert.equal(match.getSnapshot().players[1].hp, 97);
  assert.equal(match.getSnapshot().players[2].hp, 97);
});

test('Comeback Guard reduces normal and powered incoming damage by 1', () => {
  const match = matchWith();
  for (let i = 0; i < 7; i++) {
    match.submitAnswer(1, correctOption(match));
    closeRoundAndStartNext(match);
  }
  assert.equal(match.getSnapshot().players[2].hp, 77);
  assert.equal(match.getSnapshot().players[2].comebackGuard, true);
  const guarded = match.submitAnswer(1, correctOption(match));
  assert.equal(guarded.guardBlocked, true);
  assert.equal(guarded.rawDamage, 3);
  assert.equal(guarded.actualDamage, 2);
  closeRoundAndStartNext(match);
  for (let i = 0; i < 4; i++) {
    match.submitAnswer(1, correctOption(match));
    closeRoundAndStartNext(match);
  }
  const powered = match.submitAnswer(1, correctOption(match));
  assert.equal(powered.rawDamage, 4);
  assert.equal(powered.actualDamage, 3);
});

test('hints are independent and remove one incorrect option each', () => {
  const match = matchWith();
  const p1 = match.useHint(1);
  const p2 = match.useHint(2);
  assert.equal(p1.accepted, true);
  assert.equal(p2.accepted, true);
  assert.notEqual(p1.eliminatedOptionId, correctOption(match));
  assert.equal(match.getSnapshot().players[1].hintsRemaining, 1);
  assert.equal(match.getSnapshot().players[2].hintsRemaining, 1);
  match.submitAnswer(1, correctOption(match));
  assert.equal(match.useHint(1).accepted, false);
});

test('question selection contains 30 unique questions with a 10/10/10 difficulty split', () => {
  const picked = DuelEngine.selectMatchQuestions(Questions, () => 0.5);
  assert.equal(picked.length, 30);
  assert.equal(new Set(picked.map((question) => question.id)).size, 30);
  for (const difficulty of ['easy', 'normal', 'challenge']) {
    assert.equal(picked.filter((question) => question.difficulty === difficulty).length, 10);
  }
});

test('separate mode gives both players disjoint 30-question sets and scores their own prompts', () => {
  const sets = DuelEngine.selectDistinctPlayerQuestions(Questions, () => 0.5);
  assert.equal(sets[1].length, 30);
  assert.equal(sets[2].length, 30);
  const ids1 = new Set(sets[1].map((question) => question.id));
  assert.equal(sets[2].some((question) => ids1.has(question.id)), false);
  const match = DuelEngine.createMatch(sets, { rng: () => 0.4 });
  match.startMatch();
  match.beginActiveRound();
  const snapshot = match.getSnapshot();
  assert.equal(snapshot.separateQuestions, true);
  assert.notEqual(snapshot.questionsByPlayer[1].id, snapshot.questionsByPlayer[2].id);
  assert.equal(match.submitAnswer(1, snapshot.questionsByPlayer[1].correctId).isCorrect, true);
  assert.equal(match.submitAnswer(2, snapshot.questionsByPlayer[2].correctId).isCorrect, true);
  assert.equal(match.getSnapshot().phase, 'revealing');
});

test('perfect play keeps both players above the HP floor after 20 rounds', () => {
  const match = matchWith();
  for (let i = 0; i < 20; i++) {
    match.submitAnswer(1, correctOption(match));
    match.submitAnswer(2, correctOption(match));
    if (i < 19) {
      match.advanceRound();
      match.beginActiveRound();
    }
  }
  const players = match.getSnapshot().players;
  assert.equal(players[1].hp, 35);
  assert.equal(players[2].hp, 35);
});

test('equal final health produces a friendly draw result', () => {
  const match = matchWith();
  for (let i = 0; i < 30; i++) {
    match.submitAnswer(1, correctOption(match));
    match.submitAnswer(2, correctOption(match));
    const next = match.advanceRound();
    if (!next.finished) match.beginActiveRound();
  }
  const results = match.getResults();
  assert.equal(results.winner, 0);
  assert.equal(results.headline, "IT'S A DRAW! GREAT GAME!");
  assert.equal(results.players[1].accuracyPercent, 100);
  assert.equal(results.players[2].accuracyPercent, 100);
});

test('all 30 rounds finish without early elimination and a new match resets all player state', () => {
  const match = matchWith();
  let last;
  for (let i = 0; i < 30; i++) {
    match.submitAnswer(1, wrongOption(match));
    match.submitAnswer(2, correctOption(match));
    if (i < 29) {
      last = closeRoundAndStartNext(match);
    } else {
      last = match.advanceRound();
    }
    if (i === 28) assert.equal(match.getSnapshot().players[1].hp, 1);
  }
  assert.equal(last.finished, true);
  assert.equal(match.getSnapshot().phase, 'finished');
  assert.equal(match.getResults().players[1].hp, 0);
  assert.equal(match.getResults().players[2].hp, 100);

  match.startMatch();
  assert.equal(match.getSnapshot().players[1].hp, 100);
  assert.equal(match.getSnapshot().players[1].hintsRemaining, 2);
  assert.equal(match.getSnapshot().players[1].comboCharges, 0);
  assert.equal(match.getSnapshot().roundIndex, 0);
});
