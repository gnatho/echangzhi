/* ==========================================================================
   js/config.js — Unit Configuration (Offline-First)
   Match pattern from other Super Minds book pages (/books/sm6-p35/ -> /books/sm6-p37/).
   Keep apiBase = null for 100% offline play; optionally wire to a VPS later.
   ========================================================================== */
window.UNIT_CONFIG = {
  unitId: 'sm6-p37',
  bookLabel: 'Super Minds 6 • Unit 3 • Page 37',
  topicTitle: 'a lot of / lots of / a few / a little',
  maxStudents: 60,
  storagePrefix: 'sm6_p37_',
  // Leave null for offline/tablet standalone mode.
  // If syncing later to a multi-unit backend: set e.g. 'https://your-vps.example'
  apiBase: null,
  games: [
    {
      id: 'blind-point',
      title: 'Blind Point & Race',
      subtitle: 'Digital Upgrade of Activity 3',
      tag: 'Spin • Speak • Beat the Clock',
      color: '#1ea866',
      accent: '#d8f5e7'
    },
    {
      id: 'save-jungle',
      title: 'Save the Jungle!',
      subtitle: 'Countable & Uncountable Sorter',
      tag: 'Sort • Regrow 10 Trees • Chant',
      color: '#2388d9',
      accent: '#dceefc'
    },
    {
      id: 'memory-match',
      title: 'Memory Match',
      subtitle: 'Big vs. Small Pairs',
      tag: 'Flip • Pair • Lock the Sentence',
      color: '#e59219',
      accent: '#fdf0d5'
    }
  ]
};
