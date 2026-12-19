/* ═══ Super Minds 5 · Page 35 — BE GOING TO Adventure Engine ═══
   Shared by The Mystery Mission, Survive the Island and The Travel Challenge.
   Presentation only: questions and answers live in going-to-data.js,
   artwork paths live in goingToAssets.js. Teacher-operated — students look,
   discuss and answer aloud. No audio, scoring, points or timers. */
(function () {
    'use strict';

    var DATA = window.GOING_TO_DATA;
    var ASSETS = window.GOING_TO_ASSETS;
    if (!DATA || !ASSETS) return;

    var $ = function (id) { return document.getElementById(id); };
    var LETTERS = ['A', 'B', 'C', 'D'];
    var GAME_ICONS = { mystery: '🗺️', island: '🏝️', travel: '✈️' };
    var FINISH_PILLS = {
        mystery: '🏆 Mission Complete',
        island: '🏝️ Island Safe!',
        travel: '✈️ Itinerary Ready!'
    };
    var TEAM = [
        { name: 'Leo', initial: 'L', cls: 'av-leo' },
        { name: 'Sam', initial: 'S', cls: 'av-sam' },
        { name: 'Maya', initial: 'M', cls: 'av-maya' },
        { name: 'Chloe', initial: 'C', cls: 'av-chloe' }
    ];
    var CITY_META = {
        paris: { name: 'Paris', icon: '🗼' },
        london: { name: 'London', icon: '🕰️' },
        tokyo: { name: 'Tokyo', icon: '⛩️' },
        rome: { name: 'Rome', icon: '🏛️' },
        sydney: { name: 'Sydney', icon: '🎭' }
    };
    var TRANSPORT_ICON = { train: '🚆', plane: '✈️', ship: '🚢' };
    var ZONE_ICON = {
        safe: '⛺', caution: '🏖️', water: '💧',
        forest: '🌴', lookout: '🔭', danger: '⚠️'
    };
    var ROUTE_ICON = { open: '○', blocked: '✕', target: '◎', caution: '!', goal: '★' };
    var SCENARIO_LABELS = [
        ['Mission Briefing', '🗺️'],
        ['Unexpected Event', '⚡'],
        ['Travel Note', '✈️'],
        ['Holiday Plan', '☀️'],
        ['Situation', '⚠️'],
        ['Problem', '🧩'],
        ['Clue', '🔎'],
        ['Note', '📝']
    ];

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function widgetHead(icon, text) {
        return el('div', 'widget-head', icon + ' ' + text);
    }

    function getGameId() {
        var match = /[?&]game=([^&#]+)/.exec(window.location.search || '');
        var id = match ? decodeURIComponent(match[1]).toLowerCase() : 'mystery';
        if (!DATA.games[id]) id = DATA.order[0];
        return id;
    }

    var gameId = getGameId();
    var game = DATA.games[gameId];
    var questions = game.questions || [];
    var state = { index: 0, picked: null, revealed: false, finished: false };

    document.body.classList.add('theme-' + (game.accent || game.id));
    document.title = game.title + ' — Be Going To · Super Minds 5, Page 35';

    var els = {
        playScreen: $('play-screen'),
        finishScreen: $('finish-screen'),
        gamePill: $('game-pill'),
        finishPill: $('finish-pill'),
        counter: $('counter'),
        gameStage: $('game-stage'),
        visualCol: document.querySelector('.visual-col'),
        artCard: $('art-card'),
        mainArt: $('main-art'),
        artFallback: $('art-fallback'),
        widgetCard: $('widget-card'),
        quizPanel: $('quiz-panel'),
        metaRow: $('meta-row'),
        questionHeading: $('question-heading'),
        scenarioIcon: $('scenario-icon'),
        scenarioText: $('scenario-text'),
        choices: $('choices'),
        explanation: $('explanation'),
        prevBtn: $('prev-btn'),
        revealBtn: $('reveal-btn'),
        nextBtn: $('next-btn'),
        restartBtn: $('restart-btn'),
        finishStage: $('finish-stage')
    };

    if (els.gamePill) els.gamePill.textContent = (GAME_ICONS[gameId] || '🎭') + ' ' + game.title;

    /* ═══ Helpers ═══ */
    function seededShuffle(tokens, seedText) {
        var arr = tokens.slice();
        var seed = 2166136261;
        for (var i = 0; i < seedText.length; i++) {
            seed ^= seedText.charCodeAt(i);
            seed = Math.imul(seed, 16777619);
        }
        function rnd() {
            seed += 0x6D2B79F5;
            var t = seed;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        for (var j = arr.length - 1; j > 0; j--) {
            var k = Math.floor(rnd() * (j + 1));
            var tmp = arr[j];
            arr[j] = arr[k];
            arr[k] = tmp;
        }
        // Never show the tiles in the same order they were authored in.
        if (arr.join(' ') === tokens.join(' ')) arr.push(arr.shift());
        return arr;
    }

    function cityVisual(city, emojiClass, imgClass) {
        var meta = ASSETS.get('destinations', city);
        if (meta) return ASSETS.createImage('destinations', city, imgClass);
        var info = CITY_META[city] || { icon: '📍' };
        return el('span', emojiClass, info.icon);
    }

    /* ═══ Clue widget builders ═══ */
    function buildTeamBar() {
        var wrap = el('div', 'team-bar');
        wrap.appendChild(widgetHead('🧭', 'The Explorer Team'));
        var row = el('div', 'team-bar-row');
        TEAM.forEach(function (member) {
            var item = el('div', 'team-member');
            item.appendChild(el('span', 'team-avatar ' + member.cls, member.initial));
            item.appendChild(el('span', 'team-name', member.name));
            row.appendChild(item);
        });
        wrap.appendChild(row);
        return wrap;
    }

    function buildRouteMap(widget) {
        var wrap = el('div', 'route-map');
        wrap.appendChild(widgetHead('🧭', 'Jungle Route Map'));
        var list = el('ol', 'route-stops');
        (widget.stops || []).forEach(function (stop) {
            var cls = 'route-stop status-' + stop.status;
            if (stop.id === widget.activeStop) cls += ' is-active';
            if (stop.id === widget.blockedStop) cls += ' is-blocked';
            var li = el('li', cls);
            var dot = el('span', 'stop-dot', ROUTE_ICON[stop.status] || '•');
            dot.setAttribute('aria-hidden', 'true');
            li.appendChild(dot);
            li.appendChild(el('span', 'stop-label', stop.label));
            list.appendChild(li);
        });
        wrap.appendChild(list);
        return wrap;
    }

    function buildClueCard(widget) {
        var wrap = el('div', 'clue-card');
        wrap.appendChild(el('div', 'clue-title', '📋 ' + widget.title));
        var list = el('ul', 'clue-lines');
        (widget.lines || []).forEach(function (line) {
            list.appendChild(el('li', null, line));
        });
        wrap.appendChild(list);
        return wrap;
    }

    function buildBrokenSentence(widget) {
        var wrap = el('div', 'broken-card');
        wrap.appendChild(el('div', 'broken-label', '✏️ Fix the sentence'));
        wrap.appendChild(el('p', 'broken-text', widget.text));
        wrap.appendChild(el('p', 'broken-hint', 'Spot the grammar mistakes — discuss before choosing.'));
        return wrap;
    }

    function buildWordTiles(widget) {
        var wrap = el('div', 'word-tiles');
        wrap.appendChild(widgetHead('🧩', 'Word Tiles'));
        var row = el('div', 'tiles-wrap');
        var tokens = seededShuffle(widget.tokens || [], gameId + '-tiles-' + state.index);
        tokens.forEach(function (token) {
            row.appendChild(el('span', 'word-tile', token));
        });
        wrap.appendChild(row);
        wrap.appendChild(el('div', 'tiles-hint', 'Arrange the tiles to build the sentence.'));
        return wrap;
    }

    function buildItemGrid(widget) {
        var isTravel = widget.category === 'travelItems';
        var wrap = el('div', 'item-grid-wrap');
        wrap.appendChild(widgetHead(isTravel ? '🧳' : '🎒', isTravel ? 'Travel Documents & Gear' : 'Expedition Kit'));
        var grid = el('div', 'item-grid');
        (widget.keys || []).forEach(function (key) {
            var meta = ASSETS.get(widget.category, key);
            var card = el('div', 'item-card');
            var art = el('div', 'item-art');
            if (meta) {
                var img = ASSETS.createImage(widget.category, key);
                img.addEventListener('error', function () {
                    art.replaceChildren(el('span', 'item-missing', '?'));
                });
                art.appendChild(img);
            } else {
                art.appendChild(el('span', 'item-missing', '?'));
            }
            card.appendChild(art);
            card.appendChild(el('span', 'item-label', meta ? meta.label : key));
            grid.appendChild(card);
        });
        wrap.appendChild(grid);
        return wrap;
    }

    function buildIslandMap(widget) {
        var wrap = el('div', 'island-map');
        wrap.appendChild(widgetHead('🏝️', 'Island Map'));
        var grid = el('div', 'island-grid');
        (widget.zones || []).forEach(function (zone) {
            var card = el('div', 'zone-card kind-' + zone.kind);
            var icon = el('span', 'zone-icon', ZONE_ICON[zone.kind] || '📍');
            icon.setAttribute('aria-hidden', 'true');
            card.appendChild(icon);
            card.appendChild(el('span', 'zone-label', zone.label));
            grid.appendChild(card);
        });
        wrap.appendChild(grid);
        return wrap;
    }

    function buildDestinations(widget) {
        var wrap = el('div', 'destinations');
        wrap.appendChild(widgetHead('✈️', 'Destination Options'));
        var grid = el('div', 'city-grid');
        (widget.cities || []).forEach(function (city) {
            var info = CITY_META[city] || { name: city, icon: '📍' };
            /* Never mark the answer card before the teacher taps REVEAL ANSWER. */
            var highlighted = state.revealed && city === widget.highlight;
            var card = el('div', 'city-card' + (highlighted ? ' is-highlight' : ''));
            if (highlighted) card.appendChild(el('span', 'city-flag', 'Answer'));
            card.appendChild(cityVisual(city, 'city-emoji', 'city-img'));
            card.appendChild(el('span', 'city-name', info.name));
            grid.appendChild(card);
        });
        wrap.appendChild(grid);
        return wrap;
    }

    function buildItinerary(widget) {
        var wrap = el('div', 'itinerary');
        (widget.rows || []).forEach(function (row, index) {
            /* The "Look here" pointer appears only after REVEAL ANSWER,
               so students must find and read the row themselves. */
            var active = state.revealed && index === widget.activeRow;
            var line = el('div', 'itin-row' + (active ? ' is-active' : ''));
            line.appendChild(el('span', 'itin-date', row.date));
            var main = el('div', 'itin-main');
            var route = el('div', 'itin-route');
            route.appendChild(el('span', 'itin-route-text', row.route));
            if (active) route.appendChild(el('span', 'itin-look', 'Look here'));
            main.appendChild(route);
            var mode = el('div', 'itin-mode');
            var icon = el('span', null, TRANSPORT_ICON[row.transport] || '🧭');
            icon.setAttribute('aria-hidden', 'true');
            mode.appendChild(icon);
            mode.appendChild(document.createTextNode(' ' + row.modeLabel));
            main.appendChild(mode);
            line.appendChild(main);
            line.appendChild(el('span', 'itin-stay', row.stay));
            wrap.appendChild(line);
        });
        return wrap;
    }

    /* ═══ Widget dispatcher ═══ */
    function renderWidget(widget) {
        els.widgetCard.replaceChildren();
        if (!widget) {
            els.widgetCard.hidden = true;
            els.visualCol.classList.remove('has-widget');
            return;
        }
        var node = null;
        switch (widget.type) {
            case 'teamBar': node = buildTeamBar(); break;
            case 'routeMap': node = buildRouteMap(widget); break;
            case 'clueCard': node = buildClueCard(widget); break;
            case 'brokenSentence': node = buildBrokenSentence(widget); break;
            case 'wordTiles': node = buildWordTiles(widget); break;
            case 'itemGrid': node = buildItemGrid(widget); break;
            case 'islandMap': node = buildIslandMap(widget); break;
            case 'destinations': node = buildDestinations(widget); break;
            case 'itinerary': node = buildItinerary(widget); break;
            default: break;
        }
        if (!node) {
            els.widgetCard.hidden = true;
            els.visualCol.classList.remove('has-widget');
            return;
        }
        els.widgetCard.hidden = false;
        els.visualCol.classList.add('has-widget');
        els.widgetCard.appendChild(node);
    }

    /* ═══ Question rendering ═══ */
    var currentArtSrc = null;
    var failedArtSrc = null;

    function renderArt(question) {
        var meta = ASSETS.get('panels', question.panel);
        if (!meta) {
            currentArtSrc = null;
            els.mainArt.hidden = true;
            els.mainArt.removeAttribute('src');
            els.artFallback.hidden = false;
            return;
        }
        var failed = failedArtSrc === meta.src;
        els.mainArt.hidden = failed;
        els.artFallback.hidden = !failed;
        if (currentArtSrc !== meta.src) {
            currentArtSrc = meta.src;
            els.mainArt.width = meta.width || 452;
            els.mainArt.height = meta.height || 305;
            els.mainArt.alt = meta.alt || '';
            els.mainArt.src = meta.src;
        }
    }

    function renderMeta(question) {
        els.metaRow.replaceChildren();
        if (question.stage) els.metaRow.appendChild(el('span', 'meta-chip stage', question.stage));
        if (question.level) els.metaRow.appendChild(el('span', 'meta-chip level', question.level));
        if (question.grammarTag) els.metaRow.appendChild(el('span', 'meta-chip grammar', question.grammarTag));
    }

    function renderScenario(text) {
        var value = text || '';
        var found = null;
        for (var i = 0; i < SCENARIO_LABELS.length; i++) {
            var label = SCENARIO_LABELS[i][0];
            if (value.indexOf(label + ':') === 0) {
                found = SCENARIO_LABELS[i];
                break;
            }
        }
        els.scenarioText.replaceChildren();
        if (found) {
            els.scenarioIcon.textContent = found[1];
            els.scenarioText.appendChild(el('strong', 'scenario-label', found[0] + ':'));
            els.scenarioText.appendChild(document.createTextNode(' ' + value.slice(found[0].length + 1).replace(/^\s+/, '')));
        } else {
            els.scenarioIcon.textContent = '📌';
            els.scenarioText.textContent = value;
        }
    }

    function renderChoices(question) {
        els.choices.replaceChildren();
        question.choices.forEach(function (text, index) {
            var picked = state.picked === index;
            var isCorrect = state.revealed && index === question.correct;
            var isWrong = state.revealed && picked && index !== question.correct;
            var isDim = state.revealed && !isCorrect && !isWrong;
            var btn = el('button', 'choice');
            btn.type = 'button';
            if (picked && !state.revealed) btn.classList.add('is-picked');
            if (isCorrect) btn.classList.add('is-correct');
            if (isWrong) btn.classList.add('is-wrong');
            if (isDim) btn.classList.add('is-dim');
            btn.setAttribute('aria-pressed', picked && !state.revealed ? 'true' : 'false');
            if (state.revealed) btn.setAttribute('aria-disabled', 'true');
            btn.appendChild(el('span', 'choice-letter', LETTERS[index] || String(index + 1)));
            btn.appendChild(el('span', 'choice-text', text));
            if (isCorrect) btn.appendChild(el('span', 'choice-flag ok', '✓ Correct'));
            if (isWrong) btn.appendChild(el('span', 'choice-flag bad', 'Your pick'));
            btn.addEventListener('click', function () { selectChoice(index); });
            els.choices.appendChild(btn);
        });
    }

    function renderQuestion() {
        var question = questions[state.index];
        if (!question) return;
        els.playScreen.classList.add('active');
        els.finishScreen.classList.remove('active');

        els.counter.textContent = 'Challenge ' + (state.index + 1) + ' / ' + questions.length;
        renderMeta(question);
        els.questionHeading.textContent = question.question;
        renderScenario(question.scenario);
        renderArt(question);
        renderWidget(question.widget);
        renderChoices(question);

        els.explanation.classList.toggle('revealed', state.revealed);
        els.explanation.textContent = state.revealed
            ? '✅ ' + question.explanation
            : '👩‍🏫 Look at the clue, talk together, then tap REVEAL ANSWER.';

        var isLast = state.index === questions.length - 1;
        els.prevBtn.disabled = state.index === 0;
        els.revealBtn.disabled = state.revealed;
        els.nextBtn.classList.toggle('next-ready', state.revealed);
        els.nextBtn.classList.toggle('is-last', isLast);
        els.nextBtn.setAttribute('aria-label', isLast ? 'Next: show the finish screen' : 'Next challenge');
    }

    /* ═══ Navigation & reveal ═══ */
    function selectChoice(index) {
        if (state.revealed) return;
        state.picked = index;
        renderChoices(questions[state.index]);
    }

    function reveal() {
        if (state.revealed) return;
        state.revealed = true;
        renderQuestion();
    }

    function goNext() {
        if (state.index < questions.length - 1) {
            state.index += 1;
            state.picked = null;
            state.revealed = false;
            renderQuestion();
        } else {
            renderFinish();
        }
    }

    function goPrev() {
        if (state.index === 0) return;
        state.index -= 1;
        state.picked = null;
        state.revealed = false;
        renderQuestion();
    }

    function restart() {
        state.index = 0;
        state.picked = null;
        state.revealed = false;
        state.finished = false;
        renderQuestion();
    }

    /* ═══ Finish screens ═══ */
    function buildFinishTeam() {
        var row = el('div', 'finish-team');
        TEAM.forEach(function (member) {
            var chip = el('span', 'finish-team-chip');
            chip.appendChild(el('span', 'mini-av ' + member.cls, member.initial));
            chip.appendChild(document.createTextNode(member.name));
            row.appendChild(chip);
        });
        return row;
    }

    function buildFinishActions() {
        var row = el('div', 'finish-actions');
        var replay = el('button', 'big-action replay', '↺ Play Again');
        replay.type = 'button';
        replay.id = 'finish-replay';
        var menu = el('a', 'big-action menu', '🏠 Back to Menu');
        menu.href = 'index.html';
        row.appendChild(replay);
        row.appendChild(menu);
        return row;
    }

    function buildTreasureBadge() {
        var badge = el('div', 'treasure-badge');
        badge.innerHTML =
            '<svg class="treasure-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
            '<defs>' +
            '<radialGradient id="gtGlow" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>' +
            '<stop offset="55%" stop-color="#fbbf24" stop-opacity="0.45"/>' +
            '<stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<linearGradient id="gtGold" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>' +
            '</linearGradient>' +
            '<linearGradient id="gtWood" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#451a03"/>' +
            '</linearGradient>' +
            '</defs>' +
            '<circle cx="60" cy="60" r="56" fill="url(#gtGlow)"/>' +
            '<g stroke="#fde68a" stroke-width="4" stroke-linecap="round" opacity="0.9">' +
            '<line x1="60" y1="5" x2="60" y2="17"/><line x1="20" y1="19" x2="29" y2="28"/>' +
            '<line x1="100" y1="19" x2="91" y2="28"/><line x1="6" y1="52" x2="18" y2="52"/>' +
            '<line x1="114" y1="52" x2="102" y2="52"/>' +
            '</g>' +
            '<path d="M26 56 Q30 27 60 27 Q90 27 94 56 Z" fill="url(#gtWood)" stroke="#fbbf24" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M35 51 Q39 35 60 35 Q81 35 85 51" fill="none" stroke="#fde68a" stroke-width="4" stroke-linecap="round"/>' +
            '<polygon points="60,40 66,49 60,57 54,49" fill="#fef08a"/>' +
            '<rect x="24" y="56" width="72" height="44" rx="7" fill="url(#gtWood)" stroke="#fbbf24" stroke-width="4"/>' +
            '<rect x="25.5" y="57.5" width="69" height="12" rx="3" fill="url(#gtGold)"/>' +
            '<rect x="54" y="60" width="12" height="19" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="2"/>' +
            '<circle cx="60" cy="71" r="3" fill="#78350f"/>' +
            '<circle cx="40" cy="85" r="5" fill="#38bdf8"/><circle cx="83" cy="86" r="4" fill="#f472b6"/>' +
            '<g fill="#fef9c3"><circle cx="30" cy="24" r="2.5"/><circle cx="96" cy="30" r="2"/><circle cx="86" cy="13" r="2"/></g>' +
            '</svg>' +
            '<span class="treasure-caption">Treasure Found!</span>';
        return badge;
    }

    function buildSafeBadge() {
        var badge = el('div', 'safe-badge');
        badge.appendChild(el('span', 'safe-ic', '⛺'));
        var text = el('span');
        text.appendChild(el('strong', null, 'Camp Secure'));
        text.appendChild(el('small', null, 'Everyone safe & dry'));
        badge.appendChild(text);
        return badge;
    }

    function buildArtFinish(visual, info, finish) {
        var meta = ASSETS.get('panels', finish.panel);
        var art = el('div', 'finish-art-card');
        if (meta) {
            var img = ASSETS.createImage('panels', finish.panel, 'finish-art-img');
            img.alt = meta.alt || '';
            img.addEventListener('error', function () {
                art.replaceChildren(el('div', 'art-fallback', 'Final scene unavailable'));
            });
            art.appendChild(img);
        } else {
            art.appendChild(el('div', 'art-fallback', 'Final scene'));
        }
        if (gameId === 'mystery') art.appendChild(buildTreasureBadge());
        if (gameId === 'island') art.appendChild(buildSafeBadge());
        visual.appendChild(art);
        visual.appendChild(buildFinishTeam());

        info.appendChild(el('p', 'finish-kicker', gameId === 'mystery' ? '🏆 Mission Complete' : '🏝️ Island Safe'));
        info.appendChild(el('h1', 'finish-title', finish.headline || 'Adventure complete!'));
        info.appendChild(el('p', 'finish-sub', finish.subline || ''));
        var list = el('ul', 'summary-list');
        (finish.summaryItems || []).forEach(function (text) {
            var li = el('li');
            li.appendChild(el('span', 'summary-check', '✓'));
            li.appendChild(el('span', null, text));
            list.appendChild(li);
        });
        info.appendChild(list);
        info.appendChild(buildFinishActions());
    }

    function buildTravelFinish(visual, info, finish) {
        var trip = finish.trip || { title: 'Trip Plan', days: '', stops: [], legs: [] };
        var panelMeta = ASSETS.get('panels', finish.panel);
        if (panelMeta) {
            var art = el('div', 'finish-art-card');
            art.appendChild(ASSETS.createImage('panels', finish.panel, 'finish-art-img'));
            visual.appendChild(art);
        }

        var board = el('div', 'trip-board');
        var head = el('div', 'trip-head');
        var headText = el('div', 'trip-head-text');
        headText.appendChild(el('p', 'trip-kicker', '🎫 Boarding Pass & Trip Plan'));
        var title = el('h2', 'trip-title');
        title.appendChild(document.createTextNode(trip.title || 'Our Trip'));
        if (trip.days) title.appendChild(el('span', 'trip-days', trip.days));
        headText.appendChild(title);
        head.appendChild(headText);
        var docs = el('div', 'trip-docs');
        docs.setAttribute('aria-hidden', 'true');
        ['passport', 'boardingPasses', 'luggageTag'].forEach(function (key) {
            var img = ASSETS.createImage('travelItems', key, 'trip-doc');
            if (img) docs.appendChild(img);
        });
        head.appendChild(docs);
        board.appendChild(head);

        var stops = el('ol', 'trip-stops');
        (trip.stops || []).forEach(function (stop) {
            var meta = CITY_META[stop.city] || { name: stop.name, icon: '📍' };
            var li = el('li', 'trip-stop');
            li.appendChild(cityVisual(stop.city, 'trip-stop-emoji', 'trip-stop-img'));
            li.appendChild(el('span', 'trip-stop-name', stop.name || meta.name));
            li.appendChild(el('span', 'trip-stop-note', stop.note || ''));
            stops.appendChild(li);
        });
        board.appendChild(stops);

        var legs = el('div', 'trip-legs');
        (trip.legs || []).forEach(function (leg) {
            var row = el('div', 'trip-leg');
            row.appendChild(el('span', 'leg-date', leg.date));
            row.appendChild(el('span', 'leg-route', leg.route));
            row.appendChild(el('span', 'leg-mode', (TRANSPORT_ICON[leg.transport] || '🧭') + ' ' + leg.modeLabel));
            legs.appendChild(row);
        });
        board.appendChild(legs);
        visual.appendChild(board);

        info.appendChild(el('p', 'finish-kicker', '✈️ Itinerary Ready'));
        info.appendChild(el('h1', 'finish-title', finish.headline || 'Your Trip Itinerary Is Ready!'));
        info.appendChild(el('p', 'finish-sub', finish.subline || ''));
        var prompts = el('ul', 'prompt-list');
        (finish.prompts || []).forEach(function (prompt) {
            var li = el('li');
            var icon = el('span', 'prompt-icon', '💬');
            icon.setAttribute('aria-hidden', 'true');
            li.appendChild(icon);
            li.appendChild(el('span', null, prompt));
            prompts.appendChild(li);
        });
        info.appendChild(prompts);
        info.appendChild(buildFinishActions());
    }

    function renderFinish() {
        state.finished = true;
        els.playScreen.classList.remove('active');
        els.finishScreen.classList.add('active');
        els.finishPill.textContent = FINISH_PILLS[gameId] || 'Adventure Complete';
        els.finishStage.replaceChildren();

        var layout = el('div', 'finish-layout finish-' + gameId);
        var visual = el('section', 'finish-visual');
        var info = el('section', 'finish-info');
        var finish = game.finish || {};
        if (gameId === 'travel') {
            buildTravelFinish(visual, info, finish);
        } else {
            buildArtFinish(visual, info, finish);
        }
        layout.appendChild(visual);
        layout.appendChild(info);
        els.finishStage.appendChild(layout);

        var replay = $('finish-replay');
        if (replay) replay.addEventListener('click', restart);
    }

    /* ═══ Wiring ═══ */
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(function () {});
            }
        } else if (document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
        }
    }

    Array.prototype.forEach.call(document.querySelectorAll('.js-fs'), function (btn) {
        btn.addEventListener('click', toggleFullscreen);
    });

    els.mainArt.addEventListener('error', function () {
        if (!els.mainArt.getAttribute('src')) return;
        failedArtSrc = currentArtSrc;
        els.mainArt.hidden = true;
        els.artFallback.hidden = false;
    });
    els.mainArt.addEventListener('load', function () {
        failedArtSrc = null;
        els.mainArt.hidden = false;
        els.artFallback.hidden = true;
    });

    els.prevBtn.addEventListener('click', goPrev);
    els.revealBtn.addEventListener('click', reveal);
    els.nextBtn.addEventListener('click', goNext);
    els.restartBtn.addEventListener('click', restart);

    if (questions.length) renderQuestion();
})();
