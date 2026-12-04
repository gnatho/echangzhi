(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DuelAvatars = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Original child-friendly cartoon arcade mascots for Player 1 (Bolt) & Player 2 (Blaze).
   * Supports moods: 'idle' | 'attack' | 'hit' | 'oops' | 'combo' | 'win'
   */
  function getAvatarSVG(playerId, mood) {
    var m = mood || 'idle';
    if (playerId === 1) {
      return renderBolt(m);
    }
    return renderBlaze(m);
  }

  function renderEyesAndMouth(mood, accentColor) {
    if (mood === 'hit' || mood === 'oops') {
      return (
        '<path d="M29 44 L37 49 L29 54" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M63 44 L55 49 L63 54" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="46" cy="61" rx="5.5" ry="4" fill="#1e293b"/>'
      );
    }
    if (mood === 'attack' || mood === 'combo') {
      return (
        '<path d="M27 42 L39 46" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M65 42 L53 46" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="34" cy="50" r="4.8" fill="#1e293b"/>' +
        '<circle cx="58" cy="50" r="4.8" fill="#1e293b"/>' +
        '<circle cx="35.5" cy="48.5" r="1.6" fill="#ffffff"/>' +
        '<circle cx="59.5" cy="48.5" r="1.6" fill="#ffffff"/>' +
        '<path d="M37 59 Q46 68 55 59 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>'
      );
    }
    if (mood === 'win') {
      return (
        '<path d="M28 49 Q34 42 40 49" fill="none" stroke="#1e293b" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M52 49 Q58 42 64 49" fill="none" stroke="#1e293b" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M36 58 Q46 69 56 58 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>' +
        '<circle cx="26" cy="56" r="4" fill="' + accentColor + '" opacity="0.45"/>' +
        '<circle cx="66" cy="56" r="4" fill="' + accentColor + '" opacity="0.45"/>'
      );
    }
    // idle
    return (
      '<circle cx="34" cy="49" r="5" fill="#1e293b"/>' +
      '<circle cx="58" cy="49" r="5" fill="#1e293b"/>' +
      '<circle cx="35.7" cy="47.3" r="1.8" fill="#ffffff"/>' +
      '<circle cx="59.7" cy="47.3" r="1.8" fill="#ffffff"/>' +
      '<path d="M38 59 Q46 65 54 59" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="27" cy="55" r="3.5" fill="' + accentColor + '" opacity="0.35"/>' +
      '<circle cx="65" cy="55" r="3.5" fill="' + accentColor + '" opacity="0.35"/>'
    );
  }

  function renderBolt(mood) {
    var aura = mood === 'combo'
      ? '<circle cx="46" cy="50" r="42" fill="none" stroke="#facc15" stroke-width="4" stroke-dasharray="10 6"/>'
      : '';
    return (
      '<svg viewBox="0 0 92 92" width="100%" height="100%" aria-hidden="true">' +
      aura +
      // Helmet / ears
      '<circle cx="17" cy="50" r="9" fill="#0284c7" stroke="#0f172a" stroke-width="3"/>' +
      '<circle cx="75" cy="50" r="9" fill="#0284c7" stroke="#0f172a" stroke-width="3"/>' +
      // Head dome
      '<rect x="19" y="22" width="54" height="52" rx="24" fill="#38bdf8" stroke="#0f172a" stroke-width="3.2"/>' +
      // Lightning crest
      '<polygon points="48,6 38,24 47,24 42,35 58,20 49,20" fill="#fde047" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>' +
      // Face plate
      '<rect x="23" y="34" width="46" height="35" rx="16" fill="#fef9c3" stroke="#0f172a" stroke-width="2.6"/>' +
      renderEyesAndMouth(mood, '#f43f5e') +
      // Scarf / collar
      '<path d="M27 72 Q46 82 65 72 L62 82 Q46 88 30 82 Z" fill="#2563eb" stroke="#0f172a" stroke-width="2.6"/>' +
      '</svg>'
    );
  }

  function renderBlaze(mood) {
    var aura = mood === 'combo'
      ? '<circle cx="46" cy="50" r="42" fill="none" stroke="#facc15" stroke-width="4" stroke-dasharray="10 6"/>'
      : '';
    return (
      '<svg viewBox="0 0 92 92" width="100%" height="100%" aria-hidden="true">' +
      aura +
      // Fox/flame ears
      '<polygon points="20,34 15,10 38,24" fill="#ea580c" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon points="72,34 77,10 54,24" fill="#ea580c" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon points="23,30 20,16 34,25" fill="#fde047"/>' +
      '<polygon points="69,30 72,16 58,25" fill="#fde047"/>' +
      // Head
      '<rect x="19" y="24" width="54" height="50" rx="23" fill="#fb923c" stroke="#0f172a" stroke-width="3.2"/>' +
      // Flame hair tuft
      '<path d="M40 24 Q46 8 54 22 Q58 14 57 25 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>' +
      // Face mask
      '<rect x="23" y="35" width="46" height="34" rx="16" fill="#fff7ed" stroke="#0f172a" stroke-width="2.6"/>' +
      renderEyesAndMouth(mood, '#f97316') +
      // Bandana / collar
      '<path d="M27 72 Q46 82 65 72 L62 82 Q46 88 30 82 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.6"/>' +
      '</svg>'
    );
  }

  return {
    getAvatarSVG: getAvatarSVG
  };
}));
