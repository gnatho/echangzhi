/* ==========================================================================
   phonics2.js — Sound Sweep (Vanilla JS Port + Project Integration)
   Supports:
     1. Default Sound Sweep deck (30 tr- / gr- / br- blend cards + glosses)
     2. Phonics Sets from data/phonems.js (PHONEME_DATA)
     3. Levels & Units from data/level_words.js (levelUnits)
   ========================================================================== */

(function () {
  "use strict";

  // -------------------- SOUND SWEEP DATA (from zip) --------------------
  const BLEND_ORDER = ["tr", "gr", "br"];

  const BLENDS = {
    tr: {
      id: "tr",
      label: "tr-",
      color: "#c2452d",
      soft: "#f0dcd4",
      name: "Train words",
    },
    gr: {
      id: "gr",
      label: "gr-",
      color: "#4c6b3c",
      soft: "#dee3d0",
      name: "Green words",
    },
    br: {
      id: "br",
      label: "br-",
      color: "#2c5c7a",
      soft: "#d6e0e7",
      name: "Bridge words",
    },
  };

  const SWEEP_WORDS = {
    tr: [
      { word: "train", gloss: "a long vehicle that runs on rails" },
      { word: "tree", gloss: "a tall plant with leaves and a trunk" },
      { word: "truck", gloss: "a big vehicle that carries things" },
      { word: "trap", gloss: "a catch used for animals" },
      { word: "trip", gloss: "a journey to a place and back" },
      { word: "tray", gloss: "a flat plate for carrying food" },
      { word: "trunk", gloss: "the thick stem of a tree" },
      { word: "trick", gloss: "a clever or funny act" },
      { word: "trim", gloss: "to cut short and neat" },
      { word: "trail", gloss: "a narrow path through nature" },
    ],
    gr: [
      { word: "grass", gloss: "the green cover of the ground" },
      { word: "green", gloss: "the colour of fresh leaves" },
      { word: "grapes", gloss: "small round fruit that grows on a vine" },
      { word: "ground", gloss: "the earth under your feet" },
      { word: "grill", gloss: "a rack for cooking over fire" },
      { word: "group", gloss: "a few people or things together" },
      { word: "grow", gloss: "to get bigger or taller" },
      { word: "grab", gloss: "to take something quickly" },
      { word: "grin", gloss: "a big wide smile" },
      { word: "grade", gloss: "a school mark, like A or B" },
    ],
    br: [
      { word: "bread", gloss: "a baked food made from flour" },
      { word: "bridge", gloss: "a way to cross over water" },
      { word: "brown", gloss: "the colour of wood and earth" },
      { word: "brush", gloss: "a tool with bristles for cleaning" },
      { word: "brick", gloss: "a hard block used for building" },
      { word: "brain", gloss: "the part inside your head that thinks" },
      { word: "brave", gloss: "not afraid of anything" },
      { word: "bring", gloss: "to carry something to here" },
      { word: "broke", gloss: "the past of break — in pieces" },
      { word: "broom", gloss: "a tool for sweeping the floor" },
    ],
  };

  const TEAM_META = [
    { name: "Red Crayons", short: "Red", color: "#c2452d" },
    { name: "Blue Crayons", short: "Blue", color: "#2c5c7a" },
  ];

  // -------------------- AUDIO SYNTHESIZER --------------------
  let audioCtx = null;
  let soundEnabled = true;

  function initAudio() {
    if (!soundEnabled) return;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
  }

  function playTone(freq, type, duration, vol, delay) {
    if (!soundEnabled || !audioCtx) return;
    const startAt = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.linearRampToValueAtTime(vol || 0.12, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.005, startAt + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  }

  function playOutcomeSound(points) {
    initAudio();
    if (!soundEnabled || !audioCtx) return;
    if (points === 3) {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, idx) {
        playTone(f, "sine", 0.22, 0.13, idx * 0.075);
      });
    } else if (points === 2) {
      playTone(523.25, "sine", 0.18, 0.13, 0);
      playTone(659.25, "sine", 0.24, 0.14, 0.08);
    } else if (points === 1) {
      playTone(440, "sine", 0.14, 0.13, 0);
    } else {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.38);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.38);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  }

  function playRoundCompleteSound() {
    initAudio();
    if (!soundEnabled || !audioCtx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, idx) {
      playTone(f, "triangle", 0.28, 0.12, idx * 0.09);
    });
  }

  // -------------------- UTILITIES --------------------
  function shuffle(input) {
    const arr = input.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripBrackets(word) {
    return word.replace(/\[([^\]]+)\]/g, "$1");
  }

  function formatCardWordHtml(card) {
    if (card.source === "sweep") {
      const prefix = escapeHtml(card.word.slice(0, 2));
      const rest = escapeHtml(card.word.slice(2));
      return '<span style="color:' + card.color + ';">' + prefix + "</span>" + rest;
    }
    if (card.source === "phonemes") {
      return escapeHtml(card.rawWord).replace(
        /\[([^\]]+)\]/g,
        '<span style="color:' + card.color + ';">$1</span>'
      );
    }
    return escapeHtml(card.word);
  }

  function buildPointPool(count) {
    if (count === 30) {
      return shuffle([
        ...Array(12).fill(1),
        ...Array(8).fill(2),
        ...Array(6).fill(3),
        ...Array(4).fill(-1),
      ]);
    }
    if (count <= 0) return [];
    const nMiss = count >= 6 ? Math.max(1, Math.round(count * 0.13)) : 0;
    const n3 = Math.max(1, Math.round(count * 0.2));
    const n2 = Math.max(1, Math.round(count * 0.27));
    const used = nMiss + n3 + n2;
    let n1 = count - used;
    if (n1 < 0) {
      n1 = 0;
    }
    const pool = [
      ...Array(n1).fill(1),
      ...Array(n2).fill(2),
      ...Array(n3).fill(3),
      ...Array(nMiss).fill(-1),
    ];
    while (pool.length < count) pool.push(1);
    while (pool.length > count) pool.pop();
    return shuffle(pool);
  }

  function calculateGridLayout(count) {
    if (count <= 4) return { cols: 2, rows: 2 };
    if (count <= 6) return { cols: 3, rows: 2 };
    if (count <= 9) return { cols: 3, rows: 3 };
    if (count <= 12) return { cols: 4, rows: 3 };
    if (count <= 16) return { cols: 4, rows: 4 };
    if (count <= 20) return { cols: 5, rows: 4 };
    if (count <= 24) return { cols: 6, rows: 4 };
    return { cols: 6, rows: Math.ceil(count / 6) };
  }

  function gradeFor(total, maxPositive) {
    const ratio = maxPositive > 0 ? total / maxPositive : 0;
    if (ratio >= 0.86) {
      return { grade: "A+", note: "Superb reading — every sound is solid." };
    }
    if (ratio >= 0.71) {
      return { grade: "A", note: "Strong work. The sounds are clicking." };
    }
    if (ratio >= 0.54) {
      return { grade: "B", note: "Good sweep. Keep the words slow and clear." };
    }
    if (ratio >= 0.34) {
      return { grade: "C", note: "Getting there — read each card aloud twice." };
    }
    return {
      grade: "D",
      note: "Practise the words out loud before the next round.",
    };
  }

  // -------------------- STATE --------------------
  const state = {
    source: "sweep", // 'sweep' | 'phonemes' | 'levels'
    mode: "solo", // 'solo' | 'teams'
    deck: [],
    results: {}, // cardId -> { points, team }
    turn: 0,
    round: 1,
    maxPositive: 46,
    reportTimer: null,
    activeLabel: "Sound Sweep",
    activeSubLabel: "Phonics drill · consonant blends",
  };

  // -------------------- DOM REFS --------------------
  const sourceSelector = document.getElementById("sourceSelector");
  const wordSetSelector = document.getElementById("wordSetSelector");
  const levelSelector = document.getElementById("levelSelector");
  const unitSelector = document.getElementById("unitSelector");

  const btnModeSolo = document.getElementById("btnModeSolo");
  const btnModeTeams = document.getElementById("btnModeTeams");
  const soundToggleBtn = document.getElementById("soundToggleBtn");

  const mastheadEyebrow = document.getElementById("mastheadEyebrow");
  const mastheadBadges = document.getElementById("mastheadBadges");
  const roundLabel = document.getElementById("roundLabel");
  const activeTurnLabel = document.getElementById("activeTurnLabel");
  const activeScoreValue = document.getElementById("activeScoreValue");
  const floatDelta = document.getElementById("floatDelta");
  const teamsGrid = document.getElementById("teamsGrid");
  const teamBox0 = document.getElementById("teamBox0");
  const teamBox1 = document.getElementById("teamBox1");
  const teamScore0 = document.getElementById("teamScore0");
  const teamScore1 = document.getElementById("teamScore1");
  const breakdownBlock = document.getElementById("breakdownBlock");
  const statusNote = document.getElementById("statusNote");
  const openReportBtn = document.getElementById("openReportBtn");

  const boardEyebrow = document.getElementById("boardEyebrow");
  const boardTitle = document.getElementById("boardTitle");
  const sweptCountEl = document.getElementById("sweptCount");
  const totalCountEl = document.getElementById("totalCount");
  const cardsGrid = document.getElementById("cardsGrid");

  const reportModal = document.getElementById("reportModal");
  const reportHeading = document.getElementById("reportHeading");
  const reportGrade = document.getElementById("reportGrade");
  const reportTotal = document.getElementById("reportTotal");
  const reportMax = document.getElementById("reportMax");
  const reportSwept = document.getElementById("reportSwept");
  const reportMisses = document.getElementById("reportMisses");
  const reportNote = document.getElementById("reportNote");
  const reportTeams = document.getElementById("reportTeams");
  const reportBreakdown = document.getElementById("reportBreakdown");
  const reportMissedWrap = document.getElementById("reportMissedWrap");
  const reportMissedList = document.getElementById("reportMissedList");

  // -------------------- DECK BUILDERS --------------------
  function buildDeck() {
    const source = sourceSelector.value;
    state.source = source;

    if (source === "sweep") {
      const pool = buildPointPool(30);
      const cards = [];
      BLEND_ORDER.forEach(function (blend) {
        const info = BLENDS[blend];
        SWEEP_WORDS[blend].forEach(function (entry) {
          cards.push({
            id: blend + "-" + entry.word,
            source: "sweep",
            blend: blend,
            tag: info.label,
            color: info.color,
            soft: info.soft,
            word: entry.word,
            rawWord: entry.word,
            gloss: entry.gloss,
            points: pool.pop() || 1,
          });
        });
      });
      state.activeLabel = "30 word cards";
      state.activeSubLabel = "Phonics drill · consonant blends";
      state.maxPositive = cards.reduce(function (s, c) {
        return s + (c.points > 0 ? c.points : 0);
      }, 0);
      return shuffle(cards);
    }

    if (source === "phonemes") {
      const key = wordSetSelector.value;
      const setName =
        wordSetSelector.options[wordSetSelector.selectedIndex]?.textContent ||
        "Phonics";
      let words = typeof getWordsByKey === "function" ? getWordsByKey(key).slice() : [];
      if (words.length > 30) {
        words = shuffle(words).slice(0, 30);
      }
      const pool = buildPointPool(words.length);
      const palette = [BLENDS.tr, BLENDS.gr, BLENDS.br];
      const cards = words.map(function (raw, idx) {
        const theme = palette[idx % palette.length];
        const clean = stripBrackets(raw);
        return {
          id: "ph-" + idx + "-" + clean,
          source: "phonemes",
          blend: theme.id,
          tag: setName,
          color: theme.color,
          soft: theme.soft,
          word: clean,
          rawWord: raw,
          gloss: "Read the highlighted sound clearly.",
          points: pool.pop() || 1,
        };
      });
      state.activeLabel = setName + " · " + cards.length + " cards";
      state.activeSubLabel = "Phonics set · " + setName;
      state.maxPositive = cards.reduce(function (s, c) {
        return s + (c.points > 0 ? c.points : 0);
      }, 0);
      return shuffle(cards);
    }

    // levels
    const lvl = levelSelector.value;
    const unit = unitSelector.value;
    const wordsRaw =
      (typeof levelUnits !== "undefined" &&
        levelUnits[lvl] &&
        levelUnits[lvl][unit]) ||
      [];
    let words = wordsRaw.slice();
    if (words.length > 30) {
      words = shuffle(words).slice(0, 30);
    }
    const pool = buildPointPool(words.length);
    const palette = [BLENDS.tr, BLENDS.gr, BLENDS.br];
    const cards = words.map(function (w, idx) {
      const theme = palette[idx % palette.length];
      return {
        id: "lvl-" + lvl + "-" + unit + "-" + idx + "-" + w,
        source: "levels",
        blend: theme.id,
        tag: "L" + lvl + " · U" + unit,
        color: theme.color,
        soft: theme.soft,
        word: w,
        rawWord: w,
        gloss: "Say the word out loud with your class.",
        points: pool.pop() || 1,
      };
    });
    state.activeLabel = "Level " + lvl + " · Unit " + unit + " (" + cards.length + " cards)";
    state.activeSubLabel = "Vocabulary · Level " + lvl + " Unit " + unit;
    state.maxPositive = cards.reduce(function (s, c) {
      return s + (c.points > 0 ? c.points : 0);
    }, 0);
    return shuffle(cards);
  }

  // -------------------- RENDERING --------------------
  function renderMasthead() {
    mastheadEyebrow.textContent = state.activeSubLabel;
    if (state.source === "sweep") {
      mastheadBadges.innerHTML = BLEND_ORDER.map(function (b) {
        const info = BLENDS[b];
        return (
          '<span class="label masthead-badge" style="background:' +
          info.soft +
          ";color:" +
          info.color +
          ';">' +
          escapeHtml(info.label + " " + info.name) +
          "</span>"
        );
      }).join("");
    } else {
      mastheadBadges.innerHTML =
        '<span class="label masthead-badge" style="background:' +
        BLENDS.tr.soft +
        ";color:" +
        BLENDS.tr.color +
        ';">' +
        escapeHtml(state.activeLabel) +
        "</span>";
    }
  }

  function renderBoard() {
    const count = state.deck.length;
    const layout = calculateGridLayout(count);
    cardsGrid.style.setProperty("--cols", String(layout.cols));
    cardsGrid.style.setProperty("--rows", String(layout.rows));

    boardEyebrow.textContent =
      state.source === "sweep" ? "The board" : "Word grid";
    boardTitle.textContent = state.activeLabel;
    totalCountEl.textContent = " / " + count;

    cardsGrid.innerHTML = state.deck
      .map(function (card, index) {
        const rot = (((index * 37) % 7) - 3) * 0.7;
        const negative = card.points < 0;
        const stampColor = negative ? "#6e6353" : card.color;
        const stampText = negative ? "−1" : "+" + card.points;
        const stampSub = negative
          ? "miss"
          : card.points === 1
          ? "point"
          : "points";
        const isLong = card.word.length >= 11;

        return (
          '<div class="card-perspective" style="--card-rot:' +
          rot.toFixed(2) +
          'deg;">' +
          '<button type="button" class="card-btn" data-card-id="' +
          escapeHtml(card.id) +
          '" aria-label="Read the word ' +
          escapeHtml(card.word) +
          ', then turn the card over" aria-pressed="false">' +
          '<div class="card-inner">' +
          '<div class="card-face card-front">' +
          '<div class="card-front-top">' +
          '<span class="label card-tag" style="color:' +
          card.color +
          ";background:" +
          card.soft +
          ';">' +
          escapeHtml(card.tag) +
          "</span>" +
          '<span class="pin" aria-hidden="true"></span>' +
          "</div>" +
          '<p class="display card-word' +
          (isLong ? " is-long" : "") +
          '">' +
          formatCardWordHtml(card) +
          "</p>" +
          '<div class="card-front-bottom">' +
          '<div class="hairline"></div>' +
          '<div class="card-front-meta">' +
          '<span class="label text-mute">read aloud</span>' +
          '<span class="label tnum text-mute">№' +
          String(index + 1).padStart(2, "0") +
          "</span>" +
          "</div>" +
          "</div>" +
          "</div>" +
          '<div class="card-face card-back" style="background:' +
          card.soft +
          ";border-color:" +
          card.color +
          '66;">' +
          '<div class="card-back-top">' +
          '<span class="team-dot" style="display:none;" aria-hidden="true"></span>' +
          '<span class="label card-back-word" style="color:' +
          card.color +
          ';">' +
          escapeHtml(card.word) +
          "</span>" +
          "</div>" +
          '<div class="stamp-badge" style="color:' +
          stampColor +
          ';">' +
          '<span class="display tnum stamp-value">' +
          stampText +
          "</span>" +
          '<span class="label stamp-sub">' +
          stampSub +
          "</span>" +
          "</div>" +
          '<p class="display card-gloss">' +
          escapeHtml(card.gloss) +
          "</p>" +
          "</div>" +
          "</div>" +
          "</button>" +
          "</div>"
        );
      })
      .join("");
  }

  function getScores() {
    const scores = [0, 0];
    Object.values(state.results).forEach(function (res) {
      scores[res.team] += res.points;
    });
    return scores;
  }

  function updateGradeBook(lastPoints) {
    const scores = getScores();
    const total = scores[0] + scores[1];
    const sweptCount = Object.keys(state.results).length;
    const totalCards = state.deck.length;
    const left = totalCards - sweptCount;
    const gradeInfo = gradeFor(total, state.maxPositive);

    roundLabel.textContent = "Round " + state.round;
    sweptCountEl.textContent = String(sweptCount);

    if (state.mode === "solo") {
      activeTurnLabel.textContent = "Solo score";
      activeScoreValue.textContent = String(scores[0]);
      activeScoreValue.style.color = "#22201c";
      teamsGrid.style.display = "none";
    } else {
      activeTurnLabel.textContent = TEAM_META[state.turn].name + " to play";
      activeScoreValue.textContent = String(scores[state.turn]);
      activeScoreValue.style.color = TEAM_META[state.turn].color;
      teamsGrid.style.display = "grid";
      teamScore0.textContent = String(scores[0]);
      teamScore1.textContent = String(scores[1]);
      teamBox0.classList.toggle("active", state.turn === 0);
      teamBox1.classList.toggle("active", state.turn === 1);
    }

    if (typeof lastPoints === "number") {
      activeScoreValue.classList.remove("pop");
      void activeScoreValue.offsetWidth;
      activeScoreValue.classList.add("pop");

      floatDelta.textContent = lastPoints < 0 ? "−1" : "+" + lastPoints;
      floatDelta.style.color = lastPoints < 0 ? "#6e6353" : "#4c6b3c";
      floatDelta.classList.remove("is-visible");
      void floatDelta.offsetWidth;
      floatDelta.classList.add("is-visible");
    } else {
      floatDelta.classList.remove("is-visible");
      floatDelta.textContent = "";
    }

    // Breakdown block
    if (state.source === "sweep") {
      breakdownBlock.innerHTML =
        '<p class="label text-mute">Points by blend</p>' +
        BLEND_ORDER.map(function (b) {
          const info = BLENDS[b];
          const cards = state.deck.filter(function (c) {
            return c.blend === b;
          });
          const done = cards.filter(function (c) {
            return Boolean(state.results[c.id]);
          });
          const pts = done.reduce(function (sum, c) {
            return sum + state.results[c.id].points;
          }, 0);
          const pct = cards.length ? (done.length / cards.length) * 100 : 0;
          return (
            "<div>" +
            '<div class="blend-row-head">' +
            '<span class="label blend-pill" style="color:' +
            info.color +
            ";background:" +
            info.soft +
            ';">' +
            escapeHtml(info.label) +
            "</span>" +
            '<span class="display tnum blend-stat"><strong>' +
            (pts > 0 ? "+" + pts : pts) +
            "</strong> · " +
            done.length +
            "/" +
            cards.length +
            "</span>" +
            "</div>" +
            '<div class="blend-bar-track">' +
            '<div class="blend-bar-fill" style="width:' +
            pct.toFixed(1) +
            "%;background:" +
            info.color +
            ';"></div>' +
            "</div>" +
            "</div>"
          );
        }).join("");
    } else {
      const pct = totalCards ? (sweptCount / totalCards) * 100 : 0;
      const misses = Object.values(state.results).filter(function (r) {
        return r.points < 0;
      }).length;
      breakdownBlock.innerHTML =
        '<p class="label text-mute">Round progress</p>' +
        "<div>" +
        '<div class="blend-row-head">' +
        '<span class="label blend-pill" style="color:#22201c;background:#e3d2b4;">Swept</span>' +
        '<span class="display tnum blend-stat"><strong>' +
        sweptCount +
        "</strong> / " +
        totalCards +
        " · " +
        misses +
        " miss" +
        (misses === 1 ? "" : "es") +
        "</span>" +
        "</div>" +
        '<div class="blend-bar-track">' +
        '<div class="blend-bar-fill" style="width:' +
        pct.toFixed(1) +
        '%;background:#c2452d;"></div>' +
        "</div>" +
        "</div>";
    }

    if (left > 0) {
      statusNote.style.display = "block";
      statusNote.innerHTML =
        '<strong class="tnum">' +
        left +
        "</strong> card" +
        (left === 1 ? "" : "s") +
        " face down · Grade: <strong>" +
        escapeHtml(gradeInfo.grade) +
        "</strong>";
      openReportBtn.style.display = "none";
    } else {
      statusNote.style.display = "none";
      openReportBtn.style.display = "block";
    }
  }

  // -------------------- INTERACTION HANDLERS --------------------
  function handleCardClick(btn) {
    const cardId = btn.getAttribute("data-card-id");
    if (!cardId || state.results[cardId]) return;

    const card = state.deck.find(function (c) {
      return c.id === cardId;
    });
    if (!card) return;

    const playedTeam = state.turn;
    state.results[cardId] = { points: card.points, team: playedTeam };

    btn.disabled = true;
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute(
      "aria-label",
      card.word +
        " — " +
        (card.points < 0 ? "minus one point" : card.points + " points")
    );

    const inner = btn.querySelector(".card-inner");
    if (inner) inner.classList.add("is-flipped");

    if (state.mode === "teams") {
      const dot = btn.querySelector(".team-dot");
      if (dot) {
        dot.style.display = "inline-block";
        dot.style.backgroundColor = TEAM_META[playedTeam].color;
      }
      state.turn = 1 - state.turn;
    }

    playOutcomeSound(card.points);
    updateGradeBook(card.points);

    if (Object.keys(state.results).length === state.deck.length) {
      clearTimeout(state.reportTimer);
      state.reportTimer = setTimeout(function () {
        playRoundCompleteSound();
        openReportCard();
      }, 900);
    }
  }

  // -------------------- REPORT CARD --------------------
  function openReportCard() {
    const scores = getScores();
    const total = scores[0] + scores[1];
    const sweptCount = Object.keys(state.results).length;
    const totalCards = state.deck.length;
    const misses = state.deck.filter(function (c) {
      return state.results[c.id] && state.results[c.id].points < 0;
    });
    const gradeInfo = gradeFor(total, state.maxPositive);

    reportHeading.innerHTML =
      "Round " + state.round + " is<br>in the books.";
    reportGrade.textContent = gradeInfo.grade;
    reportTotal.textContent = String(total);
    reportMax.textContent = " / " + state.maxPositive;
    reportSwept.textContent = sweptCount + " / " + totalCards;
    reportMisses.textContent = String(misses.length);
    reportNote.textContent = gradeInfo.note;

    if (state.mode === "teams") {
      reportTeams.style.display = "grid";
      reportTeams.innerHTML = TEAM_META.map(function (t, idx) {
        const isWinner = scores[idx] > scores[1 - idx];
        return (
          '<div class="report-team-card" style="background:' +
          t.color +
          '14;">' +
          '<p class="label" style="color:' +
          t.color +
          ';">' +
          escapeHtml(t.name) +
          (isWinner ? " · wins" : "") +
          "</p>" +
          '<p class="display tnum report-team-score">' +
          scores[idx] +
          "</p>" +
          "</div>"
        );
      }).join("");
    } else {
      reportTeams.style.display = "none";
      reportTeams.innerHTML = "";
    }

    if (state.source === "sweep") {
      const stats = BLEND_ORDER.map(function (b) {
        const cards = state.deck.filter(function (c) {
          return c.blend === b;
        });
        const done = cards.filter(function (c) {
          return Boolean(state.results[c.id]);
        });
        return {
          info: BLENDS[b],
          points: done.reduce(function (sum, c) {
            return sum + state.results[c.id].points;
          }, 0),
        };
      });
      const best = stats.slice().sort(function (a, b) {
        return b.points - a.points;
      })[0];

      reportBreakdown.innerHTML =
        '<p class="label text-mute">Points by blend</p>' +
        stats
          .map(function (s) {
            const pct = Math.max(4, (Math.max(0, s.points) / 20) * 100);
            return (
              '<div class="report-bar-row">' +
              '<span class="label report-bar-label" style="color:' +
              s.info.color +
              ";background:" +
              s.info.soft +
              ';">' +
              escapeHtml(s.info.label) +
              "</span>" +
              '<div class="report-bar-track">' +
              '<div class="report-bar-fill" style="width:' +
              pct.toFixed(1) +
              "%;background:" +
              s.info.color +
              ';"></div>' +
              "</div>" +
              '<span class="display tnum report-bar-val">' +
              (s.points > 0 ? "+" + s.points : s.points) +
              "</span>" +
              "</div>"
            );
          })
          .join("") +
        '<p class="text-mute" style="font-size:0.9rem;margin-top:4px;">Strongest blend this round: <strong style="color:#22201c;">' +
        escapeHtml(best.info.name) +
        "</strong>.</p>";
    } else {
      reportBreakdown.innerHTML = "";
    }

    if (misses.length > 0) {
      reportMissedWrap.style.display = "block";
      reportMissedList.innerHTML = misses
        .map(function (c) {
          return (
            '<span class="display missed-chip">' +
            formatCardWordHtml(c) +
            "</span>"
          );
        })
        .join("");
    } else {
      reportMissedWrap.style.display = "none";
      reportMissedList.innerHTML = "";
    }

    reportModal.classList.add("active");
  }

  function closeReportCard() {
    reportModal.classList.remove("active");
  }

  // -------------------- PUBLIC CONTROLS --------------------
  function updateSourceControls() {
    const src = sourceSelector.value;
    wordSetSelector.style.display = src === "phonemes" ? "inline-block" : "none";
    levelSelector.style.display = src === "levels" ? "inline-block" : "none";
    unitSelector.style.display = src === "levels" ? "inline-block" : "none";
  }

  function newGame(resetRound) {
    clearTimeout(state.reportTimer);
    closeReportCard();
    if (resetRound) {
      state.round = 1;
    } else {
      state.round += 1;
    }
    state.results = {};
    state.turn = 0;
    state.deck = buildDeck();
    renderMasthead();
    renderBoard();
    updateGradeBook();
  }

  function setGameMode(nextMode) {
    if (nextMode !== "solo" && nextMode !== "teams") return;
    const changed = state.mode !== nextMode;
    state.mode = nextMode;
    btnModeSolo.classList.toggle("active", nextMode === "solo");
    btnModeTeams.classList.toggle("active", nextMode === "teams");
    if (changed) {
      newGame(true);
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
    soundToggleBtn.textContent = soundEnabled ? "🔊 Sound" : "🔇 Muted";
    if (soundEnabled) initAudio();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () {});
    } else {
      document.exitFullscreen().catch(function () {});
    }
  }

  // -------------------- INITIALIZATION --------------------
  function init() {
    if (typeof populateWordSetSelector === "function") {
      populateWordSetSelector("wordSetSelector");
    }
    if (typeof populateLevelSelector === "function") {
      populateLevelSelector("levelSelector");
    }
    if (typeof populateUnitSelector === "function") {
      populateUnitSelector("unitSelector", levelSelector.value);
    }

    sourceSelector.addEventListener("change", function () {
      updateSourceControls();
      newGame(true);
    });

    wordSetSelector.addEventListener("change", function () {
      newGame(true);
    });

    levelSelector.addEventListener("change", function () {
      if (typeof populateUnitSelector === "function") {
        populateUnitSelector("unitSelector", levelSelector.value);
      }
      newGame(true);
    });

    unitSelector.addEventListener("change", function () {
      newGame(true);
    });

    // Event delegation on cards grid
    cardsGrid.addEventListener("click", function (e) {
      const btn = e.target.closest(".card-btn");
      if (btn) {
        handleCardClick(btn);
      }
    });

    // Close modal if tapping backdrop
    reportModal.addEventListener("click", function (e) {
      if (e.target === reportModal) {
        closeReportCard();
      }
    });

    updateSourceControls();
    state.deck = buildDeck();
    renderMasthead();
    renderBoard();
    updateGradeBook();
  }

  // Expose handlers for inline HTML buttons
  window.setGameMode = setGameMode;
  window.newGame = newGame;
  window.toggleSound = toggleSound;
  window.toggleFullscreen = toggleFullscreen;
  window.openReportCard = openReportCard;
  window.closeReportCard = closeReportCard;

  init();
})();
