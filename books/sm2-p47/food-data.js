/* Super Minds 2 · Page 47 — food data + reusable FoodSprite component.
   The sprite sheet is 5 columns × 4 rows, row-major in FOODS order.
   Replace ../../assets/food/food-spritesheet.png with the final image and
   keep the same 5×4 layout. If the image is missing, emoji fallbacks show. */
(function () {
  'use strict';

  var SPRITE_SRC = '../../assets/food/food-spritesheet.png';

  /* article: the word used in “Would you like …?”
     category: a / an / some-uncountable / some-plural (for teaching notes)
     row, col: 0-based position in the 5×4 sprite sheet */
  var FOODS = [
    { id: 'apple',       name: 'apple',       article: 'an',   category: 'an',              emoji: '🍎', row: 0, col: 0 },
    { id: 'banana',      name: 'banana',      article: 'a',    category: 'a',               emoji: '🍌', row: 0, col: 1 },
    { id: 'tomato',      name: 'tomato',      article: 'a',    category: 'a',               emoji: '🍅', row: 0, col: 2 },
    { id: 'orange',      name: 'orange',      article: 'an',   category: 'an',              emoji: '🍊', row: 0, col: 3 },
    { id: 'egg',         name: 'egg',         article: 'an',   category: 'an',              emoji: '🥚', row: 0, col: 4 },
    { id: 'onion',       name: 'onion',       article: 'an',   category: 'an',              emoji: '🧅', row: 1, col: 0 },
    { id: 'pear',        name: 'pear',        article: 'a',    category: 'a',               emoji: '🍐', row: 1, col: 1 },
    { id: 'carrot',      name: 'carrot',      article: 'a',    category: 'a',               emoji: '🥕', row: 1, col: 2 },
    { id: 'avocado',     name: 'avocado',     article: 'an',   category: 'an',              emoji: '🥑', row: 1, col: 3 },
    { id: 'sandwich',    name: 'sandwich',    article: 'a',    category: 'a',               emoji: '🥪', row: 1, col: 4 },
    { id: 'burger',      name: 'burger',      article: 'a',    category: 'a',               emoji: '🍔', row: 2, col: 0 },
    { id: 'omelette',    name: 'omelette',    article: 'an',   category: 'an',              emoji: '🍳', row: 2, col: 1 },
    { id: 'bread',       name: 'bread',       article: 'some', category: 'some-uncountable', emoji: '🍞', row: 2, col: 2 },
    { id: 'rice',        name: 'rice',        article: 'some', category: 'some-uncountable', emoji: '🍚', row: 2, col: 3 },
    { id: 'cheese',      name: 'cheese',      article: 'some', category: 'some-uncountable', emoji: '🧀', row: 2, col: 4 },
    { id: 'soup',        name: 'soup',        article: 'some', category: 'some-uncountable', emoji: '🍲', row: 3, col: 0 },
    { id: 'grapes',      name: 'grapes',      article: 'some', category: 'some-plural',      emoji: '🍇', row: 3, col: 1 },
    { id: 'strawberries',name: 'strawberries',article: 'some', category: 'some-plural',      emoji: '🍓', row: 3, col: 2 },
    { id: 'cherries',    name: 'cherries',    article: 'some', category: 'some-plural',      emoji: '🍒', row: 3, col: 3 },
    { id: 'peas',        name: 'peas',        article: 'some', category: 'some-plural',      emoji: '🫛', row: 3, col: 4 }
  ];

  /* Game 2 asks all 20 foods in a fixed, deliberately mixed order:
     A, SOME, A, SOME, AN, A, SOME, AN, SOME, A, SOME, AN, A, SOME,
     AN, A, SOME, AN, SOME, A. Never grouped by answer. */
  var ARTICLE_ORDER = [
    'apple', 'bread', 'banana', 'grapes', 'egg',
    'tomato', 'rice', 'orange', 'strawberries', 'pear',
    'cheese', 'onion', 'burger', 'cherries', 'avocado',
    'carrot', 'soup', 'omelette', 'peas', 'sandwich'
  ];

  var byId = {};
  FOODS.forEach(function (food) { byId[food.id] = food; });

  function getFood(id) {
    return byId[id] || null;
  }

  function phrase(food) {
    return food.article + ' ' + food.name;
  }

  /* Reusable sprite: one <img> shows a single cell of the 5×4 sheet.
     The CSS zooms by 4% so the sheet's thin grid lines do not show. */
  function createFoodSprite(food, options) {
    options = options || {};
    var wrap = document.createElement('div');
    wrap.className = 'food-sprite' + (options.className ? ' ' + options.className : '');
    var zoom = options.zoom || 1.04;
    wrap.style.setProperty('--col', String(food.col));
    wrap.style.setProperty('--row', String(food.row));
    wrap.style.setProperty('--sprite-w', (500 * zoom) + '%');
    wrap.style.setProperty('--sprite-h', (400 * zoom) + '%');
    wrap.style.setProperty('--sprite-left', (-food.col * 100 * zoom - (zoom - 1) * 50) + '%');
    wrap.style.setProperty('--sprite-top', (-food.row * 100 * zoom - (zoom - 1) * 50) + '%');

    if (options.decorative) {
      wrap.setAttribute('aria-hidden', 'true');
    } else {
      wrap.setAttribute('role', 'img');
      wrap.setAttribute('aria-label', food.name);
    }

    var img = document.createElement('img');
    img.className = 'food-sprite__img';
    img.src = SPRITE_SRC;
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.addEventListener('error', function () {
      wrap.classList.add('is-missing');
    });
    wrap.appendChild(img);

    var fallback = document.createElement('span');
    fallback.className = 'food-sprite__fallback';
    fallback.setAttribute('aria-hidden', 'true');
    fallback.textContent = food.emoji;
    wrap.appendChild(fallback);

    return wrap;
  }

  window.FOODS = FOODS;
  window.FOOD_ARTICLE_ORDER = ARTICLE_ORDER;
  window.FOOD_SPRITE_SRC = SPRITE_SRC;
  window.getFood = getFood;
  window.foodPhrase = phrase;
  window.createFoodSprite = createFoodSprite;
})();
