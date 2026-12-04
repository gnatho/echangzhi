(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuickTapQuestions = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var IMG_BASE = '../../../static/imgs/words/';

  function imgOpt(id, label, filename) {
    return {
      id: id,
      label: label,
      media: { type: 'img', src: IMG_BASE + filename }
    };
  }

  function svgOpt(id, label, key) {
    return {
      id: id,
      label: label,
      media: { type: 'svg', key: key }
    };
  }

  var BANK = [
    // ===================== 12 EASY QUESTIONS =====================
    {
      id: 'qt-easy-01',
      difficulty: 'easy',
      category: 'animals',
      instruction: 'TAP THE ELEPHANT!',
      explanation: 'Elephant — big grey animal with a long trunk!',
      correctId: 'elephant',
      options: [
        imgOpt('elephant', 'Elephant', 'elephant.jpg'),
        imgOpt('lion', 'Lion', 'lion.jpg'),
        imgOpt('monkey', 'Monkey', 'monkey.jpg'),
        svgOpt('giraffe', 'Giraffe', 'giraffe')
      ]
    },
    {
      id: 'qt-easy-02',
      difficulty: 'easy',
      category: 'food',
      instruction: 'FIND THE APPLE!',
      explanation: 'Apple — a sweet red fruit!',
      correctId: 'apple',
      options: [
        imgOpt('apple', 'Apple', 'apple.jpg'),
        imgOpt('banana', 'Banana', 'banana.jpg'),
        imgOpt('grapes', 'Grapes', 'grapes.jpg'),
        imgOpt('watermelon', 'Watermelon', 'watermelons.jpg')
      ]
    },
    {
      id: 'qt-easy-03',
      difficulty: 'easy',
      category: 'colors',
      instruction: 'TAP THE BLUE CAR!',
      explanation: 'Blue car!',
      correctId: 'car_blue',
      options: [
        svgOpt('car_blue', 'Blue Car', 'car_blue'),
        svgOpt('car_red', 'Red Car', 'car_red'),
        svgOpt('car_yellow', 'Yellow Car', 'car_yellow'),
        svgOpt('car_green', 'Green Car', 'car_green')
      ]
    },
    {
      id: 'qt-easy-04',
      difficulty: 'easy',
      category: 'numbers',
      instruction: 'FIND THE NUMBER SEVEN!',
      explanation: '7 = Seven!',
      correctId: 'num_7',
      options: [
        svgOpt('num_7', 'Seven (7)', 'num_7'),
        svgOpt('num_3', 'Three (3)', 'num_3'),
        svgOpt('num_5', 'Five (5)', 'num_5'),
        svgOpt('num_9', 'Nine (9)', 'num_9')
      ]
    },
    {
      id: 'qt-easy-05',
      difficulty: 'easy',
      category: 'animals',
      instruction: 'TAP THE FROG!',
      explanation: 'Frog — a green animal that jumps!',
      correctId: 'frog',
      options: [
        imgOpt('frog', 'Frog', 'frog.jpg'),
        imgOpt('duck', 'Duck', 'duck.jpg'),
        imgOpt('cat', 'Cat', 'cat.jpg'),
        imgOpt('dog', 'Dog', 'dog.jpg')
      ]
    },
    {
      id: 'qt-easy-06',
      difficulty: 'easy',
      category: 'transport',
      instruction: 'FIND THE TRAIN!',
      explanation: 'Train — rides on railway tracks!',
      correctId: 'train',
      options: [
        imgOpt('train', 'Train', 'train.jpg'),
        imgOpt('bus', 'Bus', 'bus.jpg'),
        imgOpt('plane', 'Plane', 'plane.jpg'),
        imgOpt('bike', 'Bicycle', 'bike.jpg')
      ]
    },
    {
      id: 'qt-easy-07',
      difficulty: 'easy',
      category: 'objects',
      instruction: 'TAP THE BOOK!',
      explanation: 'Book — we open it to read stories!',
      correctId: 'book',
      options: [
        imgOpt('book', 'Book', 'book.jpg'),
        imgOpt('chair', 'Chair', 'chair.jpg'),
        imgOpt('clock', 'Clock', 'clock.jpg'),
        imgOpt('umbrella', 'Umbrella', 'umbrella.jpg')
      ]
    },
    {
      id: 'qt-easy-08',
      difficulty: 'easy',
      category: 'food',
      instruction: 'FIND THE PIZZA!',
      explanation: 'Pizza — round food with cheese and toppings!',
      correctId: 'pizza',
      options: [
        imgOpt('pizza', 'Pizza', 'pizza.jpg'),
        imgOpt('cake', 'Cake', 'cake.jpg'),
        imgOpt('lemons', 'Lemons', 'lemons.jpg'),
        imgOpt('strawberries', 'Strawberries', 'strawberries.jpg')
      ]
    },
    {
      id: 'qt-easy-09',
      difficulty: 'easy',
      category: 'colors',
      instruction: 'TAP THE YELLOW STAR!',
      explanation: 'Yellow star!',
      correctId: 'star_yellow',
      options: [
        svgOpt('star_yellow', 'Yellow Star', 'star_yellow'),
        svgOpt('star_blue', 'Blue Star', 'star_blue'),
        svgOpt('star_red', 'Red Star', 'star_red'),
        svgOpt('star_purple', 'Purple Star', 'star_purple')
      ]
    },
    {
      id: 'qt-easy-10',
      difficulty: 'easy',
      category: 'animals',
      instruction: 'FIND THE ZEBRA!',
      explanation: 'Zebra — black and white stripes!',
      correctId: 'zebra',
      options: [
        imgOpt('zebra', 'Zebra', 'zebra.jpg'),
        imgOpt('tiger', 'Tiger', 'tiger.jpg'),
        imgOpt('lion', 'Lion', 'lion.jpg'),
        imgOpt('monkey', 'Monkey', 'monkey.jpg')
      ]
    },
    {
      id: 'qt-easy-11',
      difficulty: 'easy',
      category: 'shapes',
      instruction: 'TAP THE TRIANGLE!',
      explanation: 'Triangle — a shape with three sides!',
      correctId: 'triangle',
      options: [
        svgOpt('triangle', 'Triangle', 'shape_triangle'),
        svgOpt('circle', 'Circle', 'shape_circle'),
        svgOpt('square', 'Square', 'shape_square'),
        svgOpt('heart', 'Heart', 'shape_heart')
      ]
    },
    {
      id: 'qt-easy-12',
      difficulty: 'easy',
      category: 'weather',
      instruction: 'FIND THE SUN!',
      explanation: 'Sun — shines bright in the sky!',
      correctId: 'sun',
      options: [
        svgOpt('sun', 'Sun', 'weather_sun'),
        svgOpt('rain', 'Rain', 'weather_rain'),
        svgOpt('snow', 'Snow', 'weather_snow'),
        svgOpt('moon', 'Moon', 'weather_moon')
      ]
    },

    // ===================== 12 NORMAL QUESTIONS =====================
    {
      id: 'qt-normal-01',
      difficulty: 'normal',
      category: 'animals',
      instruction: 'FIND THE ANIMAL WITH A LONG NECK!',
      explanation: 'Giraffe — it has a very long neck!',
      correctId: 'giraffe',
      options: [
        svgOpt('giraffe', 'Giraffe', 'giraffe'),
        imgOpt('elephant', 'Elephant', 'elephant.jpg'),
        imgOpt('lion', 'Lion', 'lion.jpg'),
        imgOpt('monkey', 'Monkey', 'monkey.jpg')
      ]
    },
    {
      id: 'qt-normal-02',
      difficulty: 'normal',
      category: 'objects',
      instruction: 'TAP THE OBJECT YOU USE TO WRITE!',
      explanation: 'Pen — you use a pen to write!',
      correctId: 'pen',
      options: [
        svgOpt('pen', 'Pen', 'writing_pen'),
        imgOpt('apple', 'Apple', 'apple.jpg'),
        imgOpt('chair', 'Chair', 'chair.jpg'),
        imgOpt('umbrella', 'Umbrella', 'umbrella.jpg')
      ]
    },
    {
      id: 'qt-normal-03',
      difficulty: 'normal',
      category: 'food',
      instruction: 'FIND THE FRUIT THAT IS YELLOW!',
      explanation: 'Banana — a long yellow fruit!',
      correctId: 'banana',
      options: [
        imgOpt('banana', 'Banana', 'banana.jpg'),
        imgOpt('grapes', 'Grapes', 'grapes.jpg'),
        imgOpt('strawberries', 'Strawberries', 'strawberries.jpg'),
        imgOpt('watermelons', 'Watermelon', 'watermelons.jpg')
      ]
    },
    {
      id: 'qt-normal-04',
      difficulty: 'normal',
      category: 'numbers',
      instruction: 'FIND THE PICTURE WITH THREE BIRDS!',
      explanation: 'Three (3) birds!',
      correctId: 'birds_3',
      options: [
        svgOpt('birds_3', '3 Birds', 'birds_3'),
        svgOpt('birds_1', '1 Bird', 'birds_1'),
        svgOpt('birds_2', '2 Birds', 'birds_2'),
        svgOpt('birds_4', '4 Birds', 'birds_4')
      ]
    },
    {
      id: 'qt-normal-05',
      difficulty: 'normal',
      category: 'transport',
      instruction: 'TAP THE VEHICLE THAT FLIES IN THE SKY!',
      explanation: 'Airplane — it flies high in the sky!',
      correctId: 'plane',
      options: [
        imgOpt('plane', 'Plane', 'plane.jpg'),
        imgOpt('train', 'Train', 'train.jpg'),
        imgOpt('bus', 'Bus', 'bus.jpg'),
        imgOpt('bike', 'Bicycle', 'bike.jpg')
      ]
    },
    {
      id: 'qt-normal-06',
      difficulty: 'normal',
      category: 'objects',
      instruction: 'FIND THE OBJECT THAT TELLS THE TIME!',
      explanation: 'Clock — tells us the hours and minutes!',
      correctId: 'clock',
      options: [
        imgOpt('clock', 'Clock', 'clock.jpg'),
        imgOpt('book', 'Book', 'book.jpg'),
        imgOpt('cake', 'Cake', 'cake.jpg'),
        imgOpt('umbrella', 'Umbrella', 'umbrella.jpg')
      ]
    },
    {
      id: 'qt-normal-07',
      difficulty: 'normal',
      category: 'weather',
      instruction: 'TAP WHAT YOU USE WHEN IT IS RAINING!',
      explanation: 'Umbrella — keeps you dry in the rain!',
      correctId: 'umbrella',
      options: [
        imgOpt('umbrella', 'Umbrella', 'umbrella.jpg'),
        imgOpt('pizza', 'Pizza', 'pizza.jpg'),
        imgOpt('bike', 'Bicycle', 'bike.jpg'),
        imgOpt('chair', 'Chair', 'chair.jpg')
      ]
    },
    {
      id: 'qt-normal-08',
      difficulty: 'normal',
      category: 'animals',
      instruction: 'FIND THE BLACK AND WHITE ANIMAL!',
      explanation: 'Zebra — black and white stripes!',
      correctId: 'zebra',
      options: [
        imgOpt('zebra', 'Zebra', 'zebra.jpg'),
        imgOpt('tiger', 'Tiger', 'tiger.jpg'),
        imgOpt('frog', 'Frog', 'frog.jpg'),
        imgOpt('duck', 'Duck', 'duck.jpg')
      ]
    },
    {
      id: 'qt-normal-09',
      difficulty: 'normal',
      category: 'comparatives',
      instruction: 'TAP THE BIGGEST BALL!',
      explanation: 'The biggest ball!',
      correctId: 'ball_big',
      options: [
        svgOpt('ball_big', 'Biggest Ball', 'ball_big'),
        svgOpt('ball_medium', 'Medium Ball', 'ball_medium'),
        svgOpt('ball_small', 'Small Ball', 'ball_small'),
        svgOpt('ball_tiny', 'Tiny Ball', 'ball_tiny')
      ]
    },
    {
      id: 'qt-normal-10',
      difficulty: 'normal',
      category: 'numbers',
      instruction: 'FIND THE BOWL WITH TWO APPLES!',
      explanation: 'Two (2) apples in the bowl!',
      correctId: 'apples_2',
      options: [
        svgOpt('apples_2', '2 Apples', 'apples_2'),
        svgOpt('apples_1', '1 Apple', 'apples_1'),
        svgOpt('apples_3', '3 Apples', 'apples_3'),
        svgOpt('apples_5', '5 Apples', 'apples_5')
      ]
    },
    {
      id: 'qt-normal-11',
      difficulty: 'normal',
      category: 'objects',
      instruction: 'TAP WHAT YOU WEAR ON YOUR FEET!',
      explanation: 'Shoes — we wear them on our feet!',
      correctId: 'shoes',
      options: [
        svgOpt('shoes', 'Shoes', 'shoes'),
        svgOpt('hat', 'Hat', 'hat'),
        svgOpt('glasses', 'Glasses', 'glasses'),
        svgOpt('backpack', 'Backpack', 'backpack')
      ]
    },
    {
      id: 'qt-normal-12',
      difficulty: 'normal',
      category: 'food',
      instruction: 'FIND THE SWEET CAKE WITH CANDLES!',
      explanation: 'Birthday cake with candles!',
      correctId: 'birthday_cake',
      options: [
        svgOpt('birthday_cake', 'Birthday Cake', 'birthday_cake'),
        imgOpt('pizza', 'Pizza', 'pizza.jpg'),
        svgOpt('sandwich', 'Sandwich', 'sandwich'),
        svgOpt('carrot', 'Carrot', 'carrot')
      ]
    },

    // ===================== 12 CHALLENGE QUESTIONS =====================
    {
      id: 'qt-chal-01',
      difficulty: 'challenge',
      category: 'actions',
      instruction: 'FIND THE PICTURE WHERE THE BOY IS RIDING A BICYCLE!',
      explanation: 'The boy is riding a bicycle!',
      correctId: 'boy_bike',
      options: [
        svgOpt('boy_bike', 'Riding a bicycle', 'scene_boy_bike'),
        svgOpt('boy_reading', 'Reading a book', 'scene_boy_reading'),
        svgOpt('boy_swimming', 'Swimming', 'scene_boy_swimming'),
        svgOpt('boy_sleeping', 'Sleeping', 'scene_boy_sleeping')
      ]
    },
    {
      id: 'qt-chal-02',
      difficulty: 'challenge',
      category: 'prepositions',
      instruction: 'FIND THE GIRL WHO IS STANDING BEHIND THE TREE!',
      explanation: 'Behind — she is standing behind the tree!',
      correctId: 'girl_behind',
      options: [
        svgOpt('girl_behind', 'Behind the tree', 'scene_girl_behind_tree'),
        svgOpt('girl_infront', 'In front of the tree', 'scene_girl_infront_tree'),
        svgOpt('girl_under', 'Under the tree', 'scene_girl_under_tree'),
        svgOpt('girl_beside', 'Next to the tree', 'scene_girl_beside_tree')
      ]
    },
    {
      id: 'qt-chal-03',
      difficulty: 'challenge',
      category: 'actions',
      instruction: 'TAP THE PICTURE WITH TWO CHILDREN PLAYING FOOTBALL!',
      explanation: 'Two children are playing football!',
      correctId: 'two_football',
      options: [
        svgOpt('two_football', 'Two playing football', 'scene_two_football'),
        svgOpt('one_football', 'One playing football', 'scene_one_football'),
        svgOpt('two_painting', 'Two painting', 'scene_two_painting'),
        svgOpt('two_reading', 'Two reading', 'scene_two_reading')
      ]
    },
    {
      id: 'qt-chal-04',
      difficulty: 'challenge',
      category: 'comparatives',
      instruction: 'FIND THE ANIMAL THAT IS SMALLER THAN THE ELEPHANT!',
      explanation: 'Mouse — a mouse is much smaller than an elephant!',
      correctId: 'mouse',
      options: [
        svgOpt('mouse', 'Mouse', 'animal_mouse'),
        svgOpt('whale', 'Whale', 'animal_whale'),
        svgOpt('dinosaur', 'Dinosaur', 'animal_dinosaur'),
        svgOpt('elephant', 'Elephant', 'animal_elephant_svg')
      ]
    },
    {
      id: 'qt-chal-05',
      difficulty: 'challenge',
      category: 'prepositions',
      instruction: 'TAP THE PICTURE WHERE THE CAT IS ON THE BOX!',
      explanation: 'On — the cat is sitting on top of the box!',
      correctId: 'cat_on',
      options: [
        svgOpt('cat_on', 'On the box', 'cat_on_box'),
        svgOpt('cat_in', 'In the box', 'cat_in_box'),
        svgOpt('cat_under', 'Under the box', 'cat_under_box'),
        svgOpt('cat_next', 'Next to the box', 'cat_next_box')
      ]
    },
    {
      id: 'qt-chal-06',
      difficulty: 'challenge',
      category: 'actions',
      instruction: 'FIND THE GIRL WHO IS READING A BOOK!',
      explanation: 'She is reading a book!',
      correctId: 'girl_reading',
      options: [
        svgOpt('girl_reading', 'Reading a book', 'scene_girl_reading'),
        svgOpt('girl_running', 'Running', 'scene_girl_running'),
        svgOpt('girl_eating', 'Eating', 'scene_girl_eating'),
        svgOpt('girl_singing', 'Singing', 'scene_girl_singing')
      ]
    },
    {
      id: 'qt-chal-07',
      difficulty: 'challenge',
      category: 'comparatives',
      instruction: 'TAP THE TREE THAT IS THE TALLEST!',
      explanation: 'Tallest — this tree is taller than all the others!',
      correctId: 'tree_tallest',
      options: [
        svgOpt('tree_tallest', 'Tallest tree', 'tree_tallest'),
        svgOpt('tree_medium', 'Medium tree', 'tree_medium'),
        svgOpt('tree_short', 'Short tree', 'tree_short'),
        svgOpt('tree_sprout', 'Tiny sprout', 'tree_sprout')
      ]
    },
    {
      id: 'qt-chal-08',
      difficulty: 'challenge',
      category: 'prepositions',
      instruction: 'FIND THE BALL THAT IS UNDER THE TABLE!',
      explanation: 'Under — the ball is underneath the table!',
      correctId: 'ball_under',
      options: [
        svgOpt('ball_under', 'Under the table', 'ball_under_table'),
        svgOpt('ball_on', 'On the table', 'ball_on_table'),
        svgOpt('ball_next', 'Next to the table', 'ball_next_table'),
        svgOpt('ball_above', 'Above the table', 'ball_above_table')
      ]
    },
    {
      id: 'qt-chal-09',
      difficulty: 'challenge',
      category: 'grammar',
      instruction: 'TAP THE BOY WHO IS NOT WEARING A HAT!',
      explanation: 'Not wearing a hat — his head has no hat!',
      correctId: 'boy_no_hat',
      options: [
        svgOpt('boy_no_hat', 'No hat', 'boy_no_hat'),
        svgOpt('boy_blue_hat', 'Blue hat', 'boy_blue_hat'),
        svgOpt('boy_red_hat', 'Red hat', 'boy_red_hat'),
        svgOpt('boy_yellow_hat', 'Yellow hat', 'boy_yellow_hat')
      ]
    },
    {
      id: 'qt-chal-10',
      difficulty: 'challenge',
      category: 'grammar',
      instruction: 'FIND THE FACE THAT LOOKS HAPPY!',
      explanation: 'Happy — big bright smile!',
      correctId: 'face_happy',
      options: [
        svgOpt('face_happy', 'Happy', 'face_happy'),
        svgOpt('face_sad', 'Sad', 'face_sad'),
        svgOpt('face_sleepy', 'Sleepy', 'face_sleepy'),
        svgOpt('face_surprised', 'Surprised', 'face_surprised')
      ]
    },
    {
      id: 'qt-chal-11',
      difficulty: 'challenge',
      category: 'grammar',
      instruction: 'TAP THE PICTURE WITH TWO RED BALLOONS!',
      explanation: 'Two (2) red balloons!',
      correctId: 'balloons_2_red',
      options: [
        svgOpt('balloons_2_red', '2 Red Balloons', 'balloons_2_red'),
        svgOpt('balloons_2_blue', '2 Blue Balloons', 'balloons_2_blue'),
        svgOpt('balloons_3_red', '3 Red Balloons', 'balloons_3_red'),
        svgOpt('balloons_1_red', '1 Red Balloon', 'balloons_1_red')
      ]
    },
    {
      id: 'qt-chal-12',
      difficulty: 'challenge',
      category: 'grammar',
      instruction: 'FIND THE DOG THAT IS SLEEPING ON THE RUG!',
      explanation: 'The dog is sleeping on the purple rug!',
      correctId: 'dog_sleeping_rug',
      options: [
        svgOpt('dog_sleeping_rug', 'Dog sleeping on rug', 'dog_sleeping_rug'),
        svgOpt('dog_running_park', 'Dog running', 'dog_running_park'),
        svgOpt('dog_eating_bowl', 'Dog eating', 'dog_eating_bowl'),
        svgOpt('cat_sleeping_rug', 'Cat sleeping on rug', 'cat_sleeping_rug')
      ]
    }
  ];

  return {
    BANK: BANK
  };
}));
