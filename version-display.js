(function(){
  var registry = {
    "hub":{"n":"Hub Page","v":"1.0.5","d":"2026-12-20"},
    "phonics-app":{"n":"Phonics App","v":"1.0.0","d":"2026-05-07"},
    "phonics2-app":{"n":"Phonics 2 — Sound Sweep","v":"1.0.0","d":"2026-12-03"},
    "spin-wheel":{"n":"Spin Wheel","v":"1.0.0","d":"2026-05-07"},
    "spin-pen":{"n":"Spin the Pen","v":"1.0.0","d":"2026-05-07"},
    "soundboard":{"n":"Soundboard","v":"1.0.0","d":"2026-05-07"},
    "audio-player":{"n":"Audio Player","v":"1.0.0","d":"2026-06-22"},
    "key-tester":{"n":"Key Tester","v":"1.0.0","d":"2026-05-07"},
    "pair-selector-uni":{"n":"Student Pair Selector (Uni)","v":"1.0.1","d":"2026-12-20"},
    "pair-selector-mid":{"n":"Student Pair Selector (Mid)","v":"1.0.0","d":"2026-05-07"},
    "games-hub":{"n":"Games Hub","v":"1.0.3","d":"2026-12-18"},
    "car-game":{"n":"Arcade Bumpers","v":"1.0.0","d":"2026-05-07"},
    "chooser-game":{"n":"Word Chooser","v":"1.0.0","d":"2026-05-07"},
    "memory-game":{"n":"Memory Game","v":"1.0.0","d":"2026-05-07"},
    "shooter-game":{"n":"Crosshair Assault","v":"1.0.0","d":"2026-05-07"},
    "snakes-game":{"n":"Snakes & Ladders","v":"1.2.0","d":"2026-11-21"},
    "bomberman-game":{"n":"Bomber Battle","v":"1.0.0","d":"2026-05-07"},
    "scrambler-game":{"n":"Sentence Scrambler","v":"1.0.0","d":"2026-05-07"},
    "baamboozle-game":{"n":"ESL Baamboozle","v":"1.0.0","d":"2026-05-07"},
    "quiz-game":{"n":"Grammar Quiz","v":"1.1.0","d":"2026-05-30"},
    "grammar-quiz":{"n":"Grammar Quiz","v":"1.0.0","d":"2026-09-27"},
    "likes-game":{"n":"Likes & Dislikes","v":"1.0.0","d":"2026-10-23"},
    "animal-food-game":{"n":"Animals & Food","v":"1.0.1","d":"2026-11-21"},
    "routines-game":{"n":"Daily Routines","v":"1.0.0","d":"2026-10-24"},
    "town-game":{"n":"Town","v":"1.0.2","d":"2026-12-07"},
    "mystery-game":{"n":"Mystery Animal","v":"1.0.0","d":"2026-11-16"},
    "habitat-quest":{"n":"Habitat Quest","v":"1.0.0","d":"2026-11-20"},
    "wordmap-game":{"n":"Word Map","v":"1.0.0","d":"2026-11-20"},
    "town-quest":{"n":"Town Quest","v":"1.0.1","d":"2026-12-11"},
    "town-map":{"n":"Town Map","v":"1.0.0","d":"2026-12-04"},
    "the-trap":{"n":"The Trap — Story Challenge","v":"1.0.0","d":"2026-11-21"},
    "stories":{"n":"Stories","v":"1.0.0","d":"2026-11-15"},
    "data-phonems":{"n":"Phoneme Data","v":"1.0.0","d":"2026-05-07"},
    "data-level-words":{"n":"Level Words Data","v":"1.0.0","d":"2026-05-07"},
    "data-grammar-ex":{"n":"Grammar Exercises Data","v":"1.0.0","d":"2026-05-07"},
    "data-students":{"n":"Student Roster","v":"1.0.1","d":"2026-05-07"},
    "predictions-game":{"n":"Predictions","v":"1.0.0","d":"2026-12-12"},
    "reading-explorer":{"n":"Reading Explorer","v":"1.0.3","d":"2026-12-20"},
    "do-that-story":{"n":"Do That! Story Games","v":"1.0.4","d":"2026-12-13"},
    "books":{"n":"Books — Super Minds","v":"1.0.5","d":"2026-12-20"},
    "sm2-p47-games":{"n":"Super Minds 2 · Page 47 — Food Games","v":"1.0.0","d":"2026-12-18"},
    "sm5-p35-games":{"n":"Super Minds 5 · Page 35 — Be Going To Adventure Games","v":"1.0.0","d":"2026-12-19"},
    "sm6-p35-games":{"n":"Super Minds 6 · Page 35 — Past Passive Studio","v":"1.0.1","d":"2026-12-20"},
    "sm6-p37-games":{"n":"Super Minds 6 · Page 37 — Quantifier Games","v":"1.0.1","d":"2026-12-20"},
    "comparatives-games":{"n":"Comparatives & Superlatives","v":"1.0.0","d":"2026-12-18"},
    "uni-hub":{"n":"Uni Hub","v":"1.0.0","d":"2026-12-20"},
    "uni-countdown":{"n":"Uni Countdown","v":"1.0.0","d":"2026-12-20"},
    "uni-story-exam":{"n":"Uni Story Exam","v":"1.0.0","d":"2026-12-20"}
  };

  function init() {
    var componentId = document.documentElement.getAttribute('data-component');
    if (!componentId) return;
    var entry = registry[componentId];
    if (!entry) return;

    var style = document.createElement('style');
    style.textContent = '#kv-badge{position:fixed;bottom:6px;right:8px;z-index:2147483647;pointer-events:none;font-family:"SF Mono",Consolas,Monaco,monospace;font-size:9px;line-height:1.3;color:rgba(255,255,255,0.38);background:rgba(0,0,0,0.22);padding:3px 7px;border-radius:4px;letter-spacing:0.02em;backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);transition:opacity 0.4s;opacity:0.5}#kv-badge:hover{opacity:0.95}';
    document.head.appendChild(style);

    var badge = document.createElement('div');
    badge.id = 'kv-badge';
    badge.textContent = entry.n + '  v' + entry.v + ' (' + entry.d + ')';
    document.body.appendChild(badge);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
