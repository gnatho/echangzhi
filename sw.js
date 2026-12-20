/* Phonics Game Service Worker — offline support */
const VERSION = '1.3.24';
const PRECACHE = 'phonics-precache-' + VERSION;
const RUNTIME  = 'phonics-runtime-' + VERSION;
const AUDIO    = 'phonics-audio-' + VERSION;
const AUDIO_CACHE_MAX = 80;

const PRECACHE_URLS = [
  'index.html',
  'final.html',
  'phonics.html',
  'phonics2.html',
  'phonics2.css',
  'phonics2.js',
  'wheel.html',
  'bottle.html',
  'audio.html',
  'styles.css',
  'static/performance.css',
  'static/fonts/castledown.woff2',
  'static/imgs/phonics2/desk.jpg',
  'static/imgs/phonics2/paper.jpg',
  'script.js',
  'data.js',
  'data/students.js',
  'version-display.js',
  'manifest.json',
  'static/imgs/icon.svg',
  'static/imgs/icon-maskable.svg',
  'books/index.html',
  'games/index.html',
  'games/jobs/index.html',
  'games/jobs/style.css',
  'games/jobs/characters.js',
  'games/jobs/jobs.js',
  'assets/jobs/characters_24.png',
  'assets/jobs/firefighter-male-1.png',
  'assets/jobs/firefighter-male-2.png',
  'assets/jobs/firefighter-female-1.png',
  'assets/jobs/firefighter-female-2.png',
  'assets/jobs/doctor-male-1.png',
  'assets/jobs/doctor-male-2.png',
  'assets/jobs/doctor-female-1.png',
  'assets/jobs/doctor-female-2.png',
  'assets/jobs/police-officer-male-1.png',
  'assets/jobs/police-officer-male-2.png',
  'assets/jobs/police-officer-female-1.png',
  'assets/jobs/police-officer-female-2.png',
  'assets/jobs/teacher-male-1.png',
  'assets/jobs/teacher-male-2.png',
  'assets/jobs/teacher-female-1.png',
  'assets/jobs/teacher-female-2.png',
  'assets/jobs/gardener-male-1.png',
  'assets/jobs/gardener-male-2.png',
  'assets/jobs/gardener-female-1.png',
  'assets/jobs/gardener-female-2.png',
  'assets/jobs/vet-male-1.png',
  'assets/jobs/vet-male-2.png',
  'assets/jobs/vet-female-1.png',
  'assets/jobs/vet-female-2.png',
  'games/favourite-place/index.html',
  'games/favourite-place/style.css',
  'games/favourite-place/game.js',
  'games/predictions/index.html',
  'games/predictions/style.css',
  'games/predictions/game.js',
  'games/comparatives/index.html',
  'games/comparatives/comparatives.css',
  'games/comparatives/data.js',
  'games/comparatives/comparatives.js',
  'books/sm2-p32/index.html',
  'books/sm2-p32/images/panel-1.jpg',
  'books/sm2-p32/images/panel-2.jpg',
  'books/sm2-p32/images/panel-3.jpg',
  'books/sm2-p32/images/panel-4.jpg',
  'books/sm2-p32/images/panel-5.jpg',
  'books/sm2-p32/images/panel-6.jpg',
  'books/sm2-p47/index.html',
  'books/sm2-p47/food-common.css',
  'books/sm2-p47/food-data.js',
  'books/sm2-p47/picnic.html',
  'books/sm2-p47/picnic.css',
  'books/sm2-p47/picnic.js',
  'books/sm2-p47/articles.html',
  'books/sm2-p47/articles.css',
  'books/sm2-p47/articles.js',
  'assets/food/food-spritesheet.png',
  'books/sm5-p35/index.html',
  'books/sm5-p35/play.html',
  'books/sm5-p35/going-common.css',
  'books/sm5-p35/going-hub.css',
  'books/sm5-p35/going-play.css',
  'books/sm5-p35/goingToAssets.js',
  'books/sm5-p35/going-to-data.js',
  'books/sm5-p35/going-to-engine.js',
  'assets/images/going-to/mystery-mission-scene.png',
  'assets/images/going-to/survive-the-island-scene.png',
  'assets/images/going-to/travel-challenge-scene.png',
  'assets/images/going-to/explorer-team-header.png',
  'assets/images/going-to/mystery-temple-detail.png',
  'assets/images/going-to/island-setting-detail.png',
  'assets/images/going-to/airport-travel-detail.png',
  'assets/images/going-to/exploration-items-panel.png',
  'assets/images/going-to/travel-documents-panel.png',
  'assets/images/going-to/direction-signs-panel.png',
  'assets/images/going-to/landscape-background-panel.png',
  'assets/images/going-to/items/backpack.png',
  'assets/images/going-to/items/binoculars.png',
  'assets/images/going-to/items/compass.png',
  'assets/images/going-to/items/first-aid-kit.png',
  'assets/images/going-to/items/flashlight.png',
  'assets/images/going-to/items/map.png',
  'assets/images/going-to/items/rope.png',
  'assets/images/going-to/items/tent-roll.png',
  'assets/images/going-to/items/water-bottle.png',
  'assets/images/going-to/travel-items/boarding-passes.png',
  'assets/images/going-to/travel-items/camera.png',
  'assets/images/going-to/travel-items/luggage-tag.png',
  'assets/images/going-to/travel-items/passport.png',
  'assets/images/going-to/travel-items/sunglasses.png',
  'assets/images/going-to/travel-items/toiletry-pouch.png',
  'assets/images/going-to/travel-items/wallet.png',
  'books/sm6-p35/index.html',
  'books/sm6-p35/css/styles.css',
  'books/sm6-p35/js/audio.js',
  'books/sm6-p35/js/data.js',
  'books/sm6-p35/js/app.js',
  'books/sm6-p35/assets/images/treehouse.svg',
  'books/sm6-p35/assets/images/school.svg',
  'books/sm6-p35/assets/images/bakery.svg',
  'books/sm6-p35/assets/images/pyramid.svg',
  'books/sm6-p35/assets/images/garage.svg',
  'books/sm6-p37/index.html',
  'books/sm6-p37/play.html',
  'books/sm6-p37/gallery.html',
  'books/sm6-p37/css/styles.css',
  'books/sm6-p37/js/config.js',
  'books/sm6-p37/js/audio.js',
  'books/sm6-p37/js/students.js',
  'books/sm6-p37/js/svgs.js',
  'books/sm6-p37/js/data.js',
  'books/sm6-p37/js/app.js',
  'books/sm6-p37/js/game-blind-point.js',
  'books/sm6-p37/js/game-save-jungle.js',
  'books/sm6-p37/js/game-memory-match.js',
  'games/town/index.html',
  'games/town/town.js',
  'games/town/town.css',
  'games/town/data/audio/train-station.mp3',
  'games/town/data/audio/hospital.mp3',
  'games/town/data/audio/movie-theater.mp3',
  'games/town/data/audio/playground.mp3',
  'games/town/data/audio/cafe.mp3',
  'games/town/data/audio/store.mp3',
  'games/town/data/audio/bus-stop.mp3',
  'games/town/data/audio/park.mp3',
  'games/town/data/audio/school.mp3',
  'games/town/data/audio/swimming-pool.mp3',
  'games/town-quest/index.html',
  'games/town-quest/style.css',
  'games/town-quest/data.js',
  'games/town-quest/town.js',
  'games/town-quest/game.js',
  'reading_explorer/index.html',
  'reading_explorer/reading-explorer.css',
  'reading_explorer/level-1/index.html',
  'reading_explorer/level-1/unit-1b/index.html',
  'reading_explorer/level-2/index.html',
  'reading_explorer/level-3/index.html',
  'reading_explorer/level-4/index.html',
  'reading_explorer/level-5/index.html',
  'reading_explorer/level-3/unit-12a/index.html',
  'reading_explorer/level-4/unit-1a/index.html',
  'uni.html',
  'extras/uni/index.html',
  'extras/uni/uni.css',
  'extras/uni/pairs.html',
  'extras/uni/countdown.html',
  'extras/uni/countdown.js',
  'extras/uni/story-exam.html',
  'extras/uni/story-exam.css',
  'extras/uni/story-exam.js',
  'extras/uni/story-list.js',
  'extras/uni/story-images/story-01.jpg',
  'extras/uni/story-images/story-02.jpg',
  'extras/uni/story-images/story-03.jpg',
  'extras/uni/story-images/story-04.jpg',
  'extras/uni/story-images/story-05.jpg',
  'extras/uni/story-images/story-06.jpg',
  'extras/uni/story-images/story-07.jpg',
  'extras/uni/story-images/story-08.jpg',
  'extras/uni/story-images/story-09.jpg',
  'extras/uni/story-images/story-10.jpg',
  'extras/uni/story-images/story-11.jpg',
  'extras/uni/story-images/story-12.jpg',
  'extras/uni/story-images/story-13.jpg',
  'extras/uni/story-images/story-14.jpg',
  'extras/uni/story-images/story-15.jpg',
  'extras/uni/story-images/story-16.jpg',
  'extras/uni/story-images/story-17.jpg',
  'extras/uni/story-images/story-18.jpg',
  'extras/uni/story-images/story-19.jpg',
  'extras/uni/story-images/story-20.jpg',
  'extras/uni/story-images/story-21.jpg',
  'extras/uni/story-images/story-22.jpg',
  'extras/uni/story-images/story-23.jpg',
  'extras/uni/story-images/story-24.jpg',
  'extras/uni/story-images/story-25.jpg',
  'extras/uni/story-images/story-26.jpg',
  'extras/uni/story-images/story-27.jpg',
  'extras/uni/story-images/story-28.jpg',
  'extras/uni/story-images/story-29.jpg',
  'extras/uni/story-images/story-30.jpg',
  'extras/uni/story-images/story-31.jpg',
  'extras/uni/story-images/story-32.jpg',
  'extras/uni/story-images/story-33.jpg',
  'extras/uni/story-images/story-34.jpg',
  'extras/uni/story-images/story-35.jpg',
  'extras/uni/story-images/story-36.jpg',
  'extras/uni/story-images/story-37.jpg',
  'extras/uni/story-images/story-38.jpg',
  'extras/uni/story-images/story-39.jpg',
  'extras/uni/story-images/story-40.jpg',
  'extras/uni/story-images/story-41.jpg',
  'extras/uni/story-images/story-42.jpg',
  'extras/uni/story-images/story-43.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PRECACHE).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) =>
            k !== PRECACHE && k !== RUNTIME && k !== AUDIO &&
            k !== 'Vosklet' && !k.startsWith('speak-shell-')
          )
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function trimCache(cache, max) {
  cache.keys().then((keys) => {
    for (let i = 0; keys.length - i > max; i++) {
      cache.delete(keys[i]);
    }
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // HTML navigations: network-first, fall back to cache, then the app shell.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached || caches.match('index.html'))
        )
    );
    return;
  }

  // External audio (R2 CDN etc.): cache-first so played tracks work offline.
  if (req.destination === 'audio' || /\.(?:mp3|wav|ogg|m4a|aac)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(AUDIO).then((cache) =>
        cache.match(req).then((cached) => cached || caches.match(req)).then((cached) => {
          const network = fetch(req)
            .then((res) => {
              if (res && (res.status === 200 || res.type === 'opaque')) {
                cache.put(req, res.clone())
                  .then(() => trimCache(cache, AUDIO_CACHE_MAX))
                  .catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
    return;
  }

  // Same-origin assets (CSS/JS/images/fonts): stale-while-revalidate.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(RUNTIME).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Other cross-origin (e.g. remote images): stale-while-revalidate, allow opaque.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(RUNTIME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
