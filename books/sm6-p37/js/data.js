/* ==========================================================================
   js/data.js — Fresh Noun Pairs (16 Pairs = 32 Items) + Jungle Chant + Traps
   Zero duplicates from the textbook's 6 pairs (water, cars, food, books,
   butterflies, money). Includes user-requested juice, cola, toys & more!
   ========================================================================== */
(function (global) {
  'use strict';

  const NOUNS = [
    // 8 UNCOUNTABLE NOUNS -> "a lot of / lots of" (big) | "a little" (small)
    {
      key: 'juice',
      label: 'juice',
      type: 'uncountable',
      be: 'is',
      place: 'on the counter',
      bigPhrase: 'a lot of juice',
      bigAlt: 'lots of juice',
      smallPhrase: 'a little juice',
      tip: '"juice" is uncountable (liquid) — use "a little" for a small amount.'
    },
    {
      key: 'cola',
      label: 'cola',
      type: 'uncountable',
      be: 'is',
      place: 'in the glasses',
      bigPhrase: 'lots of cola',
      bigAlt: 'a lot of cola',
      smallPhrase: 'a little cola',
      tip: '"cola" is uncountable (liquid) — use "a little", never "a few".'
    },
    {
      key: 'soup',
      label: 'soup',
      type: 'uncountable',
      be: 'is',
      place: 'in the kitchen',
      bigPhrase: 'a lot of soup',
      bigAlt: 'lots of soup',
      smallPhrase: 'a little soup',
      tip: '"soup" is uncountable — say "a little soup" or "a lot of soup".'
    },
    {
      key: 'paint',
      label: 'paint',
      type: 'uncountable',
      be: 'is',
      place: 'in the art room',
      bigPhrase: 'lots of paint',
      bigAlt: 'a lot of paint',
      smallPhrase: 'a little paint',
      tip: '"paint" is uncountable (liquid) — small amount = "a little paint".'
    },
    {
      key: 'sand',
      label: 'sand',
      type: 'uncountable',
      be: 'is',
      place: 'by the sea',
      bigPhrase: 'lots of sand',
      bigAlt: 'a lot of sand',
      smallPhrase: 'a little sand',
      tip: '"sand" is uncountable (tiny grains) — use "a little sand".'
    },
    {
      key: 'rice',
      label: 'rice',
      type: 'uncountable',
      be: 'is',
      place: 'on the table',
      bigPhrase: 'a lot of rice',
      bigAlt: 'lots of rice',
      smallPhrase: 'a little rice',
      tip: '"rice" is uncountable — say "a little rice" for a small amount.'
    },
    {
      key: 'honey',
      label: 'honey',
      type: 'uncountable',
      be: 'is',
      place: 'in the jar',
      bigPhrase: 'a lot of honey',
      bigAlt: 'lots of honey',
      smallPhrase: 'a little honey',
      tip: '"honey" is uncountable (thick liquid) — use "a little honey".'
    },
    {
      key: 'snow',
      label: 'snow',
      type: 'uncountable',
      be: 'is',
      place: 'outside today',
      bigPhrase: 'lots of snow',
      bigAlt: 'a lot of snow',
      smallPhrase: 'a little snow',
      tip: '"snow" is uncountable — say "a little snow" or "lots of snow".'
    },

    // 8 COUNTABLE PLURAL NOUNS -> "a lot of / lots of" (big) | "a few" (small)
    {
      key: 'toys',
      label: 'toys',
      type: 'countable',
      be: 'are',
      place: 'in the playroom',
      bigPhrase: 'lots of toys',
      bigAlt: 'a lot of toys',
      smallPhrase: 'a few toys',
      tip: '"toys" is countable (1 toy, 2 toys…) — small number = "a few toys".'
    },
    {
      key: 'cookies',
      label: 'cookies',
      type: 'countable',
      be: 'are',
      place: 'on the plate',
      bigPhrase: 'a lot of cookies',
      bigAlt: 'lots of cookies',
      smallPhrase: 'a few cookies',
      tip: '"cookies" is countable — use "a few cookies" for a small number.'
    },
    {
      key: 'pencils',
      label: 'pencils',
      type: 'countable',
      be: 'are',
      place: 'on the desk',
      bigPhrase: 'lots of pencils',
      bigAlt: 'a lot of pencils',
      smallPhrase: 'a few pencils',
      tip: '"pencils" is countable — use "a few pencils", never "a little".'
    },
    {
      key: 'stars',
      label: 'stars',
      type: 'countable',
      be: 'are',
      place: 'in the night sky',
      bigPhrase: 'a lot of stars',
      bigAlt: 'lots of stars',
      smallPhrase: 'a few stars',
      tip: '"stars" is countable — small number = "a few stars".'
    },
    {
      key: 'apples',
      label: 'apples',
      type: 'countable',
      be: 'are',
      place: 'at the orchard',
      bigPhrase: 'lots of apples',
      bigAlt: 'a lot of apples',
      smallPhrase: 'a few apples',
      tip: '"apples" is countable — say "a few apples" or "lots of apples".'
    },
    {
      key: 'balloons',
      label: 'balloons',
      type: 'countable',
      be: 'are',
      place: 'at the party',
      bigPhrase: 'lots of balloons',
      bigAlt: 'a lot of balloons',
      smallPhrase: 'a few balloons',
      tip: '"balloons" is countable — use "a few balloons" for three balloons.'
    },
    {
      key: 'trees',
      label: 'trees',
      type: 'countable',
      be: 'are',
      place: 'in the jungle',
      bigPhrase: 'lots of trees',
      bigAlt: 'a lot of trees',
      smallPhrase: 'a few trees',
      tip: '"trees" is countable — just like in the chant: "lots of trees"!'
    },
    {
      key: 'shells',
      label: 'shells',
      type: 'countable',
      be: 'are',
      place: 'on the beach',
      bigPhrase: 'lots of shells',
      bigAlt: 'a lot of shells',
      smallPhrase: 'a few shells',
      tip: '"shells" is countable — small number = "a few shells".'
    }
  ];

  const JUNGLE_CHANT = [
    { text: 'There were lots of trees in this jungle a few years ago,', speech: 'There were lots of trees in this jungle a few years ago.' },
    { text: 'But in a little time, a lot of them have gone.', speech: 'But in a little time, a lot of them have gone.' },
    { text: 'Now there are just a few left on the hill,', speech: 'Now there are just a few left on the hill.' },
    { text: 'Let’s sort the words right and save them all!', speech: "Let's sort the words right and save them all!" }
  ];

  const QUANTIFIER_OPTIONS = [
    {
      id: 'lot',
      label: 'a lot of / lots of',
      sub: 'BIG amount or number',
      color: '#1ea866'
    },
    {
      id: 'few',
      label: 'a few',
      sub: 'SMALL • countable',
      color: '#2388d9'
    },
    {
      id: 'little',
      label: 'a little',
      sub: 'SMALL • uncountable',
      color: '#e59219'
    }
  ];

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildItem(noun, size) {
    const target = size === 'big' ? 'lot' : (noun.type === 'countable' ? 'few' : 'little');
    const correctPhrase = size === 'big' ? noun.bigPhrase : noun.smallPhrase;
    const starter = noun.type === 'countable' ? 'There are' : 'There is';
    const sentence = `${starter} ${correctPhrase} ${noun.place}.`;
    const wrongSmall = noun.type === 'countable' ? 'a little ' + noun.label : 'a few ' + noun.label;
    return {
      id: `${noun.key}_${size}`,
      noun,
      key: noun.key,
      label: noun.label,
      type: noun.type,
      size, // 'big' | 'small'
      target, // 'lot' | 'few' | 'little'
      correctPhrase,
      sentence,
      wrongSmallPhrase: wrongSmall,
      tip: noun.tip
    };
  }

  function allItems() {
    const out = [];
    NOUNS.forEach((n) => {
      out.push(buildItem(n, 'big'));
      out.push(buildItem(n, 'small'));
    });
    return out;
  }

  /* Builds a balanced deck for Save the Jungle (equal mix of lot / few / little) */
  function balancedJungleDeck(rounds = 18) {
    const lots = shuffle(NOUNS.map((n) => buildItem(n, 'big')));
    const fews = shuffle(NOUNS.filter((n) => n.type === 'countable').map((n) => buildItem(n, 'small')));
    const littles = shuffle(NOUNS.filter((n) => n.type === 'uncountable').map((n) => buildItem(n, 'small')));
    const third = Math.ceil(rounds / 3);
    const pick = [];
    for (let i = 0; i < third; i++) {
      pick.push(lots[i % lots.length]);
      pick.push(fews[i % fews.length]);
      pick.push(littles[i % littles.length]);
    }
    return shuffle(pick).slice(0, rounds);
  }

  global.GameData = {
    NOUNS,
    JUNGLE_CHANT,
    QUANTIFIER_OPTIONS,
    shuffle,
    buildItem,
    allItems,
    balancedJungleDeck
  };
})(window);
