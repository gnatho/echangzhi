/**
 * Central Asset Manifest for Super Minds 5 · Page 35 (Be Going To)
 * -----------------------------------------------------------------
 * All image paths are relative to books/sm5-p35/index.html for GitHub Pages
 * and offline Service Worker compatibility.
 *
 * To swap any illustration for a higher-resolution version later, replace the
 * PNG file on disk or update the `src` field here without touching game code.
 */
(function (global) {
  'use strict';

  var BASE = '../../assets/images/going-to/';

  var MANIFEST = {
    panels: {
      mysteryMissionScene: {
        src: BASE + 'mystery-mission-scene.png',
        width: 608,
        height: 419,
        alt: 'Four teenage explorers walking across a stone bridge towards an ancient jungle temple'
      },
      surviveIslandScene: {
        src: BASE + 'survive-the-island-scene.png',
        width: 615,
        height: 424,
        alt: 'Four teenagers setting up a shelter, lighting a campfire and scanning the sea on a tropical island'
      },
      travelChallengeScene: {
        src: BASE + 'travel-challenge-scene.png',
        width: 614,
        height: 424,
        alt: 'Four teenagers pulling suitcases through a modern airport terminal with departure boards'
      },
      explorerTeamHeader: {
        src: BASE + 'explorer-team-header.png',
        width: 452,
        height: 305,
        alt: 'The four teenage explorers standing together with backpacks: Leo, Sam, Maya and Chloe'
      },
      mysteryTempleDetail: {
        src: BASE + 'mystery-temple-detail.png',
        width: 452,
        height: 305,
        alt: 'Ancient stone jungle temple entrance lit by two glowing torches'
      },
      islandSettingDetail: {
        src: BASE + 'island-setting-detail.png',
        width: 451,
        height: 305,
        alt: 'Completed island camp with a canvas tent and warm campfire beside palm trees and a bay'
      },
      airportTravelDetail: {
        src: BASE + 'airport-travel-detail.png',
        width: 452,
        height: 305,
        alt: 'Airport security check-in area with suitcases on a conveyor belt and planes outside'
      },
      explorationItemsPanel: {
        src: BASE + 'exploration-items-panel.png',
        width: 452,
        height: 280,
        alt: 'Collection of nine expedition tools: compass, flashlight, map, backpack, rope, binoculars, water bottle, first-aid kit and tent roll'
      },
      travelDocumentsPanel: {
        src: BASE + 'travel-documents-panel.png',
        width: 453,
        height: 280,
        alt: 'Collection of travel items: passport, boarding passes, luggage tag, camera, wallet, sunglasses and toiletry pouch'
      },
      directionSignsPanel: {
        src: BASE + 'direction-signs-panel.png',
        width: 451,
        height: 279,
        alt: 'Wooden signpost in a jungle with four directional arrows carved with compass, mountain, water and sun icons'
      },
      landscapeBackgroundPanel: {
        src: BASE + 'landscape-background-panel.png',
        width: 452,
        height: 275,
        alt: 'Scenic tropical island coastline with sandy cove, green cliffs and calm ocean water'
      },
      // Optional high-res swap slot for the Travel Challenge trip-summary finale.
      // Currently null: the finish screen builds a boarding-pass style trip board.
      travelFinish: null,
      // Optional high-res swap slot for the Mystery Mission treasure ending.
      // Currently reuses mysteryTempleDetail paired with an inline SVG treasure reveal badge.
      mysteryTreasureReveal: {
        src: BASE + 'mystery-temple-detail.png',
        width: 452,
        height: 305,
        alt: 'Torchlit temple doorway hiding the ancient treasure'
      }
    },

    items: {
      compass: {
        src: BASE + 'items/compass.png',
        width: 72,
        height: 100,
        label: 'Compass',
        alt: 'Pocket compass'
      },
      flashlight: {
        src: BASE + 'items/flashlight.png',
        width: 47,
        height: 123,
        label: 'Flashlight',
        alt: 'Metal flashlight'
      },
      map: {
        src: BASE + 'items/map.png',
        width: 152,
        height: 132,
        label: 'Map',
        alt: 'Folded island and jungle map'
      },
      backpack: {
        src: BASE + 'items/backpack.png',
        width: 119,
        height: 155,
        label: 'Backpack',
        alt: 'Tan expedition backpack'
      },
      rope: {
        src: BASE + 'items/rope.png',
        width: 71,
        height: 141,
        label: 'Rope',
        alt: 'Coiled climbing rope'
      },
      binoculars: {
        src: BASE + 'items/binoculars.png',
        width: 102,
        height: 103,
        label: 'Binoculars',
        alt: 'Pair of binoculars'
      },
      waterBottle: {
        src: BASE + 'items/water-bottle.png',
        width: 46,
        height: 120,
        label: 'Water bottle',
        alt: 'Metal water bottle'
      },
      firstAidKit: {
        src: BASE + 'items/first-aid-kit.png',
        width: 80,
        height: 81,
        label: 'First-aid kit',
        alt: 'Red first-aid kit with white cross'
      },
      tentRoll: {
        src: BASE + 'items/tent-roll.png',
        width: 138,
        height: 94,
        label: 'Tent roll',
        alt: 'Rolled canvas tent'
      }
    },

    travelItems: {
      passport: {
        src: BASE + 'travel-items/passport.png',
        width: 114,
        height: 144,
        label: 'Passport',
        alt: 'Travel passport'
      },
      boardingPasses: {
        src: BASE + 'travel-items/boarding-passes.png',
        width: 170,
        height: 115,
        label: 'Boarding passes',
        alt: 'Two airline boarding passes'
      },
      luggageTag: {
        src: BASE + 'travel-items/luggage-tag.png',
        width: 132,
        height: 88,
        label: 'Luggage tag',
        alt: 'Leather luggage tag'
      },
      camera: {
        src: BASE + 'travel-items/camera.png',
        width: 113,
        height: 78,
        label: 'Camera',
        alt: 'Digital travel camera'
      },
      wallet: {
        src: BASE + 'travel-items/wallet.png',
        width: 152,
        height: 136,
        label: 'Wallet',
        alt: 'Brown wallet with banknotes and cards'
      },
      sunglasses: {
        src: BASE + 'travel-items/sunglasses.png',
        width: 125,
        height: 51,
        label: 'Sunglasses',
        alt: 'Dark sunglasses'
      },
      toiletryPouch: {
        src: BASE + 'travel-items/toiletry-pouch.png',
        width: 129,
        height: 91,
        label: 'Toiletry pouch',
        alt: 'Clear zip pouch with toiletries'
      }
    },

    // Optional future photo/illustration slots for Travel Challenge destinations
    destinations: {
      paris: null,
      london: null,
      tokyo: null,
      rome: null,
      sydney: null
    }
  };

  function getAsset(category, key) {
    var group = MANIFEST[category];
    return group && group[key] ? group[key] : null;
  }

  function createAssetImage(category, key, className) {
    var meta = getAsset(category, key);
    if (!meta) return null;
    var img = document.createElement('img');
    img.src = meta.src;
    img.alt = meta.alt || '';
    if (meta.width && meta.height) {
      img.width = meta.width;
      img.height = meta.height;
    }
    img.decoding = 'async';
    img.draggable = false;
    if (className) img.className = className;
    return img;
  }

  global.GOING_TO_ASSETS = {
    manifest: MANIFEST,
    get: getAsset,
    createImage: createAssetImage
  };
})(window);
