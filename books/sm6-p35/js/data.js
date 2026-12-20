// Editable Game Data for Past Passive Studio (Super Minds 6 Unit 3+)
window.GAME_DATA = {
  useRasterImagesDefault: false, // Set to true if you put treehouse.jpg, school.jpg, etc. in assets/images/
  presetNames: ['Aiden', 'Albert', 'Amber', 'Amy', 'Angela', 'Anna', 'Clarence', 'Donnie', 'Draco', 'Emily', 'Emma', 'Ethan', 'Harry', 'Jason', 'Joy', 'Leo', 'Mia', 'Noah', 'Qiqi', 'Ridge', 'Stephen', 'Summer', 'Tiger', 'Vivian', 'Zoe'],
  mysteries: [
  {
    "id": "m1",
    "title": "The Missing Gold Medal",
    "emoji": "🏅",
    "difficulty": "Starter",
    "setup": "The school's gold diving medal disappeared from the sports room!",
    "suspects": [
      {
        "id": "mia",
        "name": "Mia",
        "bg": "#FFE4EC",
        "hair": "#3B2820",
        "shirt": "#D94B64",
        "skin": "#FAD6BF",
        "traits": {
          "height": "Tall",
          "hand": "Right hand",
          "shoes": "Blue shoes",
          "pet": "Dog"
        },
        "icons": {
          "height": "📏",
          "hand": "✋",
          "shoes": "👟",
          "pet": "🐶"
        }
      },
      {
        "id": "ben",
        "name": "Ben",
        "bg": "#E1F2FF",
        "hair": "#5A3820",
        "shirt": "#2D7BC4",
        "skin": "#F2C7A8",
        "traits": {
          "height": "Tall",
          "hand": "Left hand",
          "shoes": "Red shoes",
          "pet": "Cat"
        },
        "icons": {
          "height": "📏",
          "hand": "🤚",
          "shoes": "👟",
          "pet": "🐱"
        }
      },
      {
        "id": "lucy",
        "name": "Lucy",
        "bg": "#FFF3D1",
        "hair": "#B87A32",
        "shirt": "#E09A19",
        "skin": "#FCE0CE",
        "traits": {
          "height": "Short",
          "hand": "Left hand",
          "shoes": "Red shoes",
          "pet": "Dog"
        },
        "icons": {
          "height": "📐",
          "hand": "🤚",
          "shoes": "👟",
          "pet": "🐶"
        }
      },
      {
        "id": "leo",
        "name": "Leo",
        "bg": "#E3F6EA",
        "hair": "#252930",
        "shirt": "#2D8A4E",
        "skin": "#E7B798",
        "traits": {
          "height": "Tall",
          "hand": "Left hand",
          "shoes": "Blue shoes",
          "pet": "Cat"
        },
        "icons": {
          "height": "📏",
          "hand": "🤚",
          "shoes": "👟",
          "pet": "🐱"
        }
      }
    ],
    "culpritId": "ben",
    "clues": [
      {
        "html": "The medal <span class='pv'>was kept</span> on the top shelf. Only a <b>tall</b> student could reach it.",
        "check": {
          "height": "Tall"
        }
      },
      {
        "html": "The lock <span class='pv'>was turned</span> with the <b>left hand</b>, leaving marks on the left side.",
        "check": {
          "hand": "Left hand"
        }
      },
      {
        "html": "<b>Red shoe prints</b> <span class='pv'>were found</span> on the bench. Blue shoes <span class='pv'>weren't worn</span>.",
        "check": {
          "shoes": "Red shoes"
        }
      },
      {
        "html": "White <b>cat hair</b> <span class='pv'>was left</span> on the blue ribbon!",
        "check": {
          "pet": "Cat"
        }
      }
    ],
    "hint": "Combine height (tall), hand (left), and shoe color (red).",
    "proof": "Lucy is short (out). Mia uses her right hand (out). Leo wears blue shoes (out). Only Ben is tall, left-handed, wears red shoes, and has a cat!",
    "builder": {
      "prompt": "Build the final Past Passive sentence!",
      "answer": [
        "The",
        "gold medal",
        "was",
        "taken",
        "by",
        "Ben!"
      ],
      "distractors": [
        "were",
        "took",
        "take",
        "from"
      ]
    }
  },
  {
    "id": "m2",
    "title": "The Pink Painted Robot",
    "emoji": "🤖",
    "difficulty": "Starter",
    "setup": "The science club's silver robot turned bright pink overnight!",
    "suspects": [
      {
        "id": "hana",
        "name": "Hana",
        "bg": "#FDE7F0",
        "hair": "#23252C",
        "shirt": "#D94B8A",
        "skin": "#FAE0CE",
        "traits": {
          "club": "Art club",
          "hair": "Long hair",
          "drink": "Tea",
          "bag": "Yellow bag"
        },
        "icons": {
          "club": "🎨",
          "hair": "💇‍♀️",
          "drink": "🍵",
          "bag": "🎒"
        }
      },
      {
        "id": "sam",
        "name": "Sam",
        "bg": "#E1F2FF",
        "hair": "#6E4424",
        "shirt": "#3B82C4",
        "skin": "#F0C4A5",
        "traits": {
          "club": "Art club",
          "hair": "Short hair",
          "drink": "Juice",
          "bag": "Green bag"
        },
        "icons": {
          "club": "🎨",
          "hair": "💇",
          "drink": "🧃",
          "bag": "🎒"
        }
      },
      {
        "id": "chloe",
        "name": "Chloe",
        "bg": "#F1E8FF",
        "hair": "#B87A32",
        "shirt": "#7C4DCC",
        "skin": "#FCE1D0",
        "traits": {
          "club": "Music club",
          "hair": "Long hair",
          "drink": "Tea",
          "bag": "Yellow bag"
        },
        "icons": {
          "club": "🎵",
          "hair": "💇‍♀️",
          "drink": "🍵",
          "bag": "🎒"
        }
      },
      {
        "id": "toby",
        "name": "Toby",
        "bg": "#E6F5E9",
        "hair": "#3B2820",
        "shirt": "#2D8A4E",
        "skin": "#DEB08E",
        "traits": {
          "club": "Sports club",
          "hair": "Short hair",
          "drink": "Tea",
          "bag": "Green bag"
        },
        "icons": {
          "club": "⚽",
          "hair": "💇",
          "drink": "🍵",
          "bag": "🎒"
        }
      }
    ],
    "culpritId": "hana",
    "clues": [
      {
        "html": "The robot wasn't broken—it <span class='pv'>was painted</span> with special <b>Art club</b> brushes.",
        "check": {
          "club": "Art club"
        }
      },
      {
        "html": "The paint jar <span class='pv'>was hidden</span> behind a box, and one <b>long hair</b> <span class='pv'>was stuck</span> in the lid.",
        "check": {
          "hair": "Long hair"
        }
      },
      {
        "html": "A warm cup of <b>tea</b> <span class='pv'>was left</span> on the desk. Juice <span class='pv'>wasn't drunk</span>.",
        "check": {
          "drink": "Tea"
        }
      },
      {
        "html": "A button from a <b>yellow bag</b> <span class='pv'>was dropped</span> near the robot's foot.",
        "check": {
          "bag": "Yellow bag"
        }
      }
    ],
    "hint": "Only two students are in the Art club. Check their hair length and drink!",
    "proof": "Chloe (Music) and Toby (Sports) aren't in the Art club. Sam has short hair and drinks juice. Only Hana matches all 4 clues!",
    "builder": {
      "prompt": "Finish the case report!",
      "answer": [
        "The",
        "robot",
        "was",
        "painted",
        "by",
        "Hana!"
      ],
      "distractors": [
        "were",
        "paint",
        "paints",
        "with"
      ]
    }
  },
  {
    "id": "m3",
    "title": "Who Ate the Secret Cake?",
    "emoji": "🎂",
    "difficulty": "Medium",
    "setup": "The teacher's surprise birthday cake vanished before the party!",
    "suspects": [
      {
        "id": "alex",
        "name": "Alex",
        "bg": "#E1F2FF",
        "hair": "#4A3122",
        "shirt": "#257CC4",
        "skin": "#F2C8AA",
        "traits": {
          "arrive": "Early",
          "jacket": "Blue jacket",
          "cake": "Chocolate",
          "hand": "Right hand"
        },
        "icons": {
          "arrive": "⏰",
          "jacket": "🧥",
          "cake": "🍫",
          "hand": "✋"
        }
      },
      {
        "id": "zara",
        "name": "Zara",
        "bg": "#FFE4EC",
        "hair": "#252930",
        "shirt": "#C93B52",
        "skin": "#DFAC8A",
        "traits": {
          "arrive": "Late",
          "jacket": "Red jacket",
          "cake": "Vanilla",
          "hand": "Left hand"
        },
        "icons": {
          "arrive": "🕘",
          "jacket": "🧥",
          "cake": "🍦",
          "hand": "🤚"
        }
      },
      {
        "id": "owen",
        "name": "Owen",
        "bg": "#E5F6EA",
        "hair": "#9A6732",
        "shirt": "#2E8A57",
        "skin": "#FAD9C4",
        "traits": {
          "arrive": "Late",
          "jacket": "Blue jacket",
          "cake": "Chocolate",
          "hand": "Left hand"
        },
        "icons": {
          "arrive": "🕘",
          "jacket": "🧥",
          "cake": "🍫",
          "hand": "🤚"
        }
      },
      {
        "id": "nina",
        "name": "Nina",
        "bg": "#FFF3D1",
        "hair": "#3B261C",
        "shirt": "#D94B4B",
        "skin": "#FCE0CE",
        "traits": {
          "arrive": "Late",
          "jacket": "Red jacket",
          "cake": "Chocolate",
          "hand": "Right hand"
        },
        "icons": {
          "arrive": "🕘",
          "jacket": "🧥",
          "cake": "🍫",
          "hand": "✋"
        }
      }
    ],
    "culpritId": "nina",
    "clues": [
      {
        "html": "The door <span class='pv'>was unlocked</span> at 9:30. <b>Early</b> students <span class='pv'>were sent</span> to the gym at 9:15!",
        "check": {
          "arrive": "Late"
        }
      },
      {
        "html": "The fork <span class='pv'>was held</span> in the <b>right hand</b>—cream was only on the right side.",
        "check": {
          "hand": "Right hand"
        }
      },
      {
        "html": "A piece of <b>red jacket</b> thread <span class='pv'>was caught</span> on the fridge handle.",
        "check": {
          "jacket": "Red jacket"
        }
      },
      {
        "html": "The vanilla cupcakes <span class='pv'>weren't touched</span>. Only <b>chocolate</b> <span class='pv'>was eaten</span>!",
        "check": {
          "cake": "Chocolate"
        }
      }
    ],
    "hint": "Clue 1 rules out anyone who arrived early! Then check red jacket + right hand.",
    "proof": "Alex arrived early (at the gym!). Owen wears blue and is left-handed. Zara is left-handed and prefers vanilla. Only Nina is left!",
    "builder": {
      "prompt": "Build the Past Passive accusation!",
      "answer": [
        "The",
        "cake",
        "was",
        "eaten",
        "by",
        "Nina!"
      ],
      "distractors": [
        "were",
        "ate",
        "eated",
        "eat"
      ]
    }
  },
  {
    "id": "m4",
    "title": "The Broken Greenhouse Window",
    "emoji": "🪴",
    "difficulty": "Medium",
    "setup": "A ball smashed straight through the school garden greenhouse!",
    "suspects": [
      {
        "id": "eva",
        "name": "Eva",
        "bg": "#FDE7F0",
        "hair": "#704224",
        "shirt": "#D95F84",
        "skin": "#FAD9C4",
        "traits": {
          "sport": "Soccer",
          "free": "After school",
          "glasses": "No glasses",
          "hat": "Wears cap"
        },
        "icons": {
          "sport": "⚽",
          "free": "🌆",
          "glasses": "👀",
          "hat": "🧢"
        }
      },
      {
        "id": "max",
        "name": "Max",
        "bg": "#E1F2FF",
        "hair": "#252930",
        "shirt": "#2D7BC4",
        "skin": "#F0C3A4",
        "traits": {
          "sport": "Tennis",
          "free": "Lunch",
          "glasses": "Glasses",
          "hat": "No hat"
        },
        "icons": {
          "sport": "🎾",
          "free": "🍱",
          "glasses": "👓",
          "hat": "🙂"
        }
      },
      {
        "id": "liam",
        "name": "Liam",
        "bg": "#E5F6EA",
        "hair": "#B07536",
        "shirt": "#2D8A4E",
        "skin": "#FCE0CE",
        "traits": {
          "sport": "Soccer",
          "free": "Lunch",
          "glasses": "Glasses",
          "hat": "No hat"
        },
        "icons": {
          "sport": "⚽",
          "free": "🍱",
          "glasses": "👓",
          "hat": "🙂"
        }
      },
      {
        "id": "kate",
        "name": "Kate",
        "bg": "#F1E8FF",
        "hair": "#3B2820",
        "shirt": "#7C4DCC",
        "skin": "#E6B494",
        "traits": {
          "sport": "Swim",
          "free": "Lunch",
          "glasses": "No glasses",
          "hat": "Wears cap"
        },
        "icons": {
          "sport": "🏊",
          "free": "🍱",
          "glasses": "👀",
          "hat": "🧢"
        }
      }
    ],
    "culpritId": "liam",
    "clues": [
      {
        "html": "The window <span class='pv'>was broken</span> during <b>lunchtime</b>. It <span class='pv'>wasn't damaged</span> after school.",
        "check": {
          "free": "Lunch"
        }
      },
      {
        "html": "A muddy <b>soccer ball</b> <span class='pv'>was found</span> inside the flowers. No tennis balls were there.",
        "check": {
          "sport": "Soccer"
        }
      },
      {
        "html": "A pair of <b>glasses</b> <span class='pv'>was dropped</span> right outside the broken window.",
        "check": {
          "glasses": "Glasses"
        }
      },
      {
        "html": "No cap <span class='pv'>was left</span> anywhere—the student <span class='pv'>wasn't wearing</span> a <b>hat</b>.",
        "check": {
          "hat": "No hat"
        }
      }
    ],
    "hint": "Look carefully at the TIME (lunch) and the SPORT (soccer)!",
    "proof": "Eva was free after school (out). Kate swims (out). Max plays tennis (out). Liam is the only soccer player free at lunch with glasses!",
    "builder": {
      "prompt": "Complete the detective's sentence!",
      "answer": [
        "The",
        "window",
        "was",
        "broken",
        "by",
        "Liam!"
      ],
      "distractors": [
        "were",
        "broke",
        "broked",
        "break"
      ]
    }
  },
  {
    "id": "m5",
    "title": "The Secret Library Note",
    "emoji": "📝",
    "difficulty": "Medium",
    "setup": "A funny riddle note was taped inside a locked library book!",
    "suspects": [
      {
        "id": "ruby",
        "name": "Ruby",
        "bg": "#FFE4EC",
        "hair": "#8C3C2A",
        "shirt": "#D94B64",
        "skin": "#FCE0CE",
        "traits": {
          "pen": "Green pen",
          "pet": "Cat",
          "watch": "No watch",
          "scarf": "Red scarf"
        },
        "icons": {
          "pen": "🖊️",
          "pet": "🐱",
          "watch": "🚫",
          "scarf": "🧣"
        }
      },
      {
        "id": "jack",
        "name": "Jack",
        "bg": "#E1F2FF",
        "hair": "#252930",
        "shirt": "#257CC4",
        "skin": "#F0C3A4",
        "traits": {
          "pen": "Black pen",
          "pet": "Dog",
          "watch": "Watch",
          "scarf": "Blue scarf"
        },
        "icons": {
          "pen": "✒️",
          "pet": "🐶",
          "watch": "⌚",
          "scarf": "🧣"
        }
      },
      {
        "id": "mei",
        "name": "Mei",
        "bg": "#F1E8FF",
        "hair": "#1E222A",
        "shirt": "#7C4DCC",
        "skin": "#FAE0CE",
        "traits": {
          "pen": "Green pen",
          "pet": "Bird",
          "watch": "Watch",
          "scarf": "Blue scarf"
        },
        "icons": {
          "pen": "🖊️",
          "pet": "🐦",
          "watch": "⌚",
          "scarf": "🧣"
        }
      },
      {
        "id": "dan",
        "name": "Dan",
        "bg": "#FFF3D1",
        "hair": "#5A3820",
        "shirt": "#D48814",
        "skin": "#DFAC8A",
        "traits": {
          "pen": "Green pen",
          "pet": "Fish",
          "watch": "Watch",
          "scarf": "Red scarf"
        },
        "icons": {
          "pen": "🖊️",
          "pet": "🐟",
          "watch": "⌚",
          "scarf": "🧣"
        }
      }
    ],
    "culpritId": "dan",
    "clues": [
      {
        "html": "The note <span class='pv'>was written</span> in <b>green ink</b>. Black ink <span class='pv'>wasn't used</span>.",
        "check": {
          "pen": "Green pen"
        }
      },
      {
        "html": "A broken metal pin from a <b>watch</b> <span class='pv'>was found</span> under the table.",
        "check": {
          "watch": "Watch"
        }
      },
      {
        "html": "A soft thread from a <b>red scarf</b> <span class='pv'>was caught</span> on the bookshelf.",
        "check": {
          "scarf": "Red scarf"
        }
      },
      {
        "html": "A tiny <b>fish sticker</b> <span class='pv'>was stuck</span> to the envelope. No cat or bird stickers <span class='pv'>were found</span>.",
        "check": {
          "pet": "Fish"
        }
      }
    ],
    "hint": "Three suspects use green pens, so watch + scarf narrows it down to one!",
    "proof": "Jack uses a black pen. Ruby has no watch. Mei wears a blue scarf and has a bird. Dan matches green pen, watch, red scarf, and fish!",
    "builder": {
      "prompt": "Build the Past Passive sentence!",
      "answer": [
        "The",
        "note",
        "was",
        "written",
        "by",
        "Dan!"
      ],
      "distractors": [
        "were",
        "wrote",
        "writed",
        "write"
      ]
    }
  },
  {
    "id": "m6",
    "title": "The Switched Music Sheets",
    "emoji": "🎹",
    "difficulty": "Tricky",
    "setup": "Before the school concert, the song sheets were mixed up!",
    "suspects": [
      {
        "id": "lily",
        "name": "Lily",
        "bg": "#FFE4EC",
        "hair": "#3B2820",
        "shirt": "#D94B8A",
        "skin": "#FCE0CE",
        "traits": {
          "inst": "Piano",
          "locker": "Upstairs",
          "snack": "Apple",
          "shoes": "White shoes"
        },
        "icons": {
          "inst": "🎹",
          "locker": "⬆️",
          "snack": "🍎",
          "shoes": "👟"
        }
      },
      {
        "id": "ryan",
        "name": "Ryan",
        "bg": "#E1F2FF",
        "hair": "#252930",
        "shirt": "#257CC4",
        "skin": "#EBBF9E",
        "traits": {
          "inst": "Piano",
          "locker": "Downstairs",
          "snack": "Cookie",
          "shoes": "Black shoes"
        },
        "icons": {
          "inst": "🎹",
          "locker": "⬇️",
          "snack": "🍪",
          "shoes": "👞"
        }
      },
      {
        "id": "nora",
        "name": "Nora",
        "bg": "#E5F6EA",
        "hair": "#8C5831",
        "shirt": "#2D8A4E",
        "skin": "#FAD9C4",
        "traits": {
          "inst": "Violin",
          "locker": "Upstairs",
          "snack": "Apple",
          "shoes": "Black shoes"
        },
        "icons": {
          "inst": "🎻",
          "locker": "⬆️",
          "snack": "🍎",
          "shoes": "👞"
        }
      },
      {
        "id": "finn",
        "name": "Finn",
        "bg": "#FFF3D1",
        "hair": "#B87A32",
        "shirt": "#E09A19",
        "skin": "#FCE0CE",
        "traits": {
          "inst": "Flute",
          "locker": "Upstairs",
          "snack": "Cookie",
          "shoes": "White shoes"
        },
        "icons": {
          "inst": "🪈",
          "locker": "⬆️",
          "snack": "🍪",
          "shoes": "👟"
        }
      }
    ],
    "culpritId": "lily",
    "clues": [
      {
        "html": "The sheets <span class='pv'>were kept</span> in the <b>upstairs</b> room. The downstairs hall <span class='pv'>wasn't opened</span>.",
        "check": {
          "locker": "Upstairs"
        }
      },
      {
        "html": "The <b>piano</b> bench <span class='pv'>was pushed</span> aside, and piano pages <span class='pv'>were dropped</span>.",
        "check": {
          "inst": "Piano"
        }
      },
      {
        "html": "Half an <b>apple</b> <span class='pv'>was left</span> on the music stand. No cookies <span class='pv'>were eaten</span>.",
        "check": {
          "snack": "Apple"
        }
      },
      {
        "html": "Dusty <b>white shoe</b> marks <span class='pv'>were seen</span> leading out the door!",
        "check": {
          "shoes": "White shoes"
        }
      }
    ],
    "hint": "Check upstairs locker + instrument first!",
    "proof": "Ryan is downstairs (out). Nora plays violin and Finn plays flute (out). Only Lily is upstairs, plays piano, eats apples, and wears white shoes!",
    "builder": {
      "prompt": "Finish the passive accusation!",
      "answer": [
        "The",
        "sheets",
        "were",
        "mixed up",
        "by",
        "Lily!"
      ],
      "distractors": [
        "was",
        "mixing",
        "mix",
        "at"
      ]
    }
  },
  {
    "id": "m7",
    "title": "The Flooded Art Room",
    "emoji": "💧",
    "difficulty": "Tricky",
    "setup": "Someone forgot the sink tap—the art room floor was like a lake!",
    "suspects": [
      {
        "id": "sora",
        "name": "Sora",
        "bg": "#E1F2FF",
        "hair": "#1E222A",
        "shirt": "#257CC4",
        "skin": "#FAE0CE",
        "traits": {
          "duty": "Plants",
          "boots": "Green boots",
          "tie": "Blue tie",
          "seat": "Front row"
        },
        "icons": {
          "duty": "🌿",
          "boots": "🥾",
          "tie": "🎀",
          "seat": "1️⃣"
        }
      },
      {
        "id": "luke",
        "name": "Luke",
        "bg": "#E5F6EA",
        "hair": "#6E4424",
        "shirt": "#2D8A4E",
        "skin": "#F0C4A5",
        "traits": {
          "duty": "Windows",
          "boots": "Yellow boots",
          "tie": "No tie",
          "seat": "Back row"
        },
        "icons": {
          "duty": "🪟",
          "boots": "🥾",
          "tie": "🚫",
          "seat": "🔙"
        }
      },
      {
        "id": "tara",
        "name": "Tara",
        "bg": "#FFE4EC",
        "hair": "#3B261C",
        "shirt": "#D94B8A",
        "skin": "#DFAC8A",
        "traits": {
          "duty": "Plants",
          "boots": "Yellow boots",
          "tie": "Pink tie",
          "seat": "Back row"
        },
        "icons": {
          "duty": "🌿",
          "boots": "🥾",
          "tie": "🎀",
          "seat": "🔙"
        }
      },
      {
        "id": "ken",
        "name": "Ken",
        "bg": "#FFF3D1",
        "hair": "#252930",
        "shirt": "#D48814",
        "skin": "#EBBF9E",
        "traits": {
          "duty": "Board",
          "boots": "Green boots",
          "tie": "No tie",
          "seat": "Front row"
        },
        "icons": {
          "duty": "📋",
          "boots": "🥾",
          "tie": "🚫",
          "seat": "1️⃣"
        }
      }
    ],
    "culpritId": "tara",
    "clues": [
      {
        "html": "The water room key <span class='pv'>was given</span> only to students on <b>plant duty</b>.",
        "check": {
          "duty": "Plants"
        }
      },
      {
        "html": "Wet footprints <span class='pv'>were made</span> by <b>yellow boots</b>. Green boots <span class='pv'>weren't wet</span>.",
        "check": {
          "boots": "Yellow boots"
        }
      },
      {
        "html": "A <b>pink hair tie</b> <span class='pv'>was dropped</span> right next to the sink.",
        "check": {
          "tie": "Pink tie"
        }
      },
      {
        "html": "Blue paint <span class='pv'>was splashed</span> on a jacket from the <b>back row</b>.",
        "check": {
          "seat": "Back row"
        }
      }
    ],
    "hint": "Only Sora and Tara have plant duty—who wears yellow boots?",
    "proof": "Luke and Ken don't have plant duty. Sora wears green boots and sits in front. Tara matches every clue!",
    "builder": {
      "prompt": "Make the final Past Passive sentence!",
      "answer": [
        "The",
        "room",
        "was",
        "flooded",
        "by",
        "Tara!"
      ],
      "distractors": [
        "were",
        "flood",
        "flooding",
        "to"
      ]
    }
  },
  {
    "id": "m8",
    "title": "The Mystery Locker Gift",
    "emoji": "🎁",
    "difficulty": "Tricky",
    "setup": "A secret friendship box was placed inside Maya's locker!",
    "suspects": [
      {
        "id": "zoe",
        "name": "Zoe",
        "bg": "#F1E8FF",
        "hair": "#5A3820",
        "shirt": "#7C4DCC",
        "skin": "#FCE0CE",
        "traits": {
          "bike": "Blue bike",
          "lang": "French",
          "pet": "Rabbit",
          "color": "Purple"
        },
        "icons": {
          "bike": "🚲",
          "lang": "🗣️",
          "pet": "🐰",
          "color": "🟣"
        }
      },
      {
        "id": "kai",
        "name": "Kai",
        "bg": "#FFF3D1",
        "hair": "#1E222A",
        "shirt": "#E09A19",
        "skin": "#F0C4A5",
        "traits": {
          "bike": "Silver bike",
          "lang": "Spanish",
          "pet": "Hamster",
          "color": "Orange"
        },
        "icons": {
          "bike": "🚲",
          "lang": "🗣️",
          "pet": "🐹",
          "color": "🟠"
        }
      },
      {
        "id": "ella",
        "name": "Ella",
        "bg": "#FFE4EC",
        "hair": "#B87A32",
        "shirt": "#D94B64",
        "skin": "#FAD9C4",
        "traits": {
          "bike": "Silver bike",
          "lang": "French",
          "pet": "Hamster",
          "color": "Purple"
        },
        "icons": {
          "bike": "🚲",
          "lang": "🗣️",
          "pet": "🐹",
          "color": "🟣"
        }
      },
      {
        "id": "hugo",
        "name": "Hugo",
        "bg": "#E1F2FF",
        "hair": "#3B2820",
        "shirt": "#257CC4",
        "skin": "#DFAC8A",
        "traits": {
          "bike": "Red bike",
          "lang": "Spanish",
          "pet": "Rabbit",
          "color": "Orange"
        },
        "icons": {
          "bike": "🚲",
          "lang": "🗣️",
          "pet": "🐰",
          "color": "🟠"
        }
      }
    ],
    "culpritId": "kai",
    "clues": [
      {
        "html": "The box <span class='pv'>was tied</span> with an <b>orange</b> ribbon. Purple ribbon <span class='pv'>wasn't used</span>.",
        "check": {
          "color": "Orange"
        }
      },
      {
        "html": "A cheerful card <span class='pv'>was written</span> in <b>Spanish</b>—no French words <span class='pv'>were found</span>.",
        "check": {
          "lang": "Spanish"
        }
      },
      {
        "html": "A chip of <b>silver bike</b> paint <span class='pv'>was rubbed</span> onto the locker corner.",
        "check": {
          "bike": "Silver bike"
        }
      },
      {
        "html": "Two tiny <b>hamster</b> food seeds <span class='pv'>were found</span> inside the gift bag!",
        "check": {
          "pet": "Hamster"
        }
      }
    ],
    "hint": "Orange ribbon + Spanish narrows it to Kai or Hugo. Now check bike color!",
    "proof": "Zoe and Ella use purple and French. Hugo rides a red bike and has a rabbit. Only Kai matches silver bike + hamster + Spanish + orange!",
    "builder": {
      "prompt": "Complete the Past Passive sentence!",
      "answer": [
        "The",
        "gift",
        "was",
        "left",
        "by",
        "Kai!"
      ],
      "distractors": [
        "were",
        "leaved",
        "leave",
        "leaving"
      ]
    }
  },
  {
    "id": "m9",
    "title": "The Upside-Down Banner",
    "emoji": "🚩",
    "difficulty": "Tricky",
    "setup": "The giant festival banner was hung upside down above the stage!",
    "suspects": [
      {
        "id": "eric",
        "name": "Eric",
        "bg": "#E1F2FF",
        "hair": "#4A3122",
        "shirt": "#257CC4",
        "skin": "#F0C3A4",
        "traits": {
          "height": "Tall",
          "club": "Drama",
          "shoes": "Boots",
          "drink": "Cocoa"
        },
        "icons": {
          "height": "📏",
          "club": "🎭",
          "shoes": "🥾",
          "drink": "☕"
        }
      },
      {
        "id": "omar",
        "name": "Omar",
        "bg": "#E5F6EA",
        "hair": "#1E222A",
        "shirt": "#2D8A4E",
        "skin": "#CFA07E",
        "traits": {
          "height": "Tall",
          "club": "Robotics",
          "shoes": "Sneakers",
          "drink": "Milk"
        },
        "icons": {
          "height": "📏",
          "club": "🤖",
          "shoes": "👟",
          "drink": "🥛"
        }
      },
      {
        "id": "joy",
        "name": "Joy",
        "bg": "#FFE4EC",
        "hair": "#252930",
        "shirt": "#D94B8A",
        "skin": "#FAE0CE",
        "traits": {
          "height": "Tall",
          "club": "Drama",
          "shoes": "Sneakers",
          "drink": "Milk"
        },
        "icons": {
          "height": "📏",
          "club": "🎭",
          "shoes": "👟",
          "drink": "🥛"
        }
      },
      {
        "id": "grace",
        "name": "Grace",
        "bg": "#FFF3D1",
        "hair": "#9A6732",
        "shirt": "#D48814",
        "skin": "#FCE0CE",
        "traits": {
          "height": "Short",
          "club": "Drama",
          "shoes": "Sneakers",
          "drink": "Milk"
        },
        "icons": {
          "height": "📐",
          "club": "🎭",
          "shoes": "👟",
          "drink": "🥛"
        }
      }
    ],
    "culpritId": "joy",
    "clues": [
      {
        "html": "No ladder <span class='pv'>was used</span>—only a <b>tall</b> student could reach the top hooks.",
        "check": {
          "height": "Tall"
        }
      },
      {
        "html": "The banner <span class='pv'>was tied</span> with a <b>Drama club</b> stage rope.",
        "check": {
          "club": "Drama"
        }
      },
      {
        "html": "Soft <b>sneaker</b> prints <span class='pv'>were left</span> on stage. Heavy boots <span class='pv'>weren't worn</span>.",
        "check": {
          "shoes": "Sneakers"
        }
      },
      {
        "html": "A drop of white <b>milk</b> <span class='pv'>was spilled</span> on the banner. Cocoa <span class='pv'>wasn't spilled</span>.",
        "check": {
          "drink": "Milk"
        }
      }
    ],
    "hint": "Check ALL 3: Tall + Drama club + Sneakers!",
    "proof": "Grace is short. Omar is in Robotics. Eric wears boots and drinks cocoa. Joy is the only match!",
    "builder": {
      "prompt": "Build the Past Passive sentence!",
      "answer": [
        "The",
        "banner",
        "was",
        "hung",
        "by",
        "Joy!"
      ],
      "distractors": [
        "were",
        "hanged",
        "hang",
        "hanging"
      ]
    }
  },
  {
    "id": "m10",
    "title": "The Missing Science Turtle",
    "emoji": "🐢",
    "difficulty": "Master",
    "setup": "Speedy the class turtle disappeared during the afternoon break!",
    "suspects": [
      {
        "id": "ivy",
        "name": "Ivy",
        "bg": "#E5F6EA",
        "hair": "#3B261C",
        "shirt": "#2D8A4E",
        "skin": "#FCE0CE",
        "traits": {
          "gloves": "Rubber",
          "spot": "Lab",
          "umbrella": "Green",
          "snack": "Crisps"
        },
        "icons": {
          "gloves": "🧤",
          "spot": "🔬",
          "umbrella": "☂️",
          "snack": "🥔"
        }
      },
      {
        "id": "benji",
        "name": "Benji",
        "bg": "#E1F2FF",
        "hair": "#5A3820",
        "shirt": "#257CC4",
        "skin": "#EBBF9E",
        "traits": {
          "gloves": "Wool",
          "spot": "Bus stop",
          "umbrella": "Black",
          "snack": "Cookies"
        },
        "icons": {
          "gloves": "🧶",
          "spot": "🚌",
          "umbrella": "☂️",
          "snack": "🍪"
        }
      },
      {
        "id": "ana",
        "name": "Ana",
        "bg": "#FFE4EC",
        "hair": "#252930",
        "shirt": "#D94B64",
        "skin": "#DFAC8A",
        "traits": {
          "gloves": "Rubber",
          "spot": "Court",
          "umbrella": "Green",
          "snack": "Cookies"
        },
        "icons": {
          "gloves": "🧤",
          "spot": "🏀",
          "umbrella": "☂️",
          "snack": "🍪"
        }
      },
      {
        "id": "theo",
        "name": "Theo",
        "bg": "#F1E8FF",
        "hair": "#B07536",
        "shirt": "#7C4DCC",
        "skin": "#FAD9C4",
        "traits": {
          "gloves": "Wool",
          "spot": "Lab",
          "umbrella": "Black",
          "snack": "Crisps"
        },
        "icons": {
          "gloves": "🧶",
          "spot": "🔬",
          "umbrella": "☂️",
          "snack": "🥔"
        }
      }
    ],
    "culpritId": "theo",
    "clues": [
      {
        "html": "The tank <span class='pv'>was opened</span> at 4:00. The culprit <span class='pv'>was seen</span> outside the <b>Lab</b>, not the bus stop or court.",
        "check": {
          "spot": "Lab"
        }
      },
      {
        "html": "Soft <b>wool</b> glove threads <span class='pv'>were caught</span> on the glass lid. Rubber <span class='pv'>wasn't used</span>.",
        "check": {
          "gloves": "Wool"
        }
      },
      {
        "html": "A wet <b>black umbrella</b> <span class='pv'>was left</span> beside the turtle's tank.",
        "check": {
          "umbrella": "Black"
        }
      },
      {
        "html": "Salty <b>crisp</b> crumbs <span class='pv'>were dropped</span> on the green lettuce!",
        "check": {
          "snack": "Crisps"
        }
      }
    ],
    "hint": "Remember: Ivy and Theo were both at the Lab, so check their gloves and umbrella!",
    "proof": "Benji was at the bus stop and Ana was at the court. Ivy wears rubber gloves and carries a green umbrella. Theo matches every clue! (Speedy was later found safe in Theo's backpack for a photo!)",
    "builder": {
      "prompt": "Build the Past Passive sentence!",
      "answer": [
        "The",
        "turtle",
        "was",
        "moved",
        "by",
        "Theo!"
      ],
      "distractors": [
        "were",
        "move",
        "moving",
        "to"
      ]
    }
  },
  {
    "id": "m11",
    "title": "The Stolen Gold-Star Stamp",
    "emoji": "⭐",
    "difficulty": "Master",
    "setup": "The teacher's famous gold-star stamp vanished from her desk!",
    "suspects": [
      {
        "id": "yuki",
        "name": "Yuki",
        "bg": "#FFE4EC",
        "hair": "#1E222A",
        "shirt": "#D94B8A",
        "skin": "#FAE0CE",
        "traits": {
          "free": "Period 4",
          "hand": "Right hand",
          "pocket": "Coin",
          "ring": "Wears ring"
        },
        "icons": {
          "free": "4️⃣",
          "hand": "✋",
          "pocket": "🪙",
          "ring": "💍"
        }
      },
      {
        "id": "paul",
        "name": "Paul",
        "bg": "#E1F2FF",
        "hair": "#6E4424",
        "shirt": "#257CC4",
        "skin": "#F0C4A5",
        "traits": {
          "free": "Period 2",
          "hand": "Left hand",
          "pocket": "Keychain",
          "ring": "No ring"
        },
        "icons": {
          "free": "2️⃣",
          "hand": "🤚",
          "pocket": "🔑",
          "ring": "🚫"
        }
      },
      {
        "id": "mina",
        "name": "Mina",
        "bg": "#F1E8FF",
        "hair": "#3B2820",
        "shirt": "#7C4DCC",
        "skin": "#FCE0CE",
        "traits": {
          "free": "Period 2",
          "hand": "Right hand",
          "pocket": "Coin",
          "ring": "Wears ring"
        },
        "icons": {
          "free": "2️⃣",
          "hand": "✋",
          "pocket": "🪙",
          "ring": "💍"
        }
      },
      {
        "id": "gabe",
        "name": "Gabe",
        "bg": "#E5F6EA",
        "hair": "#252930",
        "shirt": "#2D8A4E",
        "skin": "#DFAC8A",
        "traits": {
          "free": "Period 2",
          "hand": "Left hand",
          "pocket": "Keychain",
          "ring": "Wears ring"
        },
        "icons": {
          "free": "2️⃣",
          "hand": "🤚",
          "pocket": "🔑",
          "ring": "💍"
        }
      }
    ],
    "culpritId": "paul",
    "clues": [
      {
        "html": "The stamp <span class='pv'>was locked</span> away at lunch—it <span class='pv'>was taken</span> in <b>Period 2</b>, not Period 4.",
        "check": {
          "free": "Period 2"
        }
      },
      {
        "html": "The ink pad <span class='pv'>was smeared</span> on the <b>left</b> side by a left-handed student.",
        "check": {
          "hand": "Left hand"
        }
      },
      {
        "html": "A metal star <b>keychain</b> <span class='pv'>was dropped</span> under the teacher's chair.",
        "check": {
          "pocket": "Keychain"
        }
      },
      {
        "html": "The wooden stamp wasn't scratched—a <b>ring</b> <span class='pv'>wasn't worn</span> by the culprit!",
        "check": {
          "ring": "No ring"
        }
      }
    ],
    "hint": "Paul and Gabe look ALMOST identical! Read Clue 4 super carefully!",
    "proof": "Yuki was free in Period 4. Mina is right-handed. Gabe wears a ring, which would scratch the wood. Paul has NO ring—he did it!",
    "builder": {
      "prompt": "Finish the Past Passive arrest!",
      "answer": [
        "The",
        "stamp",
        "was",
        "stolen",
        "by",
        "Paul!"
      ],
      "distractors": [
        "were",
        "stole",
        "stealed",
        "steal"
      ]
    }
  },
  {
    "id": "m12",
    "title": "The Midnight Snowman",
    "emoji": "⛄",
    "difficulty": "Master",
    "setup": "A giant snowman appeared blocking the front school door this morning!",
    "suspects": [
      {
        "id": "clara",
        "name": "Clara",
        "bg": "#FFE4EC",
        "hair": "#9A6732",
        "shirt": "#D94B64",
        "skin": "#FCE0CE",
        "traits": {
          "hat": "Red knit",
          "scarf": "Plain",
          "gloves": "Yellow",
          "boots": "Size 36"
        },
        "icons": {
          "hat": "🧶",
          "scarf": "🧣",
          "gloves": "🧤",
          "boots": "👢"
        }
      },
      {
        "id": "finn2",
        "name": "Tobin",
        "bg": "#E1F2FF",
        "hair": "#252930",
        "shirt": "#257CC4",
        "skin": "#F0C4A5",
        "traits": {
          "hat": "Blue cap",
          "scarf": "Striped",
          "gloves": "Grey",
          "boots": "Size 40"
        },
        "icons": {
          "hat": "🧢",
          "scarf": "🧣",
          "gloves": "🧤",
          "boots": "👢"
        }
      },
      {
        "id": "mila",
        "name": "Mila",
        "bg": "#FFF3D1",
        "hair": "#3B2820",
        "shirt": "#D48814",
        "skin": "#FAD9C4",
        "traits": {
          "hat": "Red knit",
          "scarf": "Striped",
          "gloves": "Yellow",
          "boots": "Size 36"
        },
        "icons": {
          "hat": "🧶",
          "scarf": "🧣",
          "gloves": "🧤",
          "boots": "👢"
        }
      },
      {
        "id": "jonas",
        "name": "Jonas",
        "bg": "#E5F6EA",
        "hair": "#6E4424",
        "shirt": "#2D8A4E",
        "skin": "#DFAC8A",
        "traits": {
          "hat": "Red knit",
          "scarf": "Striped",
          "gloves": "Grey",
          "boots": "Size 40"
        },
        "icons": {
          "hat": "🧶",
          "scarf": "🧣",
          "gloves": "🧤",
          "boots": "👢"
        }
      }
    ],
    "culpritId": "mila",
    "clues": [
      {
        "html": "The snowman <span class='pv'>was built</span> with a <b>striped</b> scarf around its neck.",
        "check": {
          "scarf": "Striped"
        }
      },
      {
        "html": "Small footprints (<b>Size 36</b>) <span class='pv'>were left</span> in the snow. Big boots <span class='pv'>weren't seen</span>.",
        "check": {
          "boots": "Size 36"
        }
      },
      {
        "html": "Fuzzy <b>red wool</b> from a knit hat <span class='pv'>was stuck</span> on the carrot nose.",
        "check": {
          "hat": "Red knit"
        }
      },
      {
        "html": "One <b>yellow glove</b> <span class='pv'>was frozen</span> right inside the snowman's hand!",
        "check": {
          "gloves": "Yellow"
        }
      }
    ],
    "hint": "Check scarf (striped) + boot size (36)!",
    "proof": "Clara has a plain scarf. Tobin and Jonas wear Size 40 boots. Only Mila wears a red knit hat, striped scarf, yellow gloves, and Size 36 boots!",
    "builder": {
      "prompt": "Build the final sentence!",
      "answer": [
        "The",
        "snowman",
        "was",
        "built",
        "by",
        "Mila!"
      ],
      "distractors": [
        "were",
        "builded",
        "build",
        "building"
      ]
    }
  }
],
  scenes: [
  {
    "id": "treehouse",
    "title": "Monkey Treehouse",
    "emoji": "🌳",
    "svgPath": "assets/images/treehouse.svg",
    "rasterPath": "assets/images/treehouse.jpg",
    "whoQuestion": "Who was this crazy treehouse built by?",
    "whoAnswer": "Monkeys",
    "whoOptions": [
      "Monkeys",
      "Robots",
      "Aliens",
      "Pirates"
    ],
    "whoSentence": "This treehouse was built by silly monkeys!",
    "hotspots": [
      {
        "id": "t1",
        "x": 56,
        "y": 24,
        "label": "Roof Holes",
        "emoji": "🍃",
        "sentence": "The holes in the roof ____ with green leaves!",
        "options": [
          "were patched",
          "was patched",
          "were patch"
        ],
        "answer": "were patched",
        "tip": "'Holes' is plural, so we use 'were' + past participle 'patched'."
      },
      {
        "id": "t2",
        "x": 42,
        "y": 31,
        "label": "Attic Window",
        "emoji": "🪟",
        "sentence": "The top window ____ in the middle!",
        "options": [
          "was cracked",
          "were cracked",
          "was crack"
        ],
        "answer": "was cracked",
        "tip": "Singular 'window' needs 'was' + 'cracked'."
      },
      {
        "id": "t3",
        "x": 45,
        "y": 51,
        "label": "Front Door",
        "emoji": "🚪",
        "sentence": "The front door ____ in upside down!",
        "options": [
          "was put",
          "were put",
          "was putted"
        ],
        "answer": "was put",
        "tip": "Irregular verb! The past participle of 'put' is 'put'."
      },
      {
        "id": "t4",
        "x": 70,
        "y": 49,
        "label": "Brick Chimney",
        "emoji": "🧱",
        "sentence": "The brick chimney ____ on the side wall!",
        "options": [
          "was built",
          "were built",
          "was builded"
        ],
        "answer": "was built",
        "tip": "Past participle of 'build' is 'built'."
      },
      {
        "id": "t5",
        "x": 59,
        "y": 85,
        "label": "Extra Window",
        "emoji": "🌿",
        "sentence": "The spare window ____ on the grass!",
        "options": [
          "was left",
          "were left",
          "was leaved"
        ],
        "answer": "was left",
        "tip": "Past participle of 'leave' is 'left'."
      },
      {
        "id": "t6",
        "x": 33,
        "y": 74,
        "label": "Wobbly Ladder",
        "emoji": "🪜",
        "sentence": "The wooden ladder ____ straight—it leans sideways!",
        "options": [
          "wasn't made",
          "weren't made",
          "wasn't make"
        ],
        "answer": "wasn't made",
        "tip": "Negative singular passive: 'wasn't' + past participle 'made'."
      }
    ]
  },
  {
    "id": "school",
    "title": "Crazy School",
    "emoji": "🏫",
    "svgPath": "assets/images/school.svg",
    "rasterPath": "assets/images/school.jpg",
    "whoQuestion": "Who was this crazy school built by?",
    "whoAnswer": "Monkeys",
    "whoOptions": [
      "Monkeys",
      "Superheroes",
      "Cats",
      "Dinosaurs"
    ],
    "whoSentence": "This crazy school was built by monkeys!",
    "hotspots": [
      {
        "id": "s1",
        "x": 62,
        "y": 18,
        "label": "Roof Railing",
        "emoji": "🚧",
        "sentence": "The roof railings ____ properly!",
        "options": [
          "weren't fixed",
          "wasn't fixed",
          "weren't fix"
        ],
        "answer": "weren't fixed",
        "tip": "Plural 'railings' uses negative 'weren't' + 'fixed'."
      },
      {
        "id": "s2",
        "x": 24,
        "y": 65,
        "label": "Red Front Door",
        "emoji": "🚪",
        "sentence": "The red front door ____ off the wall!",
        "options": [
          "was broken",
          "were broken",
          "was broke"
        ],
        "answer": "was broken",
        "tip": "Past participle of 'break' is 'broken' (not 'broke')."
      },
      {
        "id": "s3",
        "x": 41,
        "y": 58,
        "label": "Cracked Wall",
        "emoji": "🩹",
        "sentence": "The cracks in the wall ____ with tape!",
        "options": [
          "were covered",
          "was covered",
          "were cover"
        ],
        "answer": "were covered",
        "tip": "'Cracks' is plural → 'were covered'."
      },
      {
        "id": "s4",
        "x": 75,
        "y": 46,
        "label": "Wall Clock",
        "emoji": "⏰",
        "sentence": "The giant clock ____ upside down on a rope!",
        "options": [
          "was hung",
          "were hung",
          "was hang"
        ],
        "answer": "was hung",
        "tip": "For hanging objects, we use 'hung' (was hung)."
      },
      {
        "id": "s5",
        "x": 62,
        "y": 61,
        "label": "Water Pipe",
        "emoji": "💧",
        "sentence": "The water pipe ____, so water sprayed everywhere!",
        "options": [
          "was cracked",
          "were cracked",
          "didn't crack"
        ],
        "answer": "was cracked",
        "tip": "Passive describes what happened to the pipe: 'was cracked'."
      },
      {
        "id": "s6",
        "x": 70,
        "y": 73,
        "label": "Desk & Chair",
        "emoji": "🪑",
        "sentence": "The desk and chair ____ upside down!",
        "options": [
          "were put",
          "was put",
          "were putted"
        ],
        "answer": "were put",
        "tip": "Two items ('desk and chair') → plural 'were put'."
      },
      {
        "id": "s7",
        "x": 84,
        "y": 66,
        "label": "Chalkboard",
        "emoji": "📋",
        "sentence": "The chalkboard ____ sideways near the floor!",
        "options": [
          "was nailed",
          "were nailed",
          "was nail"
        ],
        "answer": "was nailed",
        "tip": "Singular 'chalkboard' → 'was nailed'."
      }
    ]
  },
  {
    "id": "bakery",
    "title": "Silly Bakery",
    "emoji": "🧁",
    "svgPath": "assets/images/bakery.svg",
    "rasterPath": "assets/images/bakery.jpg",
    "whoQuestion": "Who was this silly bakery built by?",
    "whoAnswer": "Sleepy Bears",
    "whoOptions": [
      "Sleepy Bears",
      "Monkeys",
      "Penguins",
      "Robots"
    ],
    "whoSentence": "This silly bakery was built by sleepy bears!",
    "hotspots": [
      {
        "id": "b1",
        "x": 44,
        "y": 33,
        "label": "Striped Awning",
        "emoji": "☂️",
        "sentence": "The striped roof ____ upside down like a bowl!",
        "options": [
          "was put",
          "were put",
          "was putted"
        ],
        "answer": "was put",
        "tip": "Irregular past participle of 'put' is always 'put'."
      },
      {
        "id": "b2",
        "x": 37,
        "y": 60,
        "label": "Display Window",
        "emoji": "🪟",
        "sentence": "The big window ____ with brown tape!",
        "options": [
          "was taped",
          "were taped",
          "was tape"
        ],
        "answer": "was taped",
        "tip": "Add '-d' for past participle of 'tape' → 'was taped'."
      },
      {
        "id": "b3",
        "x": 59,
        "y": 67,
        "label": "Bakery Door",
        "emoji": "🚪",
        "sentence": "The doorknob ____ on the top of the door!",
        "options": [
          "was placed",
          "were placed",
          "was place"
        ],
        "answer": "was placed",
        "tip": "Singular 'doorknob' → 'was placed'."
      },
      {
        "id": "b4",
        "x": 82,
        "y": 69,
        "label": "Brick Oven",
        "emoji": "🔥",
        "sentence": "The brick oven ____ outside on the sidewalk!",
        "options": [
          "was built",
          "were built",
          "was builded"
        ],
        "answer": "was built",
        "tip": "Never 'builded'—the past participle is 'built'!"
      },
      {
        "id": "b5",
        "x": 37,
        "y": 81,
        "label": "Pink Cake",
        "emoji": "🎂",
        "sentence": "The giant cake ____ onto the sidewalk!",
        "options": [
          "was dropped",
          "were dropped",
          "was drop"
        ],
        "answer": "was dropped",
        "tip": "Double the 'p' → 'dropped' ('was dropped')."
      },
      {
        "id": "b6",
        "x": 13,
        "y": 59,
        "label": "Lamppost",
        "emoji": "💡",
        "sentence": "The green lamppost ____ straight!",
        "options": [
          "wasn't made",
          "weren't made",
          "didn't make"
        ],
        "answer": "wasn't made",
        "tip": "Singular negative passive: 'wasn't made'."
      }
    ]
  },
  {
    "id": "pyramid",
    "title": "Wobbly Pyramid",
    "emoji": "🔺",
    "svgPath": "assets/images/pyramid.svg",
    "rasterPath": "assets/images/pyramid.jpg",
    "whoQuestion": "Who was this wobbly pyramid built by?",
    "whoAnswer": "Monkeys in Hard Hats",
    "whoOptions": [
      "Monkeys in Hard Hats",
      "UFO Aliens",
      "Egyptians",
      "Frogs"
    ],
    "whoSentence": "This wobbly pyramid was built by monkeys in hard hats!",
    "hotspots": [
      {
        "id": "p1",
        "x": 31,
        "y": 31,
        "label": "Loose Stone Block",
        "emoji": "🧱",
        "sentence": "A giant stone block ____ out sideways!",
        "options": [
          "was pushed",
          "were pushed",
          "was push"
        ],
        "answer": "was pushed",
        "tip": "One block → singular 'was pushed'."
      },
      {
        "id": "p2",
        "x": 34,
        "y": 62,
        "label": "Wooden Bridge",
        "emoji": "🌉",
        "sentence": "The wooden bridge ____ with thin ropes!",
        "options": [
          "was tied",
          "were tied",
          "was tie"
        ],
        "answer": "was tied",
        "tip": "Regular verb 'tie' → past participle 'tied'."
      },
      {
        "id": "p3",
        "x": 38,
        "y": 80,
        "label": "Square Wheels",
        "emoji": "🛞",
        "sentence": "Square wheels ____ onto the stone sled!",
        "options": [
          "were put",
          "was put",
          "were putted"
        ],
        "answer": "were put",
        "tip": "Plural 'wheels' → 'were put'."
      },
      {
        "id": "p4",
        "x": 74,
        "y": 58,
        "label": "Flimsy Ladder",
        "emoji": "🪜",
        "sentence": "The ladder ____ strong enough to climb!",
        "options": [
          "wasn't built",
          "weren't built",
          "wasn't build"
        ],
        "answer": "wasn't built",
        "tip": "Negative singular passive → 'wasn't built'."
      },
      {
        "id": "p5",
        "x": 82,
        "y": 37,
        "label": "Pulley Crane",
        "emoji": "🏗️",
        "sentence": "The lifting ropes ____ into a big mess!",
        "options": [
          "were tangled",
          "was tangled",
          "were tangle"
        ],
        "answer": "were tangled",
        "tip": "Plural 'ropes' → 'were tangled'."
      }
    ]
  },
  {
    "id": "garage",
    "title": "Robot Garage",
    "emoji": "🚌",
    "svgPath": "assets/images/garage.svg",
    "rasterPath": "assets/images/garage.jpg",
    "whoQuestion": "Who was this messy garage built by?",
    "whoAnswer": "Confused Robots",
    "whoOptions": [
      "Confused Robots",
      "Monkeys",
      "Aliens",
      "Giraffes"
    ],
    "whoSentence": "This messy garage was built by confused robots!",
    "hotspots": [
      {
        "id": "g1",
        "x": 32,
        "y": 27,
        "label": "Patched Wall",
        "emoji": "🪵",
        "sentence": "Yellow boards ____ over the wall cracks!",
        "options": [
          "were nailed",
          "was nailed",
          "were nail"
        ],
        "answer": "were nailed",
        "tip": "Plural 'boards' → 'were nailed'."
      },
      {
        "id": "g2",
        "x": 42,
        "y": 62,
        "label": "School Bus Wheels",
        "emoji": "🚌",
        "sentence": "The bus wheels ____ round—they're square!",
        "options": [
          "weren't made",
          "wasn't made",
          "weren't make"
        ],
        "answer": "weren't made",
        "tip": "Plural negative passive: 'weren't made'."
      },
      {
        "id": "g3",
        "x": 75,
        "y": 45,
        "label": "Roller Door",
        "emoji": "🚪",
        "sentence": "The garage door ____ halfway and got bent!",
        "options": [
          "was stopped",
          "were stopped",
          "was stop"
        ],
        "answer": "was stopped",
        "tip": "Singular 'door' → 'was stopped' (double p!)."
      },
      {
        "id": "g4",
        "x": 81,
        "y": 67,
        "label": "Silly Robot",
        "emoji": "🤖",
        "sentence": "The robot's head ____ on sideways!",
        "options": [
          "was put",
          "were put",
          "was putted"
        ],
        "answer": "was put",
        "tip": "Singular 'head' + irregular 'put' → 'was put'."
      },
      {
        "id": "g5",
        "x": 64,
        "y": 82,
        "label": "Floor Lamp",
        "emoji": "💡",
        "sentence": "The ceiling lamp ____ onto the floor!",
        "options": [
          "was fixed",
          "were fixed",
          "was fix"
        ],
        "answer": "was fixed",
        "tip": "Singular 'lamp' → 'was fixed'."
      },
      {
        "id": "g6",
        "x": 41,
        "y": 86,
        "label": "Red Toolbox",
        "emoji": "🧰",
        "sentence": "All the tools ____ across the floor!",
        "options": [
          "were spilled",
          "was spilled",
          "were spill"
        ],
        "answer": "were spilled",
        "tip": "Plural 'tools' → 'were spilled'."
      }
    ]
  }
],
  surgeonCases: [
  {
    "cat": "everyday",
    "words": [
      "My",
      "bike",
      "were",
      "stolen",
      "yesterday."
    ],
    "fixes": {
      "2": [
        "was",
        "are",
        "is"
      ]
    },
    "explain": "Singular subject 'My bike' takes 'was', not 'were'."
  },
  {
    "cat": "everyday",
    "words": [
      "The",
      "cookies",
      "was",
      "baked",
      "by",
      "Mom."
    ],
    "fixes": {
      "2": [
        "were",
        "is",
        "be"
      ]
    },
    "explain": "Plural 'cookies' needs 'were baked'."
  },
  {
    "cat": "everyday",
    "words": [
      "These",
      "soccer",
      "shorts",
      "was",
      "found",
      "outside."
    ],
    "fixes": {
      "3": [
        "were",
        "is",
        "are"
      ]
    },
    "explain": "'Shorts' is always plural in English → 'were found'."
  },
  {
    "cat": "everyday",
    "words": [
      "The",
      "classroom",
      "window",
      "was",
      "break",
      "during",
      "lunch."
    ],
    "fixes": {
      "4": [
        "broken",
        "broke",
        "broked"
      ]
    },
    "explain": "Passive uses the past participle: 'was broken'."
  },
  {
    "cat": "everyday",
    "words": [
      "Three",
      "new",
      "songs",
      "were",
      "sing",
      "at",
      "the",
      "party."
    ],
    "fixes": {
      "4": [
        "sung",
        "sang",
        "singed"
      ]
    },
    "explain": "Past participle of 'sing' is 'sung'."
  },
  {
    "cat": "everyday",
    "words": [
      "I",
      "were",
      "given",
      "the",
      "gold",
      "medal",
      "for",
      "diving."
    ],
    "fixes": {
      "1": [
        "was",
        "am",
        "is"
      ]
    },
    "explain": "Use 'was' with 'I' in the past passive!"
  },
  {
    "cat": "everyday",
    "words": [
      "Our",
      "team",
      "photos",
      "was",
      "take",
      "last",
      "Friday."
    ],
    "fixes": {
      "3": [
        "were",
        "is",
        "am"
      ],
      "4": [
        "taken",
        "took",
        "taked"
      ]
    },
    "explain": "Plural 'photos' → 'were', and past participle of 'take' → 'taken'."
  },
  {
    "cat": "everyday",
    "words": [
      "The",
      "emails",
      "were",
      "send",
      "to",
      "every",
      "parent."
    ],
    "fixes": {
      "3": [
        "sent",
        "sended",
        "sending"
      ]
    },
    "explain": "Past participle of 'send' is 'sent'."
  },
  {
    "cat": "everyday",
    "words": [
      "Dinner",
      "was",
      "cook",
      "by",
      "my",
      "older",
      "brother."
    ],
    "fixes": {
      "2": [
        "cooked",
        "cooks",
        "cooking"
      ]
    },
    "explain": "Regular passive verb needs '-ed': 'was cooked'."
  },
  {
    "cat": "everyday",
    "words": [
      "Her",
      "lost",
      "phone",
      "was",
      "finded",
      "under",
      "the",
      "bed."
    ],
    "fixes": {
      "4": [
        "found",
        "find",
        "finds"
      ]
    },
    "explain": "'Find' is irregular: 'found', never 'finded'."
  },
  {
    "cat": "everyday",
    "words": [
      "Two",
      "big",
      "pizzas",
      "was",
      "ordered",
      "for",
      "our",
      "class."
    ],
    "fixes": {
      "3": [
        "were",
        "is",
        "be"
      ]
    },
    "explain": "Plural 'Two big pizzas' → 'were ordered'."
  },
  {
    "cat": "everyday",
    "words": [
      "That",
      "cute",
      "cat",
      "was",
      "called",
      "with",
      "Mia."
    ],
    "fixes": {
      "5": [
        "by",
        "of",
        "from"
      ]
    },
    "explain": "Use 'by' before the person who did the action!"
  },
  {
    "cat": "everyday",
    "words": [
      "All",
      "the",
      "chairs",
      "were",
      "paint",
      "bright",
      "yellow."
    ],
    "fixes": {
      "4": [
        "painted",
        "paints",
        "painting"
      ]
    },
    "explain": "Passive needs '-ed': 'were painted'."
  },
  {
    "cat": "everyday",
    "words": [
      "My",
      "favorite",
      "mug",
      "were",
      "dropped",
      "on",
      "the",
      "floor."
    ],
    "fixes": {
      "3": [
        "was",
        "are",
        "be"
      ]
    },
    "explain": "Singular 'My favorite mug' → 'was dropped'."
  },
  {
    "cat": "history",
    "words": [
      "Pyramids",
      "was",
      "built",
      "by",
      "the",
      "Mayans",
      "in",
      "Mexico."
    ],
    "fixes": {
      "1": [
        "were",
        "is",
        "am"
      ]
    },
    "explain": "Plural 'Pyramids' → 'were built'."
  },
  {
    "cat": "history",
    "words": [
      "The",
      "stone",
      "blocks",
      "were",
      "cutted",
      "from",
      "mountains."
    ],
    "fixes": {
      "4": [
        "cut",
        "cuts",
        "cutting"
      ]
    },
    "explain": "'Cut' stays 'cut' in the past participle!"
  },
  {
    "cat": "history",
    "words": [
      "The",
      "sleds",
      "were",
      "pull",
      "by",
      "horses",
      "and",
      "workers."
    ],
    "fixes": {
      "3": [
        "pulled",
        "pulls",
        "pulling"
      ]
    },
    "explain": "Use past participle 'pulled': 'were pulled'."
  },
  {
    "cat": "history",
    "words": [
      "Many",
      "years",
      "ago,",
      "sugar",
      "were",
      "cut",
      "from",
      "a",
      "big",
      "block."
    ],
    "fixes": {
      "4": [
        "was",
        "are",
        "be"
      ]
    },
    "explain": "'Sugar' is uncountable, so it uses singular 'was'."
  },
  {
    "cat": "history",
    "words": [
      "The",
      "blocks",
      "was",
      "taken",
      "to",
      "Giza",
      "on",
      "boats."
    ],
    "fixes": {
      "2": [
        "were",
        "is",
        "been"
      ]
    },
    "explain": "Plural 'blocks' needs 'were taken'."
  },
  {
    "cat": "history",
    "words": [
      "Paper",
      "was",
      "invent",
      "in",
      "ancient",
      "China."
    ],
    "fixes": {
      "2": [
        "invented",
        "invents",
        "inventing"
      ]
    },
    "explain": "Regular verb passive needs '-ed': 'was invented'."
  },
  {
    "cat": "history",
    "words": [
      "The",
      "Great",
      "Wall",
      "were",
      "built",
      "to",
      "protect",
      "China."
    ],
    "fixes": {
      "3": [
        "was",
        "are",
        "been"
      ]
    },
    "explain": "'The Great Wall' is singular → 'was built'."
  },
  {
    "cat": "history",
    "words": [
      "Before",
      "cars",
      "was",
      "invented,",
      "people",
      "used",
      "carts."
    ],
    "fixes": {
      "2": [
        "were",
        "are",
        "is"
      ]
    },
    "explain": "Plural 'cars' takes 'were invented'."
  },
  {
    "cat": "history",
    "words": [
      "The",
      "first",
      "bicycle",
      "was",
      "make",
      "in",
      "Germany."
    ],
    "fixes": {
      "4": [
        "made",
        "maked",
        "making"
      ]
    },
    "explain": "Past participle of 'make' is 'made'."
  },
  {
    "cat": "history",
    "words": [
      "The",
      "tombs",
      "were",
      "builded",
      "thousands",
      "of",
      "years",
      "ago."
    ],
    "fixes": {
      "3": [
        "built",
        "build",
        "building"
      ]
    },
    "explain": "Irregular verb: 'build' → 'built' (never 'builded')."
  },
  {
    "cat": "history",
    "words": [
      "Chocolate",
      "was",
      "first",
      "drink",
      "by",
      "people",
      "in",
      "Mexico."
    ],
    "fixes": {
      "3": [
        "drunk",
        "drank",
        "drinked"
      ]
    },
    "explain": "Past participle of 'drink' is 'drunk'."
  },
  {
    "cat": "history",
    "words": [
      "The",
      "blocks",
      "were",
      "putted",
      "onto",
      "special",
      "wooden",
      "sleds."
    ],
    "fixes": {
      "3": [
        "put",
        "puts",
        "putting"
      ]
    },
    "explain": "'Put' never changes: put → put → put!"
  },
  {
    "cat": "negatives",
    "words": [
      "Your",
      "room",
      "wasn't",
      "clean",
      "very",
      "well!"
    ],
    "fixes": {
      "3": [
        "cleaned",
        "cleans",
        "cleaning"
      ]
    },
    "explain": "After 'wasn't', passive still needs the past participle 'cleaned'!"
  },
  {
    "cat": "negatives",
    "words": [
      "Egyptian",
      "sleds",
      "didn't",
      "pulled",
      "by",
      "dogs."
    ],
    "fixes": {
      "2": [
        "weren't",
        "wasn't",
        "isn't"
      ]
    },
    "explain": "Never use 'didn't' in past passive—use 'weren't'!"
  },
  {
    "cat": "negatives",
    "words": [
      "She",
      "weren't",
      "asked",
      "about",
      "the",
      "accident."
    ],
    "fixes": {
      "1": [
        "wasn't",
        "didn't",
        "aren't"
      ]
    },
    "explain": "'She' is singular → 'wasn't asked'."
  },
  {
    "cat": "negatives",
    "words": [
      "The",
      "workers",
      "wasn't",
      "paid",
      "any",
      "money."
    ],
    "fixes": {
      "2": [
        "weren't",
        "didn't",
        "isn't"
      ]
    },
    "explain": "Plural 'workers' needs 'weren't paid'."
  },
  {
    "cat": "negatives",
    "words": [
      "How",
      "was",
      "the",
      "pyramids",
      "made?"
    ],
    "fixes": {
      "1": [
        "were",
        "did",
        "are"
      ]
    },
    "explain": "'Pyramids' is plural → 'How were the pyramids made?'"
  },
  {
    "cat": "negatives",
    "words": [
      "Who",
      "was",
      "this",
      "den",
      "built",
      "from?"
    ],
    "fixes": {
      "5": [
        "by",
        "to",
        "with"
      ]
    },
    "explain": "Questions about the person end with 'by': 'Who was this built by?'"
  },
  {
    "cat": "negatives",
    "words": [
      "The",
      "cakes",
      "weren't",
      "eat",
      "before",
      "dinner."
    ],
    "fixes": {
      "3": [
        "eaten",
        "ate",
        "eated"
      ]
    },
    "explain": "Negative passive still uses past participle: 'weren't eaten'."
  },
  {
    "cat": "negatives",
    "words": [
      "Was",
      "the",
      "letters",
      "sent",
      "yesterday",
      "morning?"
    ],
    "fixes": {
      "0": [
        "Were",
        "Did",
        "Are"
      ]
    },
    "explain": "Plural 'the letters' needs 'Were' at the start!"
  },
  {
    "cat": "negatives",
    "words": [
      "This",
      "door",
      "wasn't",
      "lock",
      "last",
      "night."
    ],
    "fixes": {
      "3": [
        "locked",
        "locks",
        "locking"
      ]
    },
    "explain": "Use '-ed' past participle: 'wasn't locked'."
  },
  {
    "cat": "negatives",
    "words": [
      "When",
      "did",
      "the",
      "telephone",
      "invented?"
    ],
    "fixes": {
      "1": [
        "was",
        "were",
        "is"
      ]
    },
    "explain": "Passive question uses 'was', not 'did'!"
  },
  {
    "cat": "negatives",
    "words": [
      "The",
      "walls",
      "wasn't",
      "built",
      "very",
      "well."
    ],
    "fixes": {
      "2": [
        "weren't",
        "didn't",
        "isn't"
      ]
    },
    "explain": "Plural 'The walls' → 'weren't built'."
  },
  {
    "cat": "negatives",
    "words": [
      "Were",
      "the",
      "cake",
      "baked",
      "this",
      "morning?"
    ],
    "fixes": {
      "0": [
        "Was",
        "Did",
        "Is"
      ]
    },
    "explain": "Singular 'the cake' needs 'Was'!"
  },
  {
    "cat": "irregular",
    "words": [
      "That",
      "famous",
      "book",
      "was",
      "writed",
      "in",
      "1998."
    ],
    "fixes": {
      "4": [
        "written",
        "wrote",
        "write"
      ]
    },
    "explain": "Irregular past participle of 'write' is 'written'."
  },
  {
    "cat": "irregular",
    "words": [
      "The",
      "birthday",
      "cake",
      "was",
      "eated",
      "in",
      "five",
      "minutes."
    ],
    "fixes": {
      "4": [
        "eaten",
        "ate",
        "eat"
      ]
    },
    "explain": "Irregular past participle of 'eat' is 'eaten'."
  },
  {
    "cat": "irregular",
    "words": [
      "My",
      "umbrella",
      "was",
      "stealed",
      "at",
      "the",
      "station."
    ],
    "fixes": {
      "3": [
        "stolen",
        "stole",
        "steal"
      ]
    },
    "explain": "Irregular past participle of 'steal' is 'stolen'."
  },
  {
    "cat": "irregular",
    "words": [
      "These",
      "cute",
      "dogs",
      "were",
      "drawed",
      "by",
      "Hana."
    ],
    "fixes": {
      "4": [
        "drawn",
        "drew",
        "draw"
      ]
    },
    "explain": "Irregular past participle of 'draw' is 'drawn'."
  },
  {
    "cat": "irregular",
    "words": [
      "The",
      "prize",
      "were",
      "gived",
      "to",
      "the",
      "winner."
    ],
    "fixes": {
      "2": [
        "was",
        "is",
        "are"
      ],
      "3": [
        "given",
        "gave",
        "give"
      ]
    },
    "explain": "Singular 'prize' → 'was', and 'give' → 'given'!"
  },
  {
    "cat": "irregular",
    "words": [
      "All",
      "the",
      "milk",
      "was",
      "drinked",
      "by",
      "the",
      "kitten."
    ],
    "fixes": {
      "4": [
        "drunk",
        "drank",
        "drink"
      ]
    },
    "explain": "Irregular past participle of 'drink' is 'drunk'."
  },
  {
    "cat": "irregular",
    "words": [
      "Our",
      "coats",
      "were",
      "buyed",
      "at",
      "the",
      "winter",
      "sale."
    ],
    "fixes": {
      "3": [
        "bought",
        "buy",
        "buying"
      ]
    },
    "explain": "Irregular past participle of 'buy' is 'bought'."
  },
  {
    "cat": "irregular",
    "words": [
      "The",
      "new",
      "bridge",
      "were",
      "builded",
      "over",
      "the",
      "river."
    ],
    "fixes": {
      "3": [
        "was",
        "are",
        "be"
      ],
      "4": [
        "built",
        "build",
        "builds"
      ]
    },
    "explain": "Singular 'bridge' → 'was', and 'build' → 'built'!"
  },
  {
    "cat": "irregular",
    "words": [
      "The",
      "story",
      "was",
      "telled",
      "by",
      "our",
      "grandmother."
    ],
    "fixes": {
      "3": [
        "told",
        "tell",
        "tells"
      ]
    },
    "explain": "Irregular past participle of 'tell' is 'told'."
  },
  {
    "cat": "irregular",
    "words": [
      "Two",
      "apples",
      "was",
      "took",
      "from",
      "the",
      "basket."
    ],
    "fixes": {
      "2": [
        "were",
        "is",
        "am"
      ],
      "3": [
        "taken",
        "take",
        "taked"
      ]
    },
    "explain": "Plural 'apples' → 'were', and 'take' → 'taken'!"
  },
  {
    "cat": "irregular",
    "words": [
      "The",
      "window",
      "was",
      "keeped",
      "open",
      "all",
      "night."
    ],
    "fixes": {
      "3": [
        "kept",
        "keep",
        "keeps"
      ]
    },
    "explain": "Irregular past participle of 'keep' is 'kept'."
  },
  {
    "cat": "irregular",
    "words": [
      "A",
      "giant",
      "fish",
      "was",
      "catched",
      "by",
      "my",
      "uncle."
    ],
    "fixes": {
      "4": [
        "caught",
        "catch",
        "catches"
      ]
    },
    "explain": "Irregular past participle of 'catch' is 'caught'!"
  }
]
};
