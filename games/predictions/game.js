(() => {
  'use strict';

  // Places and opening counts match the textbook tally chart.
  const PLACES = [
    { text: 'at the theater',        emoji: '🎭', initial: 1 },
    { text: 'at home',               emoji: '🏠', initial: 5 },
    { text: 'at the movies',         emoji: '🎬', initial: 2 },
    { text: 'in a store',            emoji: '🏪', initial: 3 },
    { text: "at a friend's house",   emoji: '👫', initial: 4 },
    { text: 'at a party',            emoji: '🎉', initial: 1 },
    { text: 'in the yard',           emoji: '🌳', initial: 4 },
    { text: 'in the swimming pool',  emoji: '🏊', initial: 2 }
  ];

  const $ = id => document.getElementById(id);
  const tbody = $('tally-body');
  const grandTallyEl = $('grand-tally');
  const grandTotalEl = $('grand-total');

  let counts = PLACES.map(p => p.initial);
  let promptSentences = { most: '', fewest: '', total: '' };

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  // Each place gets 1–5 children (like the textbook chart), re-rolled until
  // there is a single "most" and a single "fewest" place, a sensible class
  // total, and a result different from the one already showing.
  function nextCounts(previous) {
    let candidate = previous;
    for (let attempt = 0; attempt < 2000; attempt++) {
      candidate = PLACES.map(() => randInt(1, 5));
      const total = candidate.reduce((a, b) => a + b, 0);
      const max = Math.max.apply(null, candidate);
      const min = Math.min.apply(null, candidate);
      if (total < 18 || total > 30) continue;
      if (max - min < 2) continue;
      if (candidate.filter(n => n === max).length !== 1) continue;
      if (candidate.filter(n => n === min).length !== 1) continue;
      if (candidate.join(',') === previous.join(',')) continue;
      return candidate;
    }
    return candidate;
  }

  function childSentence(count, placeText) {
    return count === 1
      ? `1 child was ${placeText}.`
      : `${count} children were ${placeText}.`;
  }

  function placesText(indexes) {
    const names = indexes.map(i => PLACES[i].text);
    if (names.length <= 2) return names.join(' and ');
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  function groupSentence(count) {
    const indexes = counts
      .map((n, i) => (n === count ? i : -1))
      .filter(i => i >= 0);
    return count === 1
      ? `1 child was ${placesText(indexes)}.`
      : `${count} children were ${placesText(indexes)}.`;
  }

  function speak(text) {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  function render(animate) {
    tbody.replaceChildren();

    PLACES.forEach((place, i) => {
      const count = counts[i];
      const tr = document.createElement('tr');
      tr.setAttribute('aria-label', childSentence(count, place.text));

      const placeCell = document.createElement('td');
      placeCell.className = 'place-cell';
      const icon = document.createElement('span');
      icon.className = 'place-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = place.emoji;
      const name = document.createElement('span');
      name.textContent = place.text;
      const horn = document.createElement('span');
      horn.className = 'speak-icon';
      horn.setAttribute('aria-hidden', 'true');
      horn.textContent = '🔊';
      placeCell.append(icon, name, horn);

      const tallyCell = document.createElement('td');
      tallyCell.className = 'tally-cell';
      tallyCell.setAttribute('aria-label', `${count} ${count === 1 ? 'tick' : 'ticks'}`);
      for (let k = 0; k < count; k++) {
        const tick = document.createElement('span');
        tick.className = animate ? 'tick pop' : 'tick';
        tick.setAttribute('aria-hidden', 'true');
        if (animate) tick.style.animationDelay = `${i * 70 + k * 60}ms`;
        tick.textContent = '✓';
        tallyCell.appendChild(tick);
      }

      const totalCell = document.createElement('td');
      totalCell.className = animate ? 'total-cell pop' : 'total-cell';
      if (animate) totalCell.style.animationDelay = `${i * 70 + count * 60}ms`;
      totalCell.textContent = count;

      tr.append(placeCell, tallyCell, totalCell);
      tr.addEventListener('click', () => speak(childSentence(count, place.text)));
      tbody.appendChild(tr);
    });

    const total = counts.reduce((a, b) => a + b, 0);
    const max = Math.max.apply(null, counts);
    const min = Math.min.apply(null, counts);

    grandTallyEl.textContent = `✓ × ${total}`;
    grandTallyEl.setAttribute('aria-label', `${total} children in all`);
    grandTotalEl.textContent = total;

    promptSentences = {
      most: groupSentence(max),
      fewest: groupSentence(min),
      total: `${total} children in all.`
    };
    $('most-text').textContent = promptSentences.most;
    $('fewest-text').textContent = promptSentences.fewest;
    $('total-text').textContent = promptSentences.total;
  }

  function randomize() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    counts = nextCounts(counts);
    render(true);
    const btn = $('random-button');
    btn.classList.remove('dice-roll');
    void btn.offsetWidth;
    btn.classList.add('dice-roll');
  }

  $('random-button').addEventListener('click', randomize);
  $('prompt-most').addEventListener('click', () => speak(promptSentences.most));
  $('prompt-fewest').addEventListener('click', () => speak(promptSentences.fewest));
  $('prompt-total').addEventListener('click', () => speak(promptSentences.total));

  const fullscreenButton = $('fullscreen-button');
  function updateFullscreenButton() {
    const active = !!document.fullscreenElement;
    fullscreenButton.setAttribute('aria-pressed', active ? 'true' : 'false');
    fullscreenButton.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
    fullscreenButton.querySelector('span').textContent = active ? 'Exit fullscreen' : 'Fullscreen';
  }
  fullscreenButton.addEventListener('click', () => {
    if (document.fullscreenElement) { document.exitFullscreen?.().catch(() => {}); return; }
    document.documentElement.requestFullscreen?.().catch(() => {});
  });
  document.addEventListener('fullscreenchange', updateFullscreenButton);

  render(true);
})();
