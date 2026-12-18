/* A, AN or SOME? — teacher-operated grammar game.
   Students look, discuss and answer aloud; the teacher picks a choice and
   taps REVEAL ANSWER. No audio, no scoring, no timers. */
(function () {
    'use strict';

    var $ = function (id) { return document.getElementById(id); };
    var FOODS = window.FOODS || [];
    var getFood = window.getFood;
    var createFoodSprite = window.createFoodSprite;

    var ORDER = (window.FOOD_ARTICLE_ORDER || []).map(function (id) {
        return getFood ? getFood(id) : null;
    }).filter(Boolean);
    if (ORDER.length !== FOODS.length) ORDER = FOODS.slice();

    var els = {
        playScreen: $('play-screen'),
        finishScreen: $('finish-screen'),
        counter: $('counter'),
        foodCard: $('food-card'),
        foodWord: $('food-word'),
        spriteWrap: $('food-sprite-wrap'),
        friendOffer: $('friend-offer'),
        questionBubble: $('question-bubble'),
        bubbleKicker: $('bubble-kicker'),
        questionText: $('question-text'),
        choices: $('choices'),
        answerSupport: $('answer-support'),
        explanation: $('explanation'),
        prevBtn: $('prev-btn'),
        revealBtn: $('reveal-btn'),
        nextBtn: $('next-btn'),
        restartBtn: $('restart-btn'),
        finishRestart: $('finish-restart'),
        fsPlay: $('fs-btn-play'),
        fsFinish: $('fs-btn-finish')
    };
    var choiceButtons = els.choices.querySelectorAll('.article-choice');

    var state = {
        index: 0,
        picked: null,
        revealed: false,
        finished: false
    };
    var finishSpritesBuilt = false;

    function currentFood() {
        return ORDER[state.index];
    }

    function explanationFor(food) {
        if (food.article === 'a') return 'Use A before ' + food.name + '.';
        if (food.article === 'an') return 'Use AN before ' + food.name + '.';
        return 'Use SOME with ' + food.name + '.';
    }

    function renderQuestionText(food) {
        els.questionText.replaceChildren();
        els.questionText.appendChild(document.createTextNode('Would you like '));

        var blank = document.createElement('span');
        blank.className = 'blank' + (state.revealed ? ' filled' : '');
        blank.textContent = state.revealed ? food.article : '_____';
        els.questionText.appendChild(blank);

        els.questionText.appendChild(document.createTextNode(' ' + food.name + '?'));
    }

    function renderChoices(food) {
        Array.prototype.forEach.call(choiceButtons, function (btn) {
            var article = btn.getAttribute('data-article');
            var picked = state.picked === article;
            var correct = state.revealed && article === food.article;
            var dim = state.revealed && article !== food.article;

            btn.classList.toggle('is-picked', picked && !state.revealed);
            btn.classList.toggle('is-correct', correct);
            btn.classList.toggle('is-dim', dim);
            btn.setAttribute('aria-pressed', picked ? 'true' : 'false');
            btn.setAttribute('aria-disabled', state.revealed ? 'true' : 'false');
        });
    }

    function renderQuestion() {
        if (!ORDER.length) return;
        var food = currentFood();

        els.playScreen.classList.add('active');
        els.finishScreen.classList.remove('active');

        els.counter.textContent = 'Question ' + (state.index + 1) + ' / ' + ORDER.length;
        els.foodWord.textContent = food.name;

        els.spriteWrap.replaceChildren();
        els.spriteWrap.appendChild(createFoodSprite(food));

        els.friendOffer.hidden = !state.revealed;
        els.foodCard.classList.toggle('revealed', state.revealed);

        els.questionBubble.classList.toggle('revealed', state.revealed);
        els.bubbleKicker.textContent = state.revealed
            ? '✅ Full question:'
            : '👩‍🏫 Finish the question:';
        renderQuestionText(food);
        renderChoices(food);

        els.answerSupport.hidden = !state.revealed;

        els.explanation.className = 'explanation' + (state.revealed ? ' revealed' : '');
        els.explanation.textContent = state.revealed
            ? '✅ ' + explanationFor(food)
            : '👩‍🏫 Talk together… then tap REVEAL ANSWER.';

        els.prevBtn.disabled = state.index === 0;
        els.revealBtn.disabled = state.revealed;
        els.revealBtn.textContent = state.revealed ? '✓ Answer shown' : '👁️ REVEAL ANSWER';
        els.nextBtn.textContent = state.index === ORDER.length - 1 ? 'Finish 🎉' : 'Next question ▶';
        els.nextBtn.classList.toggle('next-ready', state.revealed);
    }

    function selectChoice(article) {
        if (state.revealed) return;
        if (state.picked === article) return;
        state.picked = article;
        renderChoices(currentFood());
        els.explanation.textContent = '👩‍🏫 You picked ' + article.toUpperCase() + '. Now tap REVEAL ANSWER.';
    }

    function reveal() {
        if (state.revealed) return;
        state.revealed = true;
        renderQuestion();
    }

    function goNext() {
        if (state.index < ORDER.length - 1) {
            state.index++;
            state.picked = null;
            state.revealed = false;
            renderQuestion();
        } else {
            state.finished = true;
            renderFinish();
        }
    }

    function goPrev() {
        if (state.index > 0) {
            state.index--;
            state.picked = null;
            state.revealed = false;
            renderQuestion();
        }
    }

    function restart() {
        state.index = 0;
        state.picked = null;
        state.revealed = false;
        state.finished = false;
        renderQuestion();
    }

    function addFinishSprite(containerId, foodId) {
        var container = $(containerId);
        var food = getFood ? getFood(foodId) : null;
        if (!container || !food) return;
        container.replaceChildren();
        container.appendChild(createFoodSprite(food, { decorative: true }));
    }

    function buildFinishSprites() {
        if (finishSpritesBuilt) return;
        finishSpritesBuilt = true;
        addFinishSprite('rc-sprite-a', 'banana');
        addFinishSprite('rc-sprite-an', 'apple');
        addFinishSprite('rc-sprite-some-1', 'grapes');
        addFinishSprite('rc-sprite-some-2', 'bread');
    }

    function renderFinish() {
        buildFinishSprites();
        els.playScreen.classList.remove('active');
        els.finishScreen.classList.add('active');
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(function () {});
        } else {
            document.exitFullscreen();
        }
    }

    Array.prototype.forEach.call(choiceButtons, function (btn) {
        btn.addEventListener('click', function () {
            if (state.revealed) return;
            selectChoice(btn.getAttribute('data-article'));
        });
    });

    els.revealBtn.addEventListener('click', reveal);
    els.nextBtn.addEventListener('click', goNext);
    els.prevBtn.addEventListener('click', goPrev);
    els.restartBtn.addEventListener('click', restart);
    els.finishRestart.addEventListener('click', restart);
    els.fsPlay.addEventListener('click', toggleFullscreen);
    els.fsFinish.addEventListener('click', toggleFullscreen);

    renderQuestion();
})();
