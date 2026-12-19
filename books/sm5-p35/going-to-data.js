/**
 * Question Banks for Super Minds 5 · Page 35 — BE GOING TO Adventure Games
 * ------------------------------------------------------------------------
 * Kept strictly separate from presentation logic.
 * 3 Games × 14 Questions = 42 Questions (British English).
 * Covers: Affirmative, Negative, Yes/No questions + short answers,
 * WH-questions, time expressions, and common error correction.
 * Correct-answer positions are balanced across A, B, C and D.
 */
(function (global) {
  'use strict';

  var GOING_TO_GAMES = {
    mystery: {
      id: 'mystery',
      title: 'The Mystery Mission',
      subtitle: 'Ancient Jungle Expedition',
      accent: 'mystery',
      heroPanel: 'mysteryMissionScene',
      hook: 'Follow clues across the jungle, avoid traps and unlock the ancient temple.',
      badge: 'Purple & Jungle Green · 14 Challenges',
      finish: {
        panel: 'mysteryTreasureReveal',
        headline: 'They are going to find the treasure!',
        subline: 'Mission accomplished — every clue led the team safely into the ancient temple.',
        summaryItems: [
          'They avoided the broken bridge and the unsafe bat cave.',
          'They brought the compass, map, rope and flashlight.',
          'Next, they are going to open the golden chest together!'
        ]
      },
      questions: [
        {
          stage: 'Stage A · Understand the Mission',
          level: 'Level 1 · Recognition',
          grammarTag: 'WH-question & Affirmative',
          panel: 'mysteryMissionScene',
          widget: {
            type: 'teamBar'
          },
          scenario: 'Mission Briefing: Leo, Sam, Maya and Chloe are on a jungle expedition. They have an old map, a compass and a flashlight.',
          question: 'What are the four friends going to look for?',
          choices: [
            'They are going to look for a football stadium.',
            'They are going to look for a hidden ancient treasure.',
            'They are going to look for a train station.',
            'They are going to look for a modern shopping centre.'
          ],
          correct: 1,
          explanation: 'Use "are going to + base verb" (look for) for future plans. Their expedition mission is to find the hidden ancient treasure.'
        },
        {
          stage: 'Stage A · Understand the Mission',
          level: 'Level 1 · Recognition',
          grammarTag: 'WH-question (Where)',
          panel: 'mysteryMissionScene',
          scenario: 'Look closely at the scene: the team is crossing an old stone bridge, and Maya is pointing straight towards a carved doorway ahead.',
          question: 'Where are they going to go first?',
          choices: [
            'They are going to fly back to the airport.',
            'They are going to camp on a snowy mountain.',
            'They are going to walk towards the ancient temple.',
            'They are going to swim under the stone bridge.'
          ],
          correct: 2,
          explanation: 'After crossing the stone bridge, Maya is pointing directly at the entrance of the ancient temple.'
        },
        {
          stage: 'Stage A · Understand the Mission',
          level: 'Level 2 · Understanding',
          grammarTag: 'Yes/No Question & Short Answer',
          panel: 'mysteryTempleDetail',
          scenario: 'Clue: Two torches are burning beside the open temple doorway. Sam checks the map and nods: "The passage inside leads straight to the treasure room."',
          question: 'Are they going to enter the temple later?',
          choices: ['Yes, they are.', 'No, they aren\'t.', 'Yes, she is.', 'No, they isn\'t.'],
          correct: 0,
          explanation: 'For plural subjects ("they"), answer a Yes/No question with "Yes, they are." ("They isn\'t" is ungrammatical.)'
        },
        {
          stage: 'Stage B · Choose the Next Action',
          level: 'Level 2 · Understanding',
          grammarTag: 'Negative & Logical Plan',
          panel: 'directionSignsPanel',
          widget: {
            type: 'routeMap',
            activeStop: 'mountain',
            blockedStop: 'river',
            stops: [
              {
                id: 'jungle',
                label: 'Jungle path',
                status: 'open'
              },
              {
                id: 'river',
                label: 'River crossing',
                status: 'blocked'
              },
              {
                id: 'mountain',
                label: 'Mountain trail',
                status: 'target'
              },
              {
                id: 'cave',
                label: 'Dark cave',
                status: 'caution'
              },
              {
                id: 'temple',
                label: 'Ancient temple',
                status: 'goal'
              }
            ]
          },
          scenario: 'Clue: The wooden bridge over the fast river has collapsed. They aren\'t going to cross the river. The mountain sign points left towards safe dry ground.',
          question: 'What are they going to do next?',
          choices: [
            'They are going to swim across the fast river.',
            'They are going to wait by the broken bridge for a week.',
            'They is going to build a new bridge tonight.',
            'They are going to take the mountain trail.'
          ],
          correct: 3,
          explanation: 'Because the bridge is broken, "They are going to take the mountain trail" is the only safe, logical and grammatically correct plan.'
        },
        {
          stage: 'Stage B · Choose the Next Action',
          level: 'Level 2 · Understanding',
          grammarTag: 'Negative Statement',
          panel: 'directionSignsPanel',
          widget: {
            type: 'routeMap',
            activeStop: 'jungle',
            blockedStop: 'cave',
            stops: [
              {
                id: 'jungle',
                label: 'Jungle path',
                status: 'target'
              },
              {
                id: 'river',
                label: 'River crossing',
                status: 'blocked'
              },
              {
                id: 'mountain',
                label: 'Mountain trail',
                status: 'open'
              },
              {
                id: 'cave',
                label: 'Dark cave',
                status: 'blocked'
              },
              {
                id: 'temple',
                label: 'Ancient temple',
                status: 'goal'
              }
            ]
          },
          scenario: 'Clue: Rocks are falling from the ceiling of the dark cave, so the group chooses the sunlit jungle path instead.',
          question: 'Which sentence is true about their plan?',
          choices: [
            'They aren\'t going to walk along the jungle path.',
            'They aren\'t going go near the temple.',
            'They aren\'t going to go into the dark cave.',
            'They are going to sleep inside the dark cave tonight.'
          ],
          correct: 2,
          explanation: 'The negative form is "aren\'t going to + base verb". The last option misses the word "to" after "going".'
        },
        {
          stage: 'Stage B · Choose the Next Action',
          level: 'Level 3 · Application',
          grammarTag: 'WH-question (When) & Time Expressions',
          panel: 'mysteryTempleDetail',
          widget: {
            type: 'clueCard',
            title: 'Maya\'s Expedition Schedule',
            lines: [
              'This afternoon (15:30): Reach the stone temple steps.',
              'Later tonight: Set up camp outside the ruins.',
              'Next Monday: Return to the museum with photos.'
            ]
          },
          scenario: 'Read Maya\'s expedition schedule carefully.',
          question: 'When is the team going to reach the stone temple steps?',
          choices: [
            'They are going to reach the steps this afternoon.',
            'They are going to reach the steps next Monday.',
            'They are going to reach the steps next year.',
            'They aren\'t going to visit the temple steps.'
          ],
          correct: 0,
          explanation: 'The schedule clearly states "This afternoon (15:30): Reach the stone temple steps."'
        },
        {
          stage: 'Stage B · Choose the Next Action',
          level: 'Level 3 · Application',
          grammarTag: 'Singular Yes/No Question',
          panel: 'explorerTeamHeader',
          scenario: 'Clue: Sam is holding the compass and checking the bearings for the group, while Chloe carries the first-aid kit.',
          question: 'Is Sam going to guide the group along the jungle path?',
          choices: ['No, he isn\'t.', 'Yes, they are.', 'Yes, he does.', 'Yes, he is.'],
          correct: 3,
          explanation: 'Sam is one boy ("he"), so "Is Sam going to...?" takes the short answer "Yes, he is." (Never "Yes, he does.")'
        },
        {
          stage: 'Stage C · Equipment & Decisions',
          level: 'Level 2 · Understanding',
          grammarTag: 'WH-question & Equipment Purpose',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: ['compass', 'flashlight', 'map', 'rope', 'binoculars', 'backpack']
          },
          scenario: 'Inside the ancient temple, the stone corridors are completely black.',
          question: 'What is Leo going to switch on to see in the dark?',
          choices: [
            'He is going to use the rope.',
            'He is going to use the flashlight.',
            'He is going to use the compass.',
            'He is going to use the binoculars.'
          ],
          correct: 1,
          explanation: 'With "he", use "is going to + use". A flashlight gives light in dark corridors.'
        },
        {
          stage: 'Stage C · Equipment & Decisions',
          level: 'Level 3 · Application',
          grammarTag: 'Equipment Choice (Which)',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: ['compass', 'map', 'rope', 'binoculars']
          },
          scenario: 'Before crossing the canyon, the explorers want to spot the temple roof from the top of the ridge, and then climb down a steep rock wall.',
          question: 'Which object are they going to use to climb down the steep rock wall safely?',
          choices: [
            'They are going to use the rope.',
            'They are going to use the binoculars.',
            'They are going to use the map.',
            'They are going to use the compass.'
          ],
          correct: 0,
          explanation: 'Binoculars are for looking far away; a strong rope is used for climbing down steep rock walls.'
        },
        {
          stage: 'Stage C · Equipment & Decisions',
          level: 'Level 3 · Application',
          grammarTag: 'Negative & Justification',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: ['map', 'compass', 'backpack', 'waterBottle']
          },
          scenario: 'Clue: Maya folds the ancient map carefully and zips it inside her backpack before the team enters the ruins.',
          question: 'Are they going to leave the map behind?',
          choices: [
            'Yes, they are. They don\'t need a map any more.',
            'No, she isn\'t going to carry a backpack.',
            'No, they aren\'t going leave it behind.',
            'No, they aren\'t. They are going to need it inside the temple.'
          ],
          correct: 3,
          explanation: 'Maya packed the map carefully because they still need it. The last option is wrong because it drops "to" after "going".'
        },
        {
          stage: 'Stage D · Grammar Challenge',
          level: 'Level 4 · Challenge',
          grammarTag: 'Question Word Order',
          panel: 'mysteryMissionScene',
          widget: {
            type: 'wordTiles',
            tokens: ['WHERE', 'THEY', 'GOING', 'ARE', 'TO', 'GO', 'NEXT', '?']
          },
          scenario: 'Put all the word tiles into the correct order to make a WH-question.',
          question: 'Which question has the correct word order?',
          choices: [
            'Where are they going go next?',
            'Where are they going to go next?',
            'Where they are going to go next?',
            'Are where they going to go next?'
          ],
          correct: 1,
          explanation: 'WH-question formula: Question word (Where) + am/is/are (are) + subject (they) + going to + base verb (go)!'
        },
        {
          stage: 'Stage D · Grammar Challenge',
          level: 'Level 4 · Challenge',
          grammarTag: 'Error Correction (Subject Agreement & Base Verb)',
          panel: 'mysteryTempleDetail',
          widget: {
            type: 'brokenSentence',
            text: 'Leo and Maya is going to checks the secret door tonight.'
          },
          scenario: 'Spot the two grammar mistakes in the sentence above.',
          question: 'Which corrected sentence is grammatically right?',
          choices: [
            'Leo and Maya are going to checks the secret door tonight.',
            'Leo and Maya going to check the secret door tonight.',
            'Leo and Maya are going to check the secret door tonight.',
            'Leo and Maya is going to check the secret door tonight.'
          ],
          correct: 2,
          explanation: '"Leo and Maya" is plural → use "are", and always use the base verb ("check", never "checks") after "going to".'
        },
        {
          stage: 'Stage D · Grammar Challenge',
          level: 'Level 4 · Challenge',
          grammarTag: 'Negative Question & 1st Person',
          panel: 'explorerTeamHeader',
          scenario: 'Sam asks Maya about the dark tunnel ahead, and Maya answers for herself.',
          question: 'Which pair of question and answer is completely correct?',
          choices: [
            '"Is you going to wait outside?" — "No, I aren\'t."',
            '"Are you going wait outside?" — "No, I not going to wait."',
            '"Do you going to wait outside?" — "No, I don\'t."',
            '"Are you going to wait outside?" — "No, I\'m not. I\'m going to help you!"'
          ],
          correct: 3,
          explanation: '"You" always takes "are" ("Are you going to...?"), and "I" takes "am not / \'m not" ("No, I\'m not.").'
        },
        {
          stage: 'Stage D · Grammar Challenge',
          level: 'Level 4 · Challenge',
          grammarTag: 'Multi-Clue Deduction',
          panel: 'mysteryTempleDetail',
          widget: {
            type: 'clueCard',
            title: 'Final Three Clues',
            lines: [
              '1. The compass needle points straight north.',
              '2. The carved sun arrow matches the torchlit archway.',
              '3. The broken bridge behind them is unsafe.'
            ]
          },
          scenario: 'Combine all three clues to predict the team\'s final move.',
          question: 'What are the explorers going to do now?',
          choices: [
            'They is going to stay outside until next year.',
            'They are going to walk north through the torchlit archway.',
            'They are going to walk back across the broken bridge.',
            'They aren\'t going to follow the compass any more.'
          ],
          correct: 1,
          explanation: 'All clues point north through the torchlit archway—and only one option uses correct grammar ("They are going to walk...").'
        }
      ]
    },
    island: {
      id: 'island',
      title: 'Survive the Island',
      subtitle: 'Tropical Survival Adventure',
      accent: 'island',
      heroPanel: 'surviveIslandScene',
      hook: 'Explore the coastline, pick vital survival gear and adapt your plan when storms hit.',
      badge: 'Tropical Blue & Green · 14 Challenges',
      finish: {
        panel: 'islandSettingDetail',
        headline: 'We are going to stay safe!',
        subline: 'The shelter is secure, the campfire is glowing and everyone worked together.',
        summaryItems: [
          'They collected fresh water from the waterfall, not the salty sea.',
          'They moved the shelter away from the rising tide before the storm.',
          'Tomorrow morning, they are going to signal a passing boat from the hill!'
        ]
      },
      questions: [
        {
          stage: 'Stage A · Explore the Island',
          level: 'Level 1 · Recognition',
          grammarTag: 'WH-question (Where) & Scene Clue',
          panel: 'surviveIslandScene',
          widget: {
            type: 'islandMap',
            zones: [
              {
                id: 'campsite',
                label: 'Campsite (flat grass)',
                kind: 'safe'
              },
              {
                id: 'beach',
                label: 'Beach (sandy shore)',
                kind: 'caution'
              },
              {
                id: 'waterfall',
                label: 'Waterfall (fresh water)',
                kind: 'water'
              },
              {
                id: 'jungle',
                label: 'Jungle (dense trees)',
                kind: 'forest'
              },
              {
                id: 'hill',
                label: 'Hill (high lookout)',
                kind: 'lookout'
              },
              {
                id: 'rocky',
                label: 'Rocky area (sharp cliffs)',
                kind: 'danger'
              }
            ]
          },
          scenario: 'After their small boat ran aground, the four teenagers are stranded on a tropical island. Look at where they are setting up the tent.',
          question: 'Where are they going to build their shelter?',
          choices: [
            'They are going to sleep underwater by the rocks.',
            'They are going to stay inside a shopping mall.',
            'They are going to build their shelter on the flat ground near the trees.',
            'They are going to build their shelter in the middle of the sea.'
          ],
          correct: 2,
          explanation: 'In the scene, they are pitching their canvas shelter on the grassy edge above the sandy beach near the palm trees.'
        },
        {
          stage: 'Stage A · Explore the Island',
          level: 'Level 2 · Understanding',
          grammarTag: 'WH-question & Logical Clue',
          panel: 'landscapeBackgroundPanel',
          scenario: 'Clue: Sea water is too salty to drink. Behind the bay, a tall waterfall flows down the green cliff.',
          question: 'Where are they going to look for fresh drinking water?',
          choices: [
            'They are going to hike to the waterfall.',
            'They are going to drink straight from the ocean.',
            'They are going to dig in the dry sand on the beach.',
            'They aren\'t going to drink anything for five days.'
          ],
          correct: 0,
          explanation: 'A waterfall provides fresh water, whereas ocean water is salty. "Are going to + hike" describes their plan.'
        },
        {
          stage: 'Stage A · Explore the Island',
          level: 'Level 2 · Understanding',
          grammarTag: 'Yes/No Question & Short Answer',
          panel: 'landscapeBackgroundPanel',
          scenario: 'Clue: The rocky area on the far headland is jagged, slippery and hit by strong waves. The grassy campsite is dry and sheltered.',
          question: 'Are they going to set up camp on the sharp rocks?',
          choices: ['Yes, they are.', 'No, it isn\'t.', 'No, they don\'t.', 'No, they aren\'t.'],
          correct: 3,
          explanation: 'Sharp, wave-hit rocks are unsafe, so the answer is negative: "No, they aren\'t."'
        },
        {
          stage: 'Stage B · Choose Your Equipment',
          level: 'Level 2 · Understanding',
          grammarTag: 'WH-question & Tool Purpose',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: [
              'waterBottle',
              'compass',
              'rope',
              'flashlight',
              'backpack',
              'firstAidKit',
              'tentRoll'
            ]
          },
          scenario: 'The thick island jungle has no signposts, and Maya wants to be sure she walks back south to the beach.',
          question: 'What is Maya going to use to find her way?',
          choices: [
            'She is going to use the water bottle.',
            'She is going to use the compass.',
            'She is going to use the first-aid kit.',
            'She is going to use the tent roll.'
          ],
          correct: 1,
          explanation: 'With "Maya" (she), use "is going to". A compass shows North, South, East and West.'
        },
        {
          stage: 'Stage B · Choose Your Equipment',
          level: 'Level 2 · Understanding',
          grammarTag: 'Equipment Choice & Affirmative',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: ['firstAidKit', 'flashlight', 'waterBottle', 'rope']
          },
          scenario: 'Clue: While gathering sticks near the jungle edge, Sam scratches his arm on a thorn bush.',
          question: 'Which item is Chloe going to open to clean and bandage Sam\'s scratch?',
          choices: [
            'She is going to open the first-aid kit.',
            'She is going to open the flashlight.',
            'She is going to open the binoculars.',
            'She isn\'t going to help him.'
          ],
          correct: 0,
          explanation: 'A first-aid kit contains plasters and bandages for treating cuts and scratches.'
        },
        {
          stage: 'Stage B · Choose Your Equipment',
          level: 'Level 3 · Application',
          grammarTag: 'Purpose & Base Verb',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: ['rope', 'tentRoll', 'backpack', 'waterBottle']
          },
          scenario: 'The sea breeze is getting stronger, and the wooden poles of the shelter need to be tied tightly to two tree trunks.',
          question: 'What are they going to tie the shelter poles with?',
          choices: [
            'They are going to tie them with the water bottle.',
            'They are going to tie them with the map.',
            'They are going to tying them with the rope.',
            'They are going to tie them with the rope.'
          ],
          correct: 3,
          explanation: 'Always use the base verb after "going to" ("going to tie", never "going to tying").'
        },
        {
          stage: 'Stage B · Choose Your Equipment',
          level: 'Level 3 · Application',
          grammarTag: 'Grammar Accuracy (We + going to)',
          panel: 'explorationItemsPanel',
          widget: {
            type: 'itemGrid',
            category: 'items',
            keys: ['waterBottle', 'backpack', 'flashlight', 'tentRoll']
          },
          scenario: 'Leo fills up from the waterfall stream so everyone has clean water for tomorrow\'s hike.',
          question: 'Choose the grammatically correct sentence:',
          choices: [
            'We are going carry fresh water in the water bottle.',
            'We going to carry fresh water in the water bottle.',
            'We are going to carry fresh water in the water bottle.',
            'We is going to carry fresh water in the water bottle.'
          ],
          correct: 2,
          explanation: '"We" requires "are", plus "going to" (with "to") + base verb "carry".'
        },
        {
          stage: 'Stage C · Make a Survival Plan',
          level: 'Level 3 · Application',
          grammarTag: 'Problem Solving (Storm)',
          panel: 'surviveIslandScene',
          scenario: 'Situation: Dark storm clouds are rolling across the sky and the tide is rising quickly over the lower beach.',
          question: 'What are they going to do?',
          choices: [
            'They aren\'t going to move their backpacks.',
            'They are going to move to higher, safer ground and secure the shelter.',
            'They are going to stay next to the waves on the wet sand.',
            'They are going to go swimming in the rough sea tonight.'
          ],
          correct: 1,
          explanation: 'Moving to higher ground protects both the group and their supplies from rising waves and wind.'
        },
        {
          stage: 'Stage C · Make a Survival Plan',
          level: 'Level 3 · Application',
          grammarTag: 'Negative Statement (Getting Dark)',
          panel: 'islandSettingDetail',
          scenario: 'Situation: The sun is setting behind the cliff and the thick jungle is becoming pitch-black.',
          question: 'What aren\'t they going to do tonight?',
          choices: [
            'They aren\'t going to stay near their campfire tonight.',
            'They aren\'t going to sleep inside the tent tonight.',
            'They aren\'t going to drink any clean water tonight.',
            'They aren\'t going to explore the dark jungle tonight.'
          ],
          correct: 3,
          explanation: 'Exploring a thick jungle in the dark is dangerous, so staying safely by the campfire is the smart plan.'
        },
        {
          stage: 'Stage C · Make a Survival Plan',
          level: 'Level 3 · Application',
          grammarTag: 'WH-question (Who)',
          panel: 'surviveIslandScene',
          scenario: 'Situation: Their snacks are running low and there is zero mobile signal on the beach. Look at the boy standing near the ridge with binoculars in the picture.',
          question: 'Who is going to watch the ocean for a rescue boat?',
          choices: [
            'Sam are going to watch the ocean all afternoon.',
            'Sam is going to climb the hill and watch the ocean with the binoculars.',
            'Nobody is going to look for a passing boat.',
            'They are going to call a helicopter with no signal.'
          ],
          correct: 1,
          explanation: '"Who is going to...?" asks about the person. Use singular "is" with "Sam".'
        },
        {
          stage: 'Stage C · Make a Survival Plan',
          level: 'Level 3 · Application',
          grammarTag: 'WH-question Structure',
          panel: 'islandSettingDetail',
          scenario: 'The friends want to ask about tomorrow\'s food plan around the campfire.',
          question: 'Which question is grammatically correct?',
          choices: [
            'What are we going to eat tomorrow?',
            'What we are going to eat tomorrow?',
            'What is we going to eat tomorrow?',
            'What are we going to eating tomorrow?'
          ],
          correct: 0,
          explanation: 'In WH-questions, "are" comes BEFORE the subject "we", and "eat" stays in the base form.'
        },
        {
          stage: 'Stage D · Unexpected Events',
          level: 'Level 4 · Challenge',
          grammarTag: 'Changing Plans (Yes/No + Contrast)',
          panel: 'islandSettingDetail',
          scenario: 'Unexpected Event: Earlier, they were going to sleep right on the open beach. Suddenly, heavy rain begins to fall this evening.',
          question: 'Are they going to sleep on the open beach now?',
          choices: [
            'No, she isn\'t. She is going to walk home.',
            'No, they aren\'t going sleep on the beach.',
            'No, they aren\'t. They are going to sleep inside the dry tent under the trees.',
            'Yes, they are. Heavy rain is comfortable on open sand.'
          ],
          correct: 2,
          explanation: 'Plans change when new weather arrives: "No, they aren\'t" + new plan "They are going to sleep inside the dry tent..."'
        },
        {
          stage: 'Stage D · Unexpected Events',
          level: 'Level 4 · Challenge',
          grammarTag: 'Error Correction (Is vs Are & Base Verb)',
          panel: 'explorerTeamHeader',
          widget: {
            type: 'brokenSentence',
            text: 'Are Leo going to collects dry firewood before the rain?'
          },
          scenario: 'Find and fix the grammar mistakes in the question above.',
          question: 'Choose the correct question:',
          choices: [
            'Is Leo going to collects dry firewood before the rain?',
            'Is Leo going to collect dry firewood before the rain?',
            'Are Leo going to collect dry firewood before the rain?',
            'Does Leo going to collect dry firewood before the rain?'
          ],
          correct: 1,
          explanation: '"Leo" is singular (he) → use "Is", not "Are" or "Does", and use the base verb "collect" (no -s).'
        },
        {
          stage: 'Stage D · Unexpected Events',
          level: 'Level 4 · Challenge',
          grammarTag: 'Word Order (Negative Statement)',
          panel: 'landscapeBackgroundPanel',
          widget: {
            type: 'wordTiles',
            tokens: ['AREN\'T', 'THEY', 'TO', 'STAY', 'ON', 'GOING', 'THE', 'ROCKS', '.']
          },
          scenario: 'Arrange the tiles to make a true negative sentence about their island plan.',
          question: 'Which sentence puts the words in the right order?',
          choices: [
            'They going aren\'t to stay on the rocks.',
            'Aren\'t they going to stay on the rocks.',
            'They aren\'t going stay on the rocks.',
            'They aren\'t going to stay on the rocks.'
          ],
          correct: 3,
          explanation: 'Negative statement order: Subject (They) + aren\'t + going to + base verb (stay) + on the rocks.'
        }
      ]
    },
    travel: {
      id: 'travel',
      title: 'The Travel Challenge',
      subtitle: 'International Trip Planner',
      accent: 'travel',
      heroPanel: 'travelChallengeScene',
      hook: 'Pick world destinations, read schedules and solve unexpected travel problems.',
      badge: 'Orange & Sky Blue · 14 Challenges',
      finish: {
        panel: 'travelFinish',
        headline: 'Your Trip Itinerary Is Ready!',
        subline: 'Discuss and summarise the whole adventure aloud using BE GOING TO:',
        prompts: [
          '"We are going to visit London, Paris and Rome next October."',
          '"We are going to travel by train and by aeroplane."',
          '"We aren\'t going to stay in a full hotel — we have a backup plan!"'
        ],
        trip: {
          title: 'October Adventure',
          days: '9 days',
          stops: [
            {
              city: 'london',
              name: 'London',
              note: 'Big Ben & bus tour'
            },
            {
              city: 'paris',
              name: 'Paris',
              note: 'Eiffel Tower & museums'
            },
            {
              city: 'rome',
              name: 'Rome',
              note: 'Colosseum & old streets'
            },
            {
              city: 'tokyo',
              name: 'Tokyo',
              note: 'Temples & local food'
            },
            {
              city: 'sydney',
              name: 'Sydney',
              note: 'Harbour & beach'
            }
          ],
          legs: [
            {
              date: '12 Oct',
              route: 'London → Paris',
              transport: 'train',
              modeLabel: 'Train (09:15)'
            },
            {
              date: '15 Oct',
              route: 'Paris → Rome',
              transport: 'plane',
              modeLabel: 'Aeroplane (14:30)'
            },
            {
              date: '19 Oct',
              route: 'Bay Tour',
              transport: 'ship',
              modeLabel: 'Harbour Ship (10:00)'
            }
          ]
        }
      },
      questions: [
        {
          stage: 'Stage A · Choose a Destination',
          level: 'Level 1 · Recognition',
          grammarTag: 'WH-question (Where) & Destination Clues',
          panel: 'travelChallengeScene',
          widget: {
            type: 'destinations',
            highlight: 'paris',
            cities: ['paris', 'tokyo', 'sydney', 'rome']
          },
          scenario: 'Look at the boarding pass clue: "Destination: PARIS (CDG) · Departs: Next Monday · Gate B14".',
          question: 'Where are the four friends going to travel next Monday?',
          choices: [
            'They are going to travel to Tokyo.',
            'They are going to travel to Sydney.',
            'They are going to stay at home.',
            'They are going to travel to Paris.'
          ],
          correct: 3,
          explanation: 'The boarding pass shows PARIS (CDG) for next Monday. "Where are...?" is answered with "They are going to travel to Paris."'
        },
        {
          stage: 'Stage A · Choose a Destination',
          level: 'Level 2 · Understanding',
          grammarTag: 'Affirmative & Negative Contrast',
          panel: 'travelChallengeScene',
          widget: {
            type: 'destinations',
            highlight: 'london',
            cities: ['london', 'tokyo', 'rome', 'sydney']
          },
          scenario: 'Travel Note: "In April, Maya is going to see Big Ben and take a red double-decker bus tour. She isn\'t going to fly to Tokyo this spring."',
          question: 'Which city is Maya going to visit in April?',
          choices: [
            'She isn\'t going to visit any city.',
            'She is going to visit London.',
            'She is going to visit Tokyo.',
            'She is going to visit Sydney.'
          ],
          correct: 1,
          explanation: 'Big Ben and red double-decker buses are in London! Notice the time expression "in April".'
        },
        {
          stage: 'Stage A · Choose a Destination',
          level: 'Level 2 · Understanding',
          grammarTag: 'Yes/No Question & Short Answer',
          panel: 'travelDocumentsPanel',
          widget: {
            type: 'itemGrid',
            category: 'travelItems',
            keys: ['passport', 'boardingPasses', 'luggageTag', 'camera']
          },
          scenario: 'Clue: Leo has packed his passport and international boarding passes inside his carry-on bag.',
          question: 'Is Leo going to travel abroad?',
          choices: ['Yes, he is.', 'No, he isn\'t.', 'Yes, they are.', 'Yes, he is going.'],
          correct: 0,
          explanation: 'Passports are needed for international trips. Short answers stop at the verb "to be": "Yes, he is." (Never "Yes, he is going.")'
        },
        {
          stage: 'Stage B · Plan the Journey',
          level: 'Level 2 · Understanding',
          grammarTag: 'WH-question (How) & Itinerary Reading',
          panel: 'airportTravelDetail',
          widget: {
            type: 'itinerary',
            activeRow: 0,
            rows: [
              {
                date: '12 Oct',
                route: 'London → Paris',
                transport: 'train',
                modeLabel: 'Train (09:15)',
                stay: 'River View Hotel'
              },
              {
                date: '15 Oct',
                route: 'Paris → Rome',
                transport: 'plane',
                modeLabel: 'Aeroplane (14:30)',
                stay: 'Piazza Inn'
              },
              {
                date: '19 Oct',
                route: 'Bay Tour',
                transport: 'ship',
                modeLabel: 'Harbour Ship (10:00)',
                stay: 'Fly home next week'
              }
            ]
          },
          scenario: 'Check the first row of the group\'s October travel itinerary.',
          question: 'How are they going to get from London to Paris?',
          choices: [
            'They are going to travel by bus.',
            'They are going to cycle there.',
            'They are going to travel by train.',
            'They are going to travel by ship.'
          ],
          correct: 2,
          explanation: 'The 12 October schedule lists Train (09:15) from London to Paris.'
        },
        {
          stage: 'Stage B · Plan the Journey',
          level: 'Level 2 · Understanding',
          grammarTag: 'WH-question (When) & Dates',
          panel: 'airportTravelDetail',
          widget: {
            type: 'itinerary',
            activeRow: 1,
            rows: [
              {
                date: '12 Oct',
                route: 'London → Paris',
                transport: 'train',
                modeLabel: 'Train (09:15)',
                stay: 'River View Hotel'
              },
              {
                date: '15 Oct',
                route: 'Paris → Rome',
                transport: 'plane',
                modeLabel: 'Aeroplane (14:30)',
                stay: 'Piazza Inn'
              },
              {
                date: '19 Oct',
                route: 'Bay Tour',
                transport: 'ship',
                modeLabel: 'Harbour Ship (10:00)',
                stay: 'Fly home next week'
              }
            ]
          },
          scenario: 'Check the second row of the travel itinerary carefully.',
          question: 'When are they going to fly from Paris to Rome?',
          choices: [
            'They aren\'t going to visit Rome.',
            'They are going to fly to Rome on 15 October.',
            'They are going to fly to Rome on 12 October.',
            'They are going to fly to Rome tomorrow night.'
          ],
          correct: 1,
          explanation: '"When" asks about time/date: the aeroplane from Paris to Rome departs on 15 October at 14:30.'
        },
        {
          stage: 'Stage B · Plan the Journey',
          level: 'Level 3 · Application',
          grammarTag: 'Negative & Accommodation',
          panel: 'airportTravelDetail',
          widget: {
            type: 'itinerary',
            activeRow: 1,
            rows: [
              {
                date: '12 Oct',
                route: 'London → Paris',
                transport: 'train',
                modeLabel: 'Train (09:15)',
                stay: 'River View Hotel'
              },
              {
                date: '15 Oct',
                route: 'Paris → Rome',
                transport: 'plane',
                modeLabel: 'Aeroplane (14:30)',
                stay: 'Piazza Inn'
              },
              {
                date: '19 Oct',
                route: 'Bay Tour',
                transport: 'ship',
                modeLabel: 'Harbour Ship (10:00)',
                stay: 'Fly home next week'
              }
            ]
          },
          scenario: 'Look at the accommodation column in the itinerary for Paris and Rome.',
          question: 'Are they going to stay at River View Hotel in Rome?',
          choices: [
            'Yes, they are. They are going to stay there in Rome.',
            'No, they isn\'t. They are going to stay on the ship.',
            'Yes, they are going to sleep at the airport.',
            'No, they aren\'t. They are going to stay at Piazza Inn.'
          ],
          correct: 3,
          explanation: 'River View Hotel is in Paris. In Rome, they are going to stay at Piazza Inn.'
        },
        {
          stage: 'Stage B · Plan the Journey',
          level: 'Level 3 · Application',
          grammarTag: 'Travel Items & Purpose',
          panel: 'travelDocumentsPanel',
          widget: {
            type: 'itemGrid',
            category: 'travelItems',
            keys: ['luggageTag', 'wallet', 'sunglasses', 'toiletryPouch']
          },
          scenario: 'Chloe wants to write her name and phone number on her suitcase handle before checking it in at the airport.',
          question: 'Which item is Chloe going to attach to her suitcase?',
          choices: [
            'She is going to attach the wallet.',
            'She is going to attach the toiletry pouch.',
            'She is going to attach the luggage tag.',
            'She is going to attach the sunglasses.'
          ],
          correct: 2,
          explanation: 'A luggage tag carries contact details so a suitcase can be returned if delayed.'
        },
        {
          stage: 'Stage C · Plan Activities',
          level: 'Level 2 · Understanding',
          grammarTag: 'Activities & Logical Reading',
          panel: 'travelChallengeScene',
          widget: {
            type: 'destinations',
            highlight: 'tokyo',
            cities: ['paris', 'tokyo', 'rome', 'sydney']
          },
          scenario: 'Next year, Sam and Leo are going to visit Tokyo. Sam wants to see historic temples and try local ramen, and neither boy wants to sit on a beach.',
          question: 'What are Sam and Leo going to do in Tokyo?',
          choices: [
            'They are going to visit a temple and try local food.',
            'They are going to climb the Eiffel Tower.',
            'They are going to go to the beach in Sydney.',
            'They aren\'t going to try any Japanese food.'
          ],
          correct: 0,
          explanation: 'Visiting a temple and trying local food directly match Tokyo and the boys\' plans.'
        },
        {
          stage: 'Stage C · Plan Activities',
          level: 'Level 3 · Application',
          grammarTag: 'Negative Statement (Isn\'t going to)',
          panel: 'travelChallengeScene',
          widget: {
            type: 'destinations',
            highlight: 'sydney',
            cities: ['paris', 'london', 'rome', 'sydney']
          },
          scenario: 'Holiday Plan: "In Sydney this weekend, Maya is going to visit the harbour and go to the beach, because it\'s sunny. She wants to stay outdoors."',
          question: 'Which sentence is true about Maya\'s weekend?',
          choices: [
            'She is going to visit the Colosseum in Sydney.',
            'She aren\'t going to visit the harbour.',
            'She is going to visits the beach tomorrow.',
            'She isn\'t going to spend the day inside a museum.'
          ],
          correct: 3,
          explanation: 'Because Maya plans to stay outdoors at the harbour and beach, "She isn\'t going to spend the day inside a museum" is true and grammatically correct.'
        },
        {
          stage: 'Stage C · Plan Activities',
          level: 'Level 3 · Application',
          grammarTag: 'WH-question (Who) & Agreement',
          panel: 'explorerTeamHeader',
          scenario: 'Note: The four teenagers are flying into London next week, and Uncle Dan lives near Heathrow Airport and has offered to pick them up.',
          question: 'Who is going to meet them at the airport?',
          choices: [
            'Uncle Dan is going to meet them at the airport.',
            'Nobody is going to meet them at the airport.',
            'Uncle Dan are going to meet them next week.',
            'They are going to meet Uncle Dan in Tokyo.'
          ],
          correct: 0,
          explanation: '"Uncle Dan" is singular, so use "is going to meet" (never "are").'
        },
        {
          stage: 'Stage D · Travel Problems',
          level: 'Level 4 · Challenge',
          grammarTag: 'Problem Solving (Cancelled Flight)',
          panel: 'airportTravelDetail',
          widget: {
            type: 'clueCard',
            title: 'Airport Alert',
            lines: [
              'Departure Board: FLIGHT 402 — CANCELLED',
              'Customer Service Desk: Gate A1 (Open Now)'
            ]
          },
          scenario: 'Problem: Their afternoon flight is suddenly cancelled on the departure screen!',
          question: 'What are they going to do?',
          choices: [
            'They are going to throw their boarding passes in the bin and give up.',
            'They are going to swim across the ocean instead.',
            'They are going to go to the airline desk to book the next available flight.',
            'They are going to walk onto the runway and look for a plane.'
          ],
          correct: 2,
          explanation: 'When a flight is cancelled, speaking to the airline customer service desk to rebook is the practical solution.'
        },
        {
          stage: 'Stage D · Travel Problems',
          level: 'Level 4 · Challenge',
          grammarTag: 'Problem Solving (Closed Museum & Weather)',
          panel: 'directionSignsPanel',
          widget: {
            type: 'clueCard',
            title: 'City Notice & Weather',
            lines: [
              'Museum Sign: CLOSED TODAY — REOPENS TOMORROW AT 9:00 AM',
              'Forecast: Sunny today · Heavy rain tomorrow'
            ]
          },
          scenario: 'Problem: Today is sunny, the museum is closed today, and heavy rain is going to fall tomorrow.',
          question: 'What is the smartest plan for today and tomorrow?',
          choices: [
            'They aren\'t going to visit the museum tomorrow even though it is open.',
            'They are going to explore the city streets today, and visit the indoor museum tomorrow.',
            'They are going to climb over the locked museum gate today.',
            'They are going to have an outdoor picnic in tomorrow\'s heavy rain.'
          ],
          correct: 1,
          explanation: 'Enjoying outdoor city walking in today\'s sun and saving the indoor museum for tomorrow\'s rain solves both problems!'
        },
        {
          stage: 'Stage D · Travel Problems',
          level: 'Level 4 · Challenge',
          grammarTag: 'Error Correction (WH-question Word Order)',
          panel: 'airportTravelDetail',
          widget: {
            type: 'brokenSentence',
            text: 'Where they are going to stay if the hotel is full?'
          },
          scenario: 'Find and fix the word-order mistake in this question.',
          question: 'Choose the grammatically correct question:',
          choices: [
            'Where are they going to stay if the hotel is full?',
            'Where is they going to stay if the hotel is full?',
            'Where are they going stay if the hotel is full?',
            'Where they going to stay if the hotel is full?'
          ],
          correct: 0,
          explanation: 'In a WH-question, "are" must come before "they": "Where are they going to stay...?"'
        },
        {
          stage: 'Stage D · Travel Problems',
          level: 'Level 4 · Challenge',
          grammarTag: '1st Person (I am / Am I) & Lost Ticket',
          panel: 'travelDocumentsPanel',
          widget: {
            type: 'wordTiles',
            tokens: ['WHAT', 'AM', 'I', 'GOING', 'TO', 'DO', 'NOW', '?']
          },
          scenario: 'Problem: Leo checks his wallet and realises he has lost his train ticket five minutes before departure! He asks himself, and then makes a plan.',
          question: 'Which pair uses "am going to" and solves the problem sensibly?',
          choices: [
            '"What am I going do now?" — "I am not going to travel ever again."',
            '"What are I going to do now?" — "I going to run after the train."',
            '"What am I going to do now?" — "I am going to buy a new ticket at the ticket office."',
            '"What I am going to do now?" — "I is going to hide under a seat."'
          ],
          correct: 2,
          explanation: '"I" always takes "am" ("What am I going to do?" / "I am going to buy..."), and buying a replacement ticket solves the problem.'
        }
      ]
    }
  };

  global.GOING_TO_DATA = {
    order: ['mystery', 'island', 'travel'],
    games: GOING_TO_GAMES
  };
})(window);
