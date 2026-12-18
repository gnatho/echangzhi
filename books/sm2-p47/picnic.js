/* Build Your Picnic Basket — teacher-operated food game.
   Students discuss and answer aloud; the teacher taps YES / NO, then moves on.
   No audio, no scoring, no timers. */
(function () {
    'use strict';

    var $ = function (id) { return document.getElementById(id); };
    var FOODS = window.FOODS || [];
    var createFoodSprite = window.createFoodSprite;

    var els = {
        playScreen: $('play-screen'),
        endScreen: $('end-screen'),
        counter: $('counter'),
        question: $('question'),
        spriteWrap: $('food-sprite-wrap'),
        foodPhrase: $('food-phrase'),
        yesBtn: $('yes-btn'),
        noBtn: $('no-btn'),
        feedback: $('feedback'),
        foodShowcase: $('food-showcase'),
        basketGrid: $('basket-grid'),
        basketEmpty: $('basket-empty'),
        basketCount: $('basket-count'),
        basketHint: $('basket-hint'),
        basketVisual: $('basket-visual'),
        prevBtn: $('prev-btn'),
        nextBtn: $('next-btn'),
        resetBtn: $('reset-btn'),
        endBasketGrid: $('end-basket-grid'),
        endEmpty: $('end-empty'),
        endSummary: $('end-summary'),
        endNoList: $('end-no-list'),
        endNoEmpty: $('end-no-empty'),
        endNotChosenCard: $('end-not-chosen-card'),
        endNotList: $('end-not-list'),
        endRestart: $('end-restart'),
        fsPlay: $('fs-btn-play'),
        fsEnd: $('fs-btn-end')
    };

    var state = {
        index: 0,
        answers: FOODS.map(function () { return null; }),
        end: false
    };
    var lastBasketKey = null;
    var activeFlies = [];
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function currentFood() {
        return FOODS[state.index];
    }

    function answerList(kind) {
        return FOODS.filter(function (food, i) { return state.answers[i] === kind; });
    }

    function renderPhrase(food) {
        els.foodPhrase.replaceChildren();
        var article = document.createElement('span');
        article.className = 'fp-article';
        article.textContent = food.article;
        var name = document.createElement('span');
        name.className = 'fp-name';
        name.textContent = food.name;
        els.foodPhrase.appendChild(article);
        els.foodPhrase.appendChild(name);
    }

    function renderSprite(food) {
        els.spriteWrap.replaceChildren();
        els.spriteWrap.appendChild(createFoodSprite(food));
    }

    function renderBasket(justAddedId) {
        var key = state.answers.map(function (a) { return a === 'yes' ? '1' : '0'; }).join('');
        if (key === lastBasketKey) return;
        lastBasketKey = key;

        var yesFoods = answerList('yes');
        els.basketGrid.replaceChildren();

        yesFoods.forEach(function (food) {
            var item = document.createElement('div');
            item.className = 'basket-item' + (food.id === justAddedId ? ' just-added' : '');
            item.appendChild(createFoodSprite(food));
            els.basketGrid.appendChild(item);
        });

        els.basketEmpty.hidden = yesFoods.length > 0;
        els.basketCount.textContent = yesFoods.length + (yesFoods.length === 1 ? ' food' : ' foods');

        if (yesFoods.length === 0) {
            els.basketHint.textContent = 'Say “Yes, please!” to fill the basket.';
        } else if (yesFoods.length === FOODS.length) {
            els.basketHint.textContent = 'Wow! A picnic for everyone! 🎉';
        } else if (yesFoods.length >= 15) {
            els.basketHint.textContent = 'Our basket is nearly full!';
        } else {
            els.basketHint.textContent = 'Look! Our picnic is growing.';
        }
    }

    function renderPlay(justAddedId) {
        if (!FOODS.length) return;
        var food = currentFood();
        var answer = state.answers[state.index];

        els.playScreen.classList.add('active');
        els.endScreen.classList.remove('active');
        els.foodShowcase.classList.remove('wobble');

        els.counter.textContent = 'Food ' + (state.index + 1) + ' / ' + FOODS.length;
        els.question.textContent = 'Would you like ' + food.article + ' ' + food.name + '?';

        renderSprite(food);
        renderPhrase(food);

        els.yesBtn.classList.toggle('is-chosen', answer === 'yes');
        els.noBtn.classList.toggle('is-chosen', answer === 'no');
        els.yesBtn.setAttribute('aria-pressed', answer === 'yes' ? 'true' : 'false');
        els.noBtn.setAttribute('aria-pressed', answer === 'no' ? 'true' : 'false');

        els.feedback.className = 'feedback';
        if (answer === 'yes') {
            els.feedback.classList.add('yes');
            els.feedback.textContent = 'Yes, please! 😊  Put it in the basket!';
        } else if (answer === 'no') {
            els.feedback.classList.add('no');
            els.feedback.textContent = 'No, thank you! 🙅  Leave it outside the basket.';
        } else {
            els.feedback.textContent = '👩‍🏫 Ask the question. Then tap YES or NO.';
        }

        els.prevBtn.disabled = state.index === 0;
        els.nextBtn.textContent = state.index === FOODS.length - 1 ? 'See our picnic 🧺' : 'Next food ▶';

        renderBasket(justAddedId);
    }

    function flashFeedback() {
        els.feedback.classList.remove('pop');
        void els.feedback.offsetWidth;
        els.feedback.classList.add('pop');
        window.setTimeout(function () {
            els.feedback.classList.remove('pop');
        }, 340);
    }

    function bumpBasket() {
        els.basketVisual.classList.remove('bump');
        void els.basketVisual.offsetWidth;
        els.basketVisual.classList.add('bump');
        window.setTimeout(function () {
            els.basketVisual.classList.remove('bump');
        }, 500);
    }

    function wobbleFood() {
        els.foodShowcase.classList.remove('wobble');
        void els.foodShowcase.offsetWidth;
        els.foodShowcase.classList.add('wobble');
        window.setTimeout(function () {
            els.foodShowcase.classList.remove('wobble');
        }, 500);
    }

    function clearFlies() {
        activeFlies.forEach(function (clone) {
            if (clone.parentNode) clone.parentNode.removeChild(clone);
        });
        activeFlies = [];
    }

    function flyFood(food, from, to) {
        if (reduceMotion || !from) return;

        var clone = createFoodSprite(food, { className: 'fly-food', decorative: true });
        clone.style.left = from.left + 'px';
        clone.style.top = from.top + 'px';
        clone.style.width = from.width + 'px';
        clone.style.height = from.height + 'px';
        document.body.appendChild(clone);
        activeFlies.push(clone);

        var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
        var dy = (to.top + to.height / 2) - (from.top + from.height / 2);

        function cleanup() {
            if (clone.parentNode) clone.parentNode.removeChild(clone);
            var idx = activeFlies.indexOf(clone);
            if (idx !== -1) activeFlies.splice(idx, 1);
        }

        if (typeof clone.animate === 'function') {
            var anim = clone.animate([
                { transform: 'translate(0px, 0px) scale(1) rotate(0deg)', opacity: 1 },
                { transform: 'translate(' + (dx * 0.55) + 'px, ' + (dy * 0.55 - 70) + 'px) scale(0.78) rotate(10deg)', opacity: 1, offset: 0.6 },
                { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.24) rotate(18deg)', opacity: 0.25 }
            ], { duration: 720, easing: 'cubic-bezier(0.2, 0.75, 0.3, 1)' });
            anim.onfinish = cleanup;
            window.setTimeout(cleanup, 950);
        } else {
            window.setTimeout(cleanup, 60);
        }
    }

    function choose(kind) {
        var food = currentFood();
        var previous = state.answers[state.index];
        if (previous === kind) {
            flashFeedback();
            return;
        }

        var sourceEl = els.spriteWrap.querySelector('.food-sprite');
        var sourceRect = sourceEl ? sourceEl.getBoundingClientRect() : null;
        var targetRect = els.basketVisual.getBoundingClientRect();

        state.answers[state.index] = kind;
        renderPlay(kind === 'yes' ? food.id : null);

        if (kind === 'yes') {
            flyFood(food, sourceRect, targetRect);
            bumpBasket();
        } else {
            wobbleFood();
        }
        flashFeedback();
    }

    function goNext() {
        clearFlies();
        if (state.index < FOODS.length - 1) {
            state.index++;
            renderPlay();
        } else {
            state.end = true;
            renderEnd();
        }
    }

    function goPrev() {
        clearFlies();
        if (state.index > 0) {
            state.index--;
            renderPlay();
        }
    }

    function resetPicnic() {
        clearFlies();
        state.index = 0;
        state.end = false;
        state.answers = FOODS.map(function () { return null; });
        lastBasketKey = null;
        renderPlay();
    }

    function makeChip(food) {
        var chip = document.createElement('div');
        chip.className = 'end-chip';
        chip.appendChild(createFoodSprite(food, { decorative: true }));
        var name = document.createElement('span');
        name.className = 'ec-name';
        name.textContent = food.name;
        chip.appendChild(name);
        return chip;
    }

    function renderEnd() {
        clearFlies();
        els.playScreen.classList.remove('active');
        els.endScreen.classList.add('active');

        var yesFoods = answerList('yes');
        var noFoods = answerList('no');
        var notChosen = FOODS.filter(function (food, i) { return state.answers[i] === null; });

        els.endSummary.textContent = yesFoods.length === FOODS.length
            ? 'We chose all 20 foods. What a big picnic!'
            : 'We chose ' + yesFoods.length + (yesFoods.length === 1 ? ' food' : ' foods') + ' for our picnic.';

        els.endBasketGrid.replaceChildren();
        yesFoods.forEach(function (food) {
            var card = document.createElement('div');
            card.className = 'end-food-card';
            card.appendChild(createFoodSprite(food));
            var name = document.createElement('span');
            name.className = 'ef-name';
            name.textContent = food.name;
            card.appendChild(name);
            els.endBasketGrid.appendChild(card);
        });
        els.endEmpty.hidden = yesFoods.length > 0;

        els.endNoList.replaceChildren();
        noFoods.forEach(function (food) {
            els.endNoList.appendChild(makeChip(food));
        });
        els.endNoEmpty.hidden = noFoods.length > 0;

        els.endNotList.replaceChildren();
        notChosen.forEach(function (food) {
            els.endNotList.appendChild(makeChip(food));
        });
        els.endNotChosenCard.hidden = notChosen.length === 0;
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(function () {});
        } else {
            document.exitFullscreen();
        }
    }

    els.yesBtn.addEventListener('click', function () { choose('yes'); });
    els.noBtn.addEventListener('click', function () { choose('no'); });
    els.prevBtn.addEventListener('click', goPrev);
    els.nextBtn.addEventListener('click', goNext);
    els.resetBtn.addEventListener('click', resetPicnic);
    els.endRestart.addEventListener('click', resetPicnic);
    els.fsPlay.addEventListener('click', toggleFullscreen);
    els.fsEnd.addEventListener('click', toggleFullscreen);

    renderPlay();
})();
