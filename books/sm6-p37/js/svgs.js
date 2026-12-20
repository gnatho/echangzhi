/* ==========================================================================
   js/svgs.js — Bespoke Illustrated SVG Library (16 Pairs = 32 Scenes)
   ViewBox: 280 x 210 (4:3 ratio) — Rich storybook vector art, zero external files.
   Every rendered SVG gets a unique ID prefix so gradients/clips NEVER collide
   even when the same scene appears multiple times on screen.
   ========================================================================== */

(function (global) {
  'use strict';

  let _uidCounter = 0;

  function uniqueify(svgStr) {
    const pfx = 'sg' + (++_uidCounter) + '_';
    const ids = new Set();
    svgStr.replace(/\bid="([^"]+)"/g, (_, id) => { ids.add(id); return ''; });
    if (ids.size === 0) return svgStr;
    let out = svgStr;
    ids.forEach((id) => {
      const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out
        .replace(new RegExp(`\\bid="${esc}"`, 'g'), `id="${pfx}${id}"`)
        .replace(new RegExp(`url\\(#${esc}\\)`, 'g'), `url(#${pfx}${id})`)
        .replace(new RegExp(`href="#${esc}"`, 'g'), `href="#${pfx}${id}"`);
    });
    return out;
  }

  /* Simple seeded pseudo-random helper so SVG art is deterministic & crisp */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wrapSvg(inner, ariaLabel) {
    return `<svg viewBox="0 0 280 210" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ariaLabel}" preserveAspectRatio="xMidYMid meet" style="display:block;overflow:hidden;">${inner}</svg>`;
  }

  /* Reusable sparkle star path centered at (cx, cy) */
  function sparkle4(cx, cy, r, fill, opacity = 1) {
    const k = r * 0.28;
    return `<path d="M${cx},${cy - r} Q${cx + k},${cy - k} ${cx + r},${cy} Q${cx + k},${cy + k} ${cx},${cy + r} Q${cx - k},${cy + k} ${cx - r},${cy} Q${cx - k},${cy - k} ${cx},${cy - r}Z" fill="${fill}" opacity="${opacity}"/>`;
  }

  function star5(cx, cy, R, r, fill, stroke = 'none', sw = 0, rotDeg = 0) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = ((i * 36) - 90 + rotDeg) * Math.PI / 180;
      const rad = (i % 2 === 0) ? R : r;
      pts.push(`${(cx + rad * Math.cos(ang)).toFixed(1)},${(cy + rad * Math.sin(ang)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  /* Common sunlit backdrop helpers */
  function kitchenBg(wallTop, wallBot, deskTop, deskBot, horizonY = 148) {
    return `
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${wallTop}"/>
          <stop offset="100%" stop-color="${wallBot}"/>
        </linearGradient>
        <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${deskTop}"/>
          <stop offset="100%" stop-color="${deskBot}"/>
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.32" r="0.65">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="280" height="${horizonY}" fill="url(#wall)"/>
      <rect x="0" y="0" width="280" height="${horizonY}" fill="url(#glow)"/>
      <rect x="0" y="${horizonY}" width="280" height="${210 - horizonY}" fill="url(#desk)"/>
      <line x1="0" y1="${horizonY}" x2="280" y2="${horizonY}" stroke="#000" stroke-opacity="0.08" stroke-width="2"/>
    `;
  }

  /* ========================================================================
     1. JUICE (Uncountable)
     ======================================================================== */
  function juiceBig() {
    let bubbles = '';
    const bPos = [[104,118,2.5],[122,135,3],[138,108,2.2],[152,142,2.8],[115,152,2],[52,136,2],[66,154,2.5],[214,132,2.3],[228,148,2],[168,122,2]];
    bPos.forEach(([x,y,r]) => {
      bubbles += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8d6" opacity="0.55"/>`;
    });
    return wrapSvg(`
      ${kitchenBg('#e8f7ff', '#c9ecfa', '#f2d3ab', '#d8a56c', 150)}
      <defs>
        <linearGradient id="ojFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffb830"/>
          <stop offset="45%" stop-color="#ff8c1a"/>
          <stop offset="100%" stop-color="#e55e00"/>
        </linearGradient>
        <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.65"/>
          <stop offset="35%" stop-color="#ffffff" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.3"/>
        </linearGradient>
        <clipPath id="pitcherClip"><path d="M98,64 Q94,125 100,162 Q132,172 164,162 Q170,125 166,64 Z"/></clipPath>
        <clipPath id="glassLClip"><polygon points="39,108 78,108 72,167 45,167"/></clipPath>
        <clipPath id="glassRClip"><polygon points="196,102 238,102 232,167 202,167"/></clipPath>
      </defs>
      <!-- Soft shadows -->
      <ellipse cx="132" cy="171" rx="45" ry="9" fill="#8b5a2b" opacity="0.22"/>
      <ellipse cx="59" cy="170" rx="22" ry="6" fill="#8b5a2b" opacity="0.2"/>
      <ellipse cx="217" cy="170" rx="24" ry="6" fill="#8b5a2b" opacity="0.2"/>
      <ellipse cx="176" cy="178" rx="18" ry="5" fill="#8b5a2b" opacity="0.22"/>
      <!-- Sunlit window stripe -->
      <polygon points="15,0 68,0 28,150 -10,150" fill="#fff" opacity="0.25"/>
      <!-- Left Glass -->
      <g>
        <path d="M51,115 L40,70" stroke="#e84545" stroke-width="5" stroke-linecap="round"/>
        <path d="M51,115 L40,70" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="6,6"/>
        <polygon points="37,104 80,104 73,168 44,168" fill="#e9f9ff" stroke="#2c5364" stroke-width="2.6" stroke-linejoin="round"/>
        <g clip-path="url(#glassLClip)">
          <rect x="36" y="113" width="46" height="58" fill="url(#ojFill)"/>
          <ellipse cx="58.5" cy="113" rx="20" ry="4.5" fill="#ffd057"/>
          <rect x="46" y="120" width="12" height="12" rx="3" fill="#fff4d6" opacity="0.65" transform="rotate(-12 52 126)"/>
          <rect x="60" y="132" width="10" height="10" rx="2.5" fill="#fff4d6" opacity="0.55" transform="rotate(15 65 137)"/>
        </g>
        <polygon points="37,104 80,104 73,168 44,168" fill="url(#glassShine)" stroke="#2c5364" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M44,111 L47,160" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      </g>
      <!-- Right Glass -->
      <g>
        <path d="M220,115 L234,62" stroke="#2ecc71" stroke-width="5" stroke-linecap="round"/>
        <path d="M220,115 L234,62" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="6,6"/>
        <circle cx="198" cy="100" r="14" fill="#ff9f1c" stroke="#d95f02" stroke-width="2.2"/>
        <circle cx="198" cy="100" r="10.5" fill="#ffe184"/>
        <path d="M198,90 L198,110 M188,100 L208,100 M191,93 L205,107 M205,93 L191,107" stroke="#ff9f1c" stroke-width="1.6"/>
        <polygon points="194,98 240,98 233,168 201,168" fill="#e9f9ff" stroke="#2c5364" stroke-width="2.6" stroke-linejoin="round"/>
        <g clip-path="url(#glassRClip)">
          <rect x="192" y="106" width="50" height="64" fill="url(#ojFill)"/>
          <ellipse cx="217" cy="106" rx="22" ry="5" fill="#ffd057"/>
          <rect x="206" y="114" width="13" height="12" rx="3" fill="#fff4d6" opacity="0.65" transform="rotate(14 212 120)"/>
          <rect x="218" y="130" width="11" height="11" rx="2.5" fill="#fff4d6" opacity="0.55" transform="rotate(-10 223 135)"/>
        </g>
        <polygon points="194,98 240,98 233,168 201,168" fill="url(#glassShine)" stroke="#2c5364" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M202,106 L205,160" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      </g>
      <!-- Center Big Pitcher -->
      <g>
        <!-- Handle -->
        <path d="M167,66 C204,64 205,134 166,144" fill="none" stroke="#b9e3f5" stroke-width="12" stroke-linecap="round"/>
        <path d="M167,66 C204,64 205,134 166,144" fill="none" stroke="#2c5364" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M170,71 C194,70 194,127 170,137" fill="none" stroke="#e9f9ff" stroke-width="5" stroke-linecap="round"/>
        <!-- Body -->
        <path d="M90,56 C94,54 168,54 172,56 C168,68 175,124 168,162 C164,170 100,170 96,162 C89,124 96,68 90,56 Z" fill="#e9f9ff" stroke="#2c5364" stroke-width="3" stroke-linejoin="round"/>
        <!-- Juice inside -->
        <g clip-path="url(#pitcherClip)">
          <rect x="85" y="70" width="94" height="106" fill="url(#ojFill)"/>
          <path d="M90,72 Q115,63 134,72 T174,70 L174,80 L90,80 Z" fill="#ffcf54"/>
          <rect x="108" y="80" width="17" height="16" rx="4" fill="#fff6db" opacity="0.7" transform="rotate(-14 116 88)"/>
          <rect x="136" y="88" width="15" height="14" rx="3.5" fill="#fff6db" opacity="0.6" transform="rotate(18 143 95)"/>
          <rect x="116" y="108" width="14" height="14" rx="3.5" fill="#fff6db" opacity="0.45" transform="rotate(24 123 115)"/>
          <!-- Floating orange slice inside -->
          <circle cx="145" cy="126" r="14" fill="#ff9f1c" opacity="0.9"/>
          <circle cx="145" cy="126" r="11" fill="#ffe17d" opacity="0.88"/>
          <path d="M145,115 L145,137 M134,126 L156,126 M137,118 L153,134 M153,118 L137,134" stroke="#ff8c1a" stroke-width="1.6"/>
          ${bubbles}
        </g>
        <!-- Pitcher outer rim & spout -->
        <path d="M88,57 C82,53 77,58 84,65 L95,70" fill="#e9f9ff" stroke="#2c5364" stroke-width="2.8" stroke-linejoin="round"/>
        <ellipse cx="132" cy="56" rx="40" ry="8" fill="#d9f3ff" stroke="#2c5364" stroke-width="2.8"/>
        <ellipse cx="132" cy="56" rx="33" ry="5" fill="#ffb830" opacity="0.5"/>
        <!-- Glossy glass streak -->
        <path d="M104,76 C101,108 102,135 106,154" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>
        <path d="M114,76 C112,92 112,102 113,112" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
        <!-- Splashes jumping over rim -->
        <path d="M84,48 C81,39 90,37 91,45 C91,49 87,52 84,48Z" fill="#ff981a"/>
        <circle cx="98" cy="36" r="4" fill="#ffaa2b"/>
        <circle cx="158" cy="39" r="3.5" fill="#ff981a"/>
      </g>
      <!-- Foreground fresh orange half -->
      <g transform="translate(174,167)">
        <ellipse cx="0" cy="4" rx="19" ry="15" fill="#ff7f0e" stroke="#2c5364" stroke-width="2.2"/>
        <ellipse cx="0" cy="0" rx="18" ry="10" fill="#ffd966" stroke="#ff7f0e" stroke-width="2"/>
        <path d="M-15,0 L15,0 M0,-8 L0,8 M-11,-5 L11,5 M11,-5 L-11,5" stroke="#ff981a" stroke-width="1.5"/>
        <circle cx="0" cy="0" r="2.2" fill="#fff"/>
      </g>
      <!-- Mint leaf on counter -->
      <path d="M88,176 C80,164 68,168 74,178 C78,184 89,183 88,176 Z" fill="#2ecc71" stroke="#1e6f43" stroke-width="1.6"/>
      ${sparkle4(82, 74, 8, '#fff', 0.95)}
      ${sparkle4(248, 86, 6.5, '#fff', 0.85)}
    `, 'A lot of orange juice');
  }

  function juiceSmall() {
    return wrapSvg(`
      ${kitchenBg('#e8f7ff', '#c9ecfa', '#f2d3ab', '#d8a56c', 150)}
      <defs>
        <linearGradient id="ojSmall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffb830"/>
          <stop offset="100%" stop-color="#e56300"/>
        </linearGradient>
        <linearGradient id="glassS" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#fff" stop-opacity="0.55"/>
          <stop offset="40%" stop-color="#fff" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#fff" stop-opacity="0.32"/>
        </linearGradient>
        <clipPath id="gSmallClip"><polygon points="103,56 177,56 168,164 112,164"/></clipPath>
      </defs>
      <polygon points="15,0 68,0 28,150 -10,150" fill="#fff" opacity="0.22"/>
      <ellipse cx="140" cy="168" rx="34" ry="8" fill="#8b5a2b" opacity="0.22"/>
      <!-- Glass body -->
      <polygon points="100,52 180,52 170,166 110,166" fill="#edf9ff" opacity="0.88" stroke="#2c5364" stroke-width="3" stroke-linejoin="round"/>
      <!-- Tiny juice puddle at bottom -->
      <g clip-path="url(#gSmallClip)">
        <rect x="98" y="146" width="84" height="24" fill="url(#ojSmall)"/>
        <ellipse cx="140" cy="146" rx="31" ry="5.5" fill="#ffd25a" stroke="#e87a00" stroke-width="1"/>
        <!-- Tiny clinging drip -->
        <path d="M124,116 C122,123 128,125 127,118 Z" fill="#ffa11f" opacity="0.85"/>
        <circle cx="155" cy="128" r="2.2" fill="#ffa11f" opacity="0.8"/>
      </g>
      <!-- Glass base thickness -->
      <path d="M111,158 Q140,167 169,158 L170,166 Q140,174 110,166 Z" fill="#c3e7f7" opacity="0.65" stroke="#2c5364" stroke-width="2"/>
      <!-- Glass shine & rim -->
      <polygon points="100,52 180,52 170,166 110,166" fill="url(#glassS)"/>
      <ellipse cx="140" cy="52" rx="40" ry="7.5" fill="#d9f3ff" stroke="#2c5364" stroke-width="2.8"/>
      <path d="M112,68 L119,142" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
      <path d="M124,68 L127,98" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>
    `, 'A little orange juice');
  }

  /* ========================================================================
     2. COLA (Uncountable)
     ======================================================================== */
  function colaBig() {
    let fizz = '';
    const r = mulberry32(2026);
    for (let i = 0; i < 36; i++) {
      const x = 112 + r() * 54;
      const y = 104 + r() * 58;
      fizz += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.1 + r() * 2.1).toFixed(1)}" fill="#ffe8c2" opacity="${(0.35 + r() * 0.45).toFixed(2)}"/>`;
    }
    let fizzR = '';
    for (let i = 0; i < 20; i++) {
      const x = 197 + r() * 34;
      const y = 114 + r() * 48;
      fizzR += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + r() * 1.9).toFixed(1)}" fill="#ffe8c2" opacity="0.5"/>`;
    }
    return wrapSvg(`
      ${kitchenBg('#fff1e6', '#ffdcc4', '#e3f4f4', '#b8dfe0', 148)}
      <defs>
        <linearGradient id="colaDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6e2c14"/>
          <stop offset="45%" stop-color="#3f150a"/>
          <stop offset="100%" stop-color="#1e0904"/>
        </linearGradient>
        <linearGradient id="bottleLabel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#e63946"/>
          <stop offset="50%" stop-color="#c1121f"/>
          <stop offset="100%" stop-color="#8d0815"/>
        </linearGradient>
        <clipPath id="cG1"><polygon points="109,94 169,94 162,169 116,169"/></clipPath>
        <clipPath id="cG2"><polygon points="193,106 236,106 230,169 199,169"/></clipPath>
      </defs>
      <!-- Subtle diner checker strip -->
      <g opacity="0.28">
        ${Array.from({length: 14}, (_, i) => `<rect x="${i*20}" y="136" width="10" height="12" fill="#e63946"/>`).join('')}
      </g>
      <ellipse cx="70" cy="170" rx="28" ry="7" fill="#2c3e50" opacity="0.2"/>
      <ellipse cx="139" cy="172" rx="28" ry="7" fill="#2c3e50" opacity="0.22"/>
      <ellipse cx="215" cy="172" rx="22" ry="6" fill="#2c3e50" opacity="0.2"/>
      <!-- Large Classic Cola Bottle -->
      <g>
        <path d="M58,28 L82,28 L84,56 C86,70 96,82 95,102 L94,160 C94,169 46,169 46,160 L45,102 C44,82 54,70 56,56 Z" fill="url(#colaDark)" stroke="#1e0904" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Bottle highlight -->
        <path d="M55,86 C52,110 52,132 54,154" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
        <path d="M62,38 L62,56" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity="0.35"/>
        <!-- Bottle label -->
        <rect x="45.5" y="103" width="49" height="32" fill="url(#bottleLabel)" stroke="#1e0904" stroke-width="1.6"/>
        <path d="M46,118 Q70,108 94,118 L94,125 Q70,115 46,125 Z" fill="#fff" opacity="0.92"/>
        <text x="70" y="131" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="sans-serif" letter-spacing="0.8">COLA</text>
        <!-- Cap -->
        <rect x="55" y="21" width="30" height="9" rx="2.5" fill="#e63946" stroke="#1e0904" stroke-width="2"/>
        <path d="M60,21 L60,30 M66,21 L66,30 M72,21 L72,30 M78,21 L78,30" stroke="#9b1c26" stroke-width="1.2"/>
        <!-- Bursting foam droplets above bottle -->
        <circle cx="88" cy="18" r="5" fill="#fff6eb" stroke="#c89e77" stroke-width="1"/>
        <circle cx="98" cy="13" r="3" fill="#fff6eb"/>
      </g>
      <!-- Center Tall Fizzy Glass -->
      <g>
        <path d="M148,108 L162,48" stroke="#e63946" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M148,108 L162,48" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="6,6"/>
        <polygon points="106,92 172,92 164,170 114,170" fill="#eef9ff" stroke="#2c3e50" stroke-width="2.6"/>
        <g clip-path="url(#cG1)">
          <rect x="106" y="96" width="66" height="75" fill="url(#colaDark)"/>
          <rect x="118" y="106" width="16" height="15" rx="3.5" fill="#c9e9ff" opacity="0.58" transform="rotate(-14 126 113)"/>
          <rect x="139" y="114" width="15" height="14" rx="3.5" fill="#c9e9ff" opacity="0.5" transform="rotate(16 146 121)"/>
          <rect x="125" y="135" width="14" height="14" rx="3.5" fill="#c9e9ff" opacity="0.4" transform="rotate(8 132 142)"/>
          ${fizz}
        </g>
        <!-- Frothy foam head spilling over -->
        <path d="M104,95 C103,82 117,76 126,82 C133,70 150,71 155,81 C167,76 175,85 174,96 C168,101 163,98 159,103 C153,108 148,96 142,99 C134,104 126,95 119,101 C111,105 107,99 104,95 Z" fill="#fff3e3" stroke="#9e6d4b" stroke-width="1.8"/>
        <path d="M109,94 L115,163" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="0.5"/>
        <!-- Flying bubbles -->
        <circle cx="122" cy="64" r="5" fill="#fff6eb" stroke="#b68964" stroke-width="1.2"/>
        <circle cx="139" cy="54" r="3.5" fill="#fff6eb" stroke="#b68964" stroke-width="1"/>
        <circle cx="174" cy="70" r="3" fill="#fff6eb" stroke="#b68964" stroke-width="1"/>
      </g>
      <!-- Right Fizzy Glass -->
      <g>
        <path d="M219,116 L232,68" stroke="#e63946" stroke-width="5" stroke-linecap="round"/>
        <path d="M219,116 L232,68" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="6,6"/>
        <polygon points="190,104 238,104 231,170 198,170" fill="#eef9ff" stroke="#2c3e50" stroke-width="2.5"/>
        <g clip-path="url(#cG2)">
          <rect x="190" y="108" width="48" height="64" fill="url(#colaDark)"/>
          <rect x="201" y="118" width="13" height="12" rx="3" fill="#c9e9ff" opacity="0.55" transform="rotate(14 207 124)"/>
          <rect x="213" y="135" width="12" height="12" rx="3" fill="#c9e9ff" opacity="0.42" transform="rotate(-12 219 141)"/>
          ${fizzR}
        </g>
        <path d="M189,107 C189,97 199,94 206,98 C212,90 226,91 229,99 C237,97 241,103 239,109 C230,113 220,109 214,112 C204,115 194,111 189,107 Z" fill="#fff3e3" stroke="#9e6d4b" stroke-width="1.6"/>
        <path d="M196,112 L201,163" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      </g>
      ${sparkle4(104, 48, 6.5, '#e63946', 0.65)}
      ${sparkle4(248, 86, 6, '#e63946', 0.6)}
    `, 'Lots of cola');
  }

  function colaSmall() {
    return wrapSvg(`
      ${kitchenBg('#fff1e6', '#ffdcc4', '#e3f4f4', '#b8dfe0', 148)}
      <defs>
        <linearGradient id="cDarkS" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#6b2a13"/>
          <stop offset="100%" stop-color="#2c0e06"/>
        </linearGradient>
        <clipPath id="cSClip"><polygon points="103,56 177,56 168,164 112,164"/></clipPath>
      </defs>
      <g opacity="0.28">
        ${Array.from({length: 14}, (_, i) => `<rect x="${i*20}" y="136" width="10" height="12" fill="#e63946"/>`).join('')}
      </g>
      <ellipse cx="140" cy="168" rx="34" ry="8" fill="#2c3e50" opacity="0.2"/>
      <!-- Glass body -->
      <polygon points="100,52 180,52 170,166 110,166" fill="#eef9ff" opacity="0.88" stroke="#2c3e50" stroke-width="3" stroke-linejoin="round"/>
      <!-- Barely a sip at the bottom -->
      <g clip-path="url(#cSClip)">
        <rect x="98" y="148" width="84" height="22" fill="url(#cDarkS)"/>
        <ellipse cx="140" cy="148" rx="30" ry="5" fill="#8b4222"/>
        <circle cx="131" cy="148" r="2.2" fill="#fff0dc" opacity="0.8"/>
        <circle cx="152" cy="149" r="1.5" fill="#fff0dc" opacity="0.7"/>
      </g>
      <path d="M111,158 Q140,167 169,158 L170,166 Q140,174 110,166 Z" fill="#cbe6f5" opacity="0.65" stroke="#2c3e50" stroke-width="1.8"/>
      <ellipse cx="140" cy="52" rx="40" ry="7.5" fill="#dff3fc" stroke="#2c3e50" stroke-width="2.8"/>
      <path d="M112,68 L119,142" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      <path d="M124,68 L127,98" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>
    `, 'A little cola');
  }

  /* ========================================================================
     3. SOUP (Uncountable)
     ======================================================================== */
  function soupBig() {
    return wrapSvg(`
      ${kitchenBg('#fff6e5', '#fde2b8', '#d99e6b', '#b87642', 142)}
      <defs>
        <linearGradient id="potBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#e76f51"/>
          <stop offset="50%" stop-color="#f4845f"/>
          <stop offset="100%" stop-color="#c44536"/>
        </linearGradient>
        <radialGradient id="soupTop" cx="0.45" cy="0.45" r="0.55">
          <stop offset="0%" stop-color="#ffaa33"/>
          <stop offset="65%" stop-color="#f06e1d"/>
          <stop offset="100%" stop-color="#c44000"/>
        </radialGradient>
      </defs>
      <!-- Cozy wall tile hints -->
      <g stroke="#fff" stroke-width="1.5" opacity="0.5">
        <line x1="0" y1="45" x2="280" y2="45"/>
        <line x1="0" y1="90" x2="280" y2="90"/>
        <line x1="70" y1="0" x2="70" y2="142"/>
        <line x1="140" y1="0" x2="140" y2="142"/>
        <line x1="210" y1="0" x2="210" y2="142"/>
      </g>
      <ellipse cx="140" cy="176" rx="88" ry="13" fill="#5e3418" opacity="0.28"/>
      <!-- Steaming wisps -->
      <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.72">
        <path d="M98,66 C86,50 112,38 98,18"/>
        <path d="M140,60 C128,44 154,30 140,12"/>
        <path d="M180,68 C168,50 194,38 182,18"/>
      </g>
      <!-- Ladle sticking out -->
      <g>
        <path d="M168,86 L222,26" stroke="#8a9ba8" stroke-width="8" stroke-linecap="round"/>
        <path d="M168,86 L222,26" stroke="#2c3e50" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="223" cy="25" r="5" fill="#e76f51" stroke="#2c3e50" stroke-width="2"/>
      </g>
      <!-- Pot side handles -->
      <path d="M58,104 C36,104 34,126 58,126" fill="none" stroke="#c44536" stroke-width="11" stroke-linecap="round"/>
      <path d="M58,104 C36,104 34,126 58,126" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M222,104 C244,104 246,126 222,126" fill="none" stroke="#c44536" stroke-width="11" stroke-linecap="round"/>
      <path d="M222,104 C244,104 246,126 222,126" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Pot Body -->
      <path d="M58,86 L222,86 L216,154 C213,174 180,180 140,180 C100,180 67,174 64,154 Z" fill="url(#potBody)" stroke="#2c3e50" stroke-width="3" stroke-linejoin="round"/>
      <!-- Pot shine -->
      <path d="M74,104 L77,154" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.28"/>
      <!-- Pot Rim -->
      <ellipse cx="140" cy="86" rx="84" ry="24" fill="#fff5e6" stroke="#2c3e50" stroke-width="3"/>
      <!-- Brimming soup surface -->
      <ellipse cx="140" cy="87" rx="76" ry="20" fill="url(#soupTop)"/>
      <!-- Cream swirl -->
      <path d="M108,86 Q128,74 148,84 T172,88" fill="none" stroke="#ffe5b8" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>
      <!-- Carrots, peas, herbs -->
      <ellipse cx="96" cy="87" rx="8" ry="4.5" fill="#ff7d00" stroke="#9e3d00" stroke-width="1"/>
      <ellipse cx="122" cy="95" rx="7" ry="4" fill="#ff9f1c" stroke="#9e3d00" stroke-width="1"/>
      <ellipse cx="162" cy="79" rx="8.5" ry="4.5" fill="#ff7d00" stroke="#9e3d00" stroke-width="1"/>
      <ellipse cx="182" cy="92" rx="7" ry="4" fill="#ff9f1c" stroke="#9e3d00" stroke-width="1"/>
      <circle cx="112" cy="80" r="3.5" fill="#4caf50"/>
      <circle cx="138" cy="82" r="3.8" fill="#4caf50"/>
      <circle cx="152" cy="95" r="3.5" fill="#52b788"/>
      <circle cx="174" cy="84" r="3.2" fill="#4caf50"/>
      <circle cx="102" cy="96" r="3" fill="#52b788"/>
      <!-- Glossy broth highlight -->
      <path d="M84,82 Q100,74 118,75" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>
    `, 'A lot of soup');
  }

  function soupSmall() {
    return wrapSvg(`
      ${kitchenBg('#fff6e5', '#fde2b8', '#d99e6b', '#b87642', 142)}
      <g stroke="#fff" stroke-width="1.5" opacity="0.5">
        <line x1="0" y1="45" x2="280" y2="45"/>
        <line x1="0" y1="90" x2="280" y2="90"/>
      </g>
      <ellipse cx="140" cy="158" rx="84" ry="16" fill="#5e3418" opacity="0.25"/>
      <!-- Wide shallow empty bowl -->
      <path d="M52,104 C58,154 92,166 140,166 C188,166 222,154 228,104 Z" fill="#e9edf0" stroke="#2c3e50" stroke-width="3"/>
      <ellipse cx="140" cy="104" rx="88" ry="30" fill="#ffffff" stroke="#2c3e50" stroke-width="3"/>
      <ellipse cx="140" cy="108" rx="70" ry="21" fill="#edf2f5" stroke="#cbd5dc" stroke-width="1.5"/>
      <!-- Tiny puddle of soup right at bottom -->
      <ellipse cx="140" cy="117" rx="28" ry="9" fill="#f0711f"/>
      <ellipse cx="137" cy="116" rx="18" ry="5" fill="#ffa336" opacity="0.8"/>
      <circle cx="148" cy="117" r="2.6" fill="#4caf50"/>
      <!-- Spoon resting on side -->
      <path d="M188,92 L242,58" stroke="#9aa8b4" stroke-width="7" stroke-linecap="round"/>
      <path d="M188,92 L242,58" stroke="#2c3e50" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="183" cy="96" rx="10" ry="5.5" transform="rotate(-24 183 96)" fill="#b9c6d0" stroke="#2c3e50" stroke-width="2"/>
    `, 'A little soup');
  }

  /* ========================================================================
     4. PAINT (Uncountable)
     ======================================================================== */
  function paintCan(x, y, scale, bodyColor, dripColor, darkColor, tilt = 0) {
    return `
      <g transform="translate(${x},${y}) rotate(${tilt}) scale(${scale})">
        <ellipse cx="0" cy="60" rx="34" ry="8" fill="#1e293b" opacity="0.22"/>
        <!-- Metal bucket body -->
        <rect x="-32" y="0" width="64" height="58" rx="5" fill="#dfe6ec" stroke="#2c3e50" stroke-width="2.6"/>
        <rect x="-32" y="14" width="64" height="28" fill="#edf2f6" opacity="0.7"/>
        <rect x="-24" y="18" width="48" height="20" rx="3" fill="${bodyColor}" opacity="0.9"/>
        <!-- Overflowing thick paint drips -->
        <path d="M-33,2 Q0,-6 33,2 L33,12 Q28,36 22,18 Q16,48 9,20 Q2,34 -5,16 Q-14,44 -20,16 Q-26,30 -33,10 Z" fill="${dripColor}" stroke="#2c3e50" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="0" cy="0" rx="33" ry="9" fill="${darkColor}" stroke="#2c3e50" stroke-width="2.5"/>
        <ellipse cx="0" cy="0" rx="28" ry="6.5" fill="${dripColor}"/>
        <path d="M-16,-2 Q-6,-5 8,-3" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.65"/>
        <!-- Shine on metal -->
        <line x1="-22" y1="36" x2="-22" y2="54" stroke="#fff" stroke-width="3" opacity="0.55"/>
      </g>
    `;
  }

  function paintBig() {
    return wrapSvg(`
      ${kitchenBg('#f4f7fc', '#e2ebf5', '#f5efe6', '#dfd2be', 142)}
      <!-- Big colorful puddles splashed on drop cloth -->
      <path d="M36,162 C24,146 66,144 92,150 C118,142 152,152 146,168 C134,188 76,192 48,180 C30,174 42,168 36,162 Z" fill="#3a86ff" stroke="#1d3557" stroke-width="2"/>
      <path d="M126,166 C140,146 218,146 244,162 C258,174 234,192 190,190 C150,188 118,180 126,166 Z" fill="#ffbe0b" stroke="#8b5a00" stroke-width="2"/>
      <path d="M98,176 C106,162 174,162 184,176 C192,190 156,202 124,196 C96,192 92,184 98,176 Z" fill="#ff595e" stroke="#7d151b" stroke-width="2"/>
      <!-- Splatter droplets -->
      <circle cx="46" cy="144" r="4" fill="#3a86ff"/>
      <circle cx="242" cy="146" r="5" fill="#ffbe0b"/>
      <circle cx="198" cy="196" r="3.5" fill="#ff595e"/>
      <circle cx="72" cy="192" r="3" fill="#3a86ff"/>
      <!-- Wall splatters -->
      <circle cx="52" cy="36" r="6" fill="#ff595e" opacity="0.28"/>
      <circle cx="232" cy="48" r="8" fill="#3a86ff" opacity="0.22"/>
      <circle cx="196" cy="28" r="5" fill="#ffbe0b" opacity="0.3"/>
      <!-- Three overflowing cans -->
      ${paintCan(68, 92, 0.96, '#ff595e', '#ff595e', '#c92a2a', -3)}
      ${paintCan(212, 92, 0.96, '#ffbe0b', '#ffd000', '#d99100', 3)}
      ${paintCan(140, 82, 1.15, '#3a86ff', '#3a86ff', '#1d4ed8', 0)}
      <!-- Big brush sticking out of center blue can -->
      <g transform="translate(152,58) rotate(22)">
        <rect x="-5" y="-44" width="10" height="44" rx="4" fill="#c77d3d" stroke="#2c3e50" stroke-width="2"/>
        <rect x="-7" y="0" width="14" height="10" fill="#cbd5e1" stroke="#2c3e50" stroke-width="2"/>
        <path d="M-8,10 L8,10 L10,24 Q0,29 -10,24 Z" fill="#3a86ff" stroke="#2c3e50" stroke-width="1.8"/>
      </g>
    `, 'A lot of paint');
  }

  function paintSmall() {
    return wrapSvg(`
      ${kitchenBg('#f4f7fc', '#e2ebf5', '#f5efe6', '#dfd2be', 142)}
      <ellipse cx="140" cy="156" rx="92" ry="18" fill="#4a3f35" opacity="0.2"/>
      <!-- Clean Wooden Palette -->
      <path d="M56,120 C50,82 108,68 158,76 C214,84 236,112 222,138 C206,164 152,164 134,148 C118,136 96,154 74,144 C58,138 58,130 56,120 Z" fill="#e6c391" stroke="#6d4c2f" stroke-width="3"/>
      <!-- Thumb hole -->
      <ellipse cx="192" cy="128" rx="14" ry="9" fill="#e8e0d5" stroke="#6d4c2f" stroke-width="2"/>
      <!-- Tiny empty paint wells -->
      <circle cx="94" cy="108" r="10" fill="#d9b27e" opacity="0.45"/>
      <circle cx="128" cy="96" r="10" fill="#d9b27e" opacity="0.45"/>
      <circle cx="164" cy="96" r="10" fill="#d9b27e" opacity="0.45"/>
      <!-- Just ONE tiny dab of blue paint -->
      <ellipse cx="94" cy="108" rx="8" ry="5.5" fill="#3a86ff" stroke="#1d4ed8" stroke-width="1.2"/>
      <ellipse cx="92" cy="106.5" rx="2.8" ry="1.6" fill="#fff" opacity="0.7"/>
      <!-- Slim dry brush beside palette -->
      <g transform="translate(154,158) rotate(-14)">
        <rect x="-56" y="-3" width="84" height="6" rx="3" fill="#b8733b" stroke="#2c3e50" stroke-width="1.8"/>
        <rect x="28" y="-3.5" width="12" height="7" fill="#cbd5e1" stroke="#2c3e50" stroke-width="1.6"/>
        <path d="M40,-3.5 L54,0 L40,3.5 Z" fill="#3a86ff" stroke="#2c3e50" stroke-width="1.3"/>
      </g>
    `, 'A little paint');
  }

  /* ========================================================================
     5. SAND (Uncountable)
     ======================================================================== */
  function sandBig() {
    let grains = '';
    const r = mulberry32(55);
    for (let i = 0; i < 65; i++) {
      const gx = 20 + r() * 240;
      const gy = 108 + r() * 88;
      if (gy > 105 + Math.abs(gx - 135) * 0.42) {
        grains += `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${(0.9 + r() * 1.6).toFixed(1)}" fill="${r()>0.5?'#b57c1f':'#fff6cc'}" opacity="0.6"/>`;
      }
    }
    return wrapSvg(`
      <defs>
        <linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#48bfe3"/>
          <stop offset="100%" stop-color="#caf0f8"/>
        </linearGradient>
        <linearGradient id="dune1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffe58a"/>
          <stop offset="60%" stop-color="#f5c04e"/>
          <stop offset="100%" stop-color="#d49228"/>
        </linearGradient>
        <linearGradient id="dune2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fcd462"/>
          <stop offset="100%" stop-color="#d99a26"/>
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill="url(#skyS)"/>
      <circle cx="228" cy="42" r="24" fill="#ffe066" opacity="0.9"/>
      <circle cx="228" cy="42" r="32" fill="#ffe066" opacity="0.28"/>
      <!-- Sea horizon strip -->
      <rect x="0" y="106" width="280" height="24" fill="#0096c7"/>
      <path d="M0,116 Q35,112 70,116 T140,116 T210,116 T280,116" fill="none" stroke="#90e0ef" stroke-width="2.5"/>
      <!-- Back huge dune -->
      <path d="M-10,150 Q65,68 158,108 Q228,74 290,140 L290,210 L-10,210 Z" fill="url(#dune2)" stroke="#b57a1c" stroke-width="2"/>
      <!-- Giant foreground mountain of sand -->
      <path d="M-12,210 L-12,175 Q60,142 135,54 Q205,134 292,168 L292,210 Z" fill="url(#dune1)" stroke="#a36b15" stroke-width="2.6"/>
      <!-- Ridge shadow facet -->
      <path d="M135,54 Q158,118 228,210 L292,210 L292,168 Q205,134 135,54 Z" fill="#b87616" opacity="0.28"/>
      ${grains}
      <!-- Red beach bucket half-buried in mountain -->
      <g transform="translate(82,130) rotate(-18)">
        <polygon points="-20,0 20,0 15,34 -15,34" fill="#ef476f" stroke="#2c3e50" stroke-width="2.4"/>
        <ellipse cx="0" cy="0" rx="20" ry="6" fill="#ffd166" stroke="#2c3e50" stroke-width="2.2"/>
        <path d="M-19,2 Q0,26 19,2" fill="none" stroke="#fff" stroke-width="2.5"/>
      </g>
      <!-- Blue shovel sticking into sand -->
      <g transform="translate(184,116) rotate(24)">
        <rect x="-4" y="-34" width="8" height="36" rx="3" fill="#118ab2" stroke="#2c3e50" stroke-width="2"/>
        <path d="M-11,-36 Q0,-50 11,-36 L11,-30 L-11,-30 Z" fill="#118ab2" stroke="#2c3e50" stroke-width="2"/>
        <path d="M-10,0 L10,0 L8,18 Q0,26 -8,18 Z" fill="#06d6a0" stroke="#2c3e50" stroke-width="2"/>
      </g>
      <!-- Blowing golden sand curve -->
      <path d="M135,52 Q165,36 198,42" fill="none" stroke="#ffe58a" stroke-width="2.5" stroke-dasharray="4,4"/>
    `, 'Lots of sand');
  }

  function sandSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="skySm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#48bfe3"/>
          <stop offset="100%" stop-color="#caf0f8"/>
        </linearGradient>
      </defs>
      <rect width="280" height="146" fill="url(#skySm)"/>
      <rect x="0" y="146" width="280" height="64" fill="#d9e2ec"/>
      <line x1="0" y1="146" x2="280" y2="146" stroke="#9fb3c8" stroke-width="2"/>
      <ellipse cx="140" cy="158" rx="84" ry="15" fill="#486581" opacity="0.2"/>
      <!-- Clean flat saucer dish -->
      <ellipse cx="140" cy="146" rx="82" ry="22" fill="#ffffff" stroke="#2c3e50" stroke-width="3"/>
      <ellipse cx="140" cy="145" rx="64" ry="14" fill="#edf2f7" stroke="#cbd5e1" stroke-width="1.5"/>
      <!-- Tiny sprinkle mound of sand -->
      <path d="M116,148 Q140,126 164,148 Q140,155 116,148 Z" fill="#f5c04e" stroke="#b57a1c" stroke-width="1.6"/>
      <circle cx="136" cy="142" r="1.4" fill="#fff6cc"/>
      <circle cx="144" cy="140" r="1.2" fill="#b57a1c"/>
      <circle cx="128" cy="145" r="1.2" fill="#b57a1c"/>
      <circle cx="152" cy="146" r="1.3" fill="#fff6cc"/>
      <circle cx="110" cy="149" r="1.4" fill="#f5c04e"/>
      <circle cx="170" cy="148" r="1.3" fill="#d49228"/>
      <circle cx="140" cy="146" r="1.2" fill="#b57a1c"/>
    `, 'A little sand');
  }

  /* ========================================================================
     6. RICE (Uncountable)
     ======================================================================== */
  function riceBig() {
    let textures = '';
    const r = mulberry32(88);
    for (let i = 0; i < 48; i++) {
      const a = r() * Math.PI;
      const rad = 18 + r() * 52;
      const rx = 140 + Math.cos(a) * rad * 1.1;
      const ry = 104 - Math.sin(a) * rad * 0.9;
      textures += `<ellipse cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" rx="5.5" ry="2.6" transform="rotate(${(r()*180).toFixed(0)} ${rx.toFixed(1)} ${ry.toFixed(1)})" fill="#e5edf5" stroke="#cbd5e1" stroke-width="0.9"/>`;
    }
    return wrapSvg(`
      ${kitchenBg('#fff5eb', '#fce4d2', '#cfa06e', '#a87542', 146)}
      <!-- Bamboo placemat lines -->
      <g stroke="#b07d4b" stroke-width="1.4" opacity="0.4">
        <line x1="0" y1="160" x2="280" y2="160"/>
        <line x1="0" y1="176" x2="280" y2="176"/>
        <line x1="0" y1="192" x2="280" y2="192"/>
      </g>
      <ellipse cx="140" cy="176" rx="76" ry="12" fill="#5e3a16" opacity="0.28"/>
      <!-- Steam wisps -->
      <g fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity="0.72">
        <path d="M112,48 C102,36 122,26 112,12"/>
        <path d="M140,42 C130,30 150,20 140,8"/>
        <path d="M168,50 C158,38 178,28 168,14"/>
      </g>
      <!-- Huge heaped mountain of snowy fluffy rice -->
      <path d="M68,108 C64,62 104,42 140,42 C176,42 216,62 212,108 Z" fill="#ffffff" stroke="#b0bec5" stroke-width="2.4"/>
      <path d="M140,42 C176,42 216,62 212,108 L140,108 Z" fill="#eef4f9" opacity="0.55"/>
      ${textures}
      <!-- Red & Gold Traditional Ceramic Bowl -->
      <path d="M62,106 L218,106 C214,158 182,174 140,174 C98,174 66,158 62,106 Z" fill="#c1121f" stroke="#2c3e50" stroke-width="3"/>
      <path d="M68,118 L212,118" stroke="#ffd166" stroke-width="4"/>
      <path d="M74,132 L206,132" stroke="#ffd166" stroke-width="2" stroke-dasharray="6,6"/>
      <rect x="108" y="168" width="64" height="10" rx="3" fill="#9b0d17" stroke="#2c3e50" stroke-width="2.4"/>
      <path d="M78,124 C80,146 92,160 106,164" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
      <!-- Chopsticks planted beside -->
      <line x1="202" y1="68" x2="254" y2="28" stroke="#6c3d1e" stroke-width="5" stroke-linecap="round"/>
      <line x1="194" y1="64" x2="246" y2="18" stroke="#8a522a" stroke-width="5" stroke-linecap="round"/>
    `, 'A lot of rice');
  }

  function riceSmall() {
    return wrapSvg(`
      ${kitchenBg('#fff5eb', '#fce4d2', '#cfa06e', '#a87542', 146)}
      <g stroke="#b07d4b" stroke-width="1.4" opacity="0.4">
        <line x1="0" y1="160" x2="280" y2="160"/>
        <line x1="0" y1="176" x2="280" y2="176"/>
      </g>
      <ellipse cx="140" cy="158" rx="88" ry="15" fill="#5e3a16" opacity="0.22"/>
      <!-- Wide flat empty celadon plate -->
      <ellipse cx="140" cy="144" rx="88" ry="26" fill="#d8f0ec" stroke="#2c3e50" stroke-width="3"/>
      <ellipse cx="140" cy="144" rx="68" ry="18" fill="#ecf8f6" stroke="#a6cbc5" stroke-width="1.6"/>
      <!-- Tiny spoonful smudge of rice -->
      <path d="M122,148 C120,136 154,134 156,148 C154,154 126,154 122,148 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <ellipse cx="132" cy="144" rx="4.5" ry="2" fill="#e6edf4"/>
      <ellipse cx="143" cy="142" rx="4.5" ry="2" fill="#e6edf4"/>
      <ellipse cx="138" cy="148" rx="4.5" ry="2" fill="#e6edf4"/>
      <ellipse cx="149" cy="147" rx="4" ry="2" fill="#e6edf4"/>
      <!-- Lone chopsticks resting on right -->
      <line x1="168" y1="184" x2="256" y2="160" stroke="#7d4923" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="172" y1="191" x2="258" y2="168" stroke="#995b2e" stroke-width="4.5" stroke-linecap="round"/>
    `, 'A little rice');
  }

  /* ========================================================================
     7. HONEY (Uncountable)
     ======================================================================== */
  function honeyBig() {
    return wrapSvg(`
      ${kitchenBg('#fffbe6', '#ffefad', '#e0ac69', '#b87d3b', 148)}
      <defs>
        <linearGradient id="hGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffe066"/>
          <stop offset="50%" stop-color="#f59f00"/>
          <stop offset="100%" stop-color="#c96a00"/>
        </linearGradient>
      </defs>
      <!-- Subtle honeycomb background hexes -->
      <g fill="#f5b700" opacity="0.14" stroke="#d98a00" stroke-width="1.5">
        <polygon points="34,30 48,22 62,30 62,46 48,54 34,46"/>
        <polygon points="62,30 76,22 90,30 90,46 76,54 62,46"/>
        <polygon points="48,54 62,46 76,54 76,70 62,78 48,70"/>
        <polygon points="222,38 236,30 250,38 250,54 236,62 222,54"/>
      </g>
      <ellipse cx="122" cy="175" rx="72" ry="12" fill="#6b4114" opacity="0.25"/>
      <!-- Giant overflowing honey puddle on table -->
      <path d="M56,166 C48,154 90,152 132,158 C176,154 218,162 208,176 C192,190 98,194 64,180 Z" fill="#f59f00" stroke="#9e5400" stroke-width="2"/>
      <ellipse cx="110" cy="172" rx="18" ry="4.5" fill="#ffe066" opacity="0.65"/>
      <!-- Plump glass honey jar brimming full -->
      <g>
        <path d="M88,68 C72,82 68,144 82,164 C94,174 150,174 162,164 C176,144 172,82 156,68 Z" fill="url(#hGold)" stroke="#5c3300" stroke-width="3"/>
        <!-- Glossy honey dome overflowing the lip -->
        <path d="M86,66 Q122,48 158,66 Q162,74 154,84 Q146,118 139,88 Q131,106 124,80 Q112,130 104,84 Q95,108 88,80 Z" fill="#ffb703" stroke="#8a4c00" stroke-width="2"/>
        <!-- Jar neck -->
        <rect x="88" y="54" width="68" height="14" rx="5" fill="#e9f5ff" stroke="#5c3300" stroke-width="2.6" opacity="0.65"/>
        <!-- Label -->
        <polygon points="100,108 144,108 152,126 144,144 100,144 92,126" fill="#fff8dc" stroke="#a66400" stroke-width="2"/>
        <text x="122" y="129" text-anchor="middle" font-size="10.5" font-weight="900" fill="#9c5100" font-family="sans-serif">HONEY</text>
        <!-- Specular glass shine -->
        <path d="M86,88 C80,114 82,140 90,154" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.58"/>
      </g>
      <!-- Wooden dipper streaming golden ribbon -->
      <g>
        <path d="M196,68 C196,112 184,132 184,166" fill="none" stroke="#f59f00" stroke-width="11" stroke-linecap="round"/>
        <path d="M194,76 C194,108 186,126 184,154" fill="none" stroke="#ffe066" stroke-width="4" stroke-linecap="round"/>
        <g transform="translate(198,64) rotate(28)">
          <rect x="0" y="-4" width="66" height="8" rx="4" fill="#c68642" stroke="#5c3300" stroke-width="2"/>
          <ellipse cx="-6" cy="0" rx="14" ry="11" fill="#d9964e" stroke="#5c3300" stroke-width="2"/>
          <line x1="-11" y1="-10" x2="-11" y2="10" stroke="#5c3300" stroke-width="1.6"/>
          <line x1="-5" y1="-11" x2="-5" y2="11" stroke="#5c3300" stroke-width="1.6"/>
          <line x1="1" y1="-10" x2="1" y2="10" stroke="#5c3300" stroke-width="1.6"/>
        </g>
      </g>
      <!-- Cute tiny bee -->
      <g transform="translate(64,46) rotate(-14)">
        <ellipse cx="-4" cy="-8" rx="8" ry="5" fill="#e8f7ff" stroke="#2c3e50" stroke-width="1.3" opacity="0.9"/>
        <ellipse cx="4" cy="-8" rx="7" ry="4.5" fill="#e8f7ff" stroke="#2c3e50" stroke-width="1.3" opacity="0.9"/>
        <ellipse cx="0" cy="0" rx="10" ry="7" fill="#ffd000" stroke="#2c3e50" stroke-width="1.6"/>
        <line x1="-3" y1="-6.5" x2="-3" y2="6.5" stroke="#2c3e50" stroke-width="2.4"/>
        <line x1="3" y1="-6.5" x2="3" y2="6.5" stroke="#2c3e50" stroke-width="2.4"/>
        <circle cx="-6" cy="-1" r="1.4" fill="#2c3e50"/>
      </g>
    `, 'A lot of honey');
  }

  function honeySmall() {
    return wrapSvg(`
      ${kitchenBg('#fffbe6', '#ffefad', '#e0ac69', '#b87d3b', 148)}
      <defs>
        <clipPath id="hSClip"><path d="M104,68 C90,82 88,144 100,162 C112,170 168,170 180,162 C192,144 190,82 176,68 Z"/></clipPath>
      </defs>
      <ellipse cx="140" cy="168" rx="46" ry="9" fill="#6b4114" opacity="0.22"/>
      <!-- Mostly empty clear glass jar -->
      <path d="M104,68 C90,82 88,144 100,162 C112,170 168,170 180,162 C192,144 190,82 176,68 Z" fill="#f3faff" opacity="0.88" stroke="#5c3300" stroke-width="3"/>
      <!-- Tiny thin layer of honey at bottom -->
      <g clip-path="url(#hSClip)">
        <rect x="86" y="150" width="108" height="24" fill="#f59f00"/>
        <ellipse cx="140" cy="150" rx="42" ry="6" fill="#ffd43b"/>
      </g>
      <rect x="108" y="52" width="64" height="16" rx="5" fill="#dff1ff" stroke="#5c3300" stroke-width="2.6"/>
      <path d="M106,82 C98,108 100,132 106,144" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
      <!-- Empty wooden lid resting beside -->
      <ellipse cx="218" cy="166" rx="22" ry="8" fill="#c7883f" stroke="#5c3300" stroke-width="2.2"/>
    `, 'A little honey');
  }

  /* ========================================================================
     8. SNOW (Uncountable)
     ======================================================================== */
  function snowBig() {
    let flakes = '';
    const r = mulberry32(1225);
    for (let i = 0; i < 42; i++) {
      const x = 10 + r() * 260;
      const y = 10 + r() * 145;
      const rad = 1.6 + r() * 3.4;
      flakes += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="#fff" opacity="${(0.55 + r()*0.45).toFixed(2)}"/>`;
    }
    return wrapSvg(`
      <defs>
        <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b6e9c"/>
          <stop offset="100%" stop-color="#a8d5f2"/>
        </linearGradient>
        <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#cce3f5"/>
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill="url(#winSky)"/>
      <!-- Pine tree heavily buried in snow -->
      <g transform="translate(212,68)">
        <polygon points="0,-24 -28,24 28,24" fill="#2d6a4f" stroke="#1b4332" stroke-width="2"/>
        <polygon points="0,2 -36,52 36,52" fill="#2d6a4f" stroke="#1b4332" stroke-width="2"/>
        <!-- Thick snow caps on pine -->
        <path d="M0,-24 L-16,4 Q0,12 16,4 Z" fill="#fff"/>
        <path d="M-22,22 Q0,36 22,22 L12,8 Q0,16 -12,8 Z" fill="#fff"/>
      </g>
      <!-- Wooden fence almost swallowed by snowdrifts -->
      <g fill="#8d6346" stroke="#4a301e" stroke-width="1.8">
        <rect x="34" y="96" width="12" height="44" rx="2"/>
        <rect x="74" y="88" width="12" height="48" rx="2"/>
        <rect x="114" y="92" width="12" height="44" rx="2"/>
        <rect x="28" y="108" width="106" height="8" rx="2"/>
      </g>
      <!-- Huge towering drifts of snow -->
      <path d="M-10,136 Q68,84 148,128 Q224,90 290,130 L290,210 L-10,210 Z" fill="url(#snowGrad)" stroke="#7ea8cc" stroke-width="2"/>
      <path d="M-10,162 Q92,102 186,158 Q240,136 290,152 L290,210 L-10,210 Z" fill="#ffffff" stroke="#8bb5d6" stroke-width="2.2"/>
      <path d="M36,162 Q104,132 168,162" fill="none" stroke="#c3dcf0" stroke-width="4" stroke-linecap="round"/>
      <!-- Thick snow pillows on fence tops -->
      <ellipse cx="40" cy="96" rx="10" ry="6" fill="#fff"/>
      <ellipse cx="80" cy="88" rx="10" ry="6" fill="#fff"/>
      <ellipse cx="120" cy="92" rx="10" ry="6" fill="#fff"/>
      ${flakes}
    `, 'A lot of snow');
  }

  function snowSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="winSkyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6b9ac4"/>
          <stop offset="100%" stop-color="#d4e6f5"/>
        </linearGradient>
      </defs>
      <rect width="280" height="122" fill="url(#winSkyS)"/>
      <!-- Mostly bare brown-slate winter ground -->
      <rect x="0" y="122" width="280" height="88" fill="#8b7d70"/>
      <!-- Cobblestone hints -->
      <g fill="#73665a" stroke="#5c5147" stroke-width="1.4" opacity="0.55">
        <ellipse cx="44" cy="148" rx="22" ry="10"/>
        <ellipse cx="104" cy="164" rx="28" ry="11"/>
        <ellipse cx="220" cy="152" rx="30" ry="12"/>
        <ellipse cx="188" cy="184" rx="26" ry="10"/>
        <ellipse cx="64" cy="186" rx="24" ry="9"/>
      </g>
      <!-- Tiny lone patch of snow in center -->
      <path d="M108,144 C118,132 162,130 172,144 C166,154 118,156 108,144 Z" fill="#ffffff" stroke="#a6c8e3" stroke-width="2"/>
      <ellipse cx="144" cy="142" rx="18" ry="5" fill="#e6f2fc" opacity="0.8"/>
      <!-- Two faint snowflakes -->
      <circle cx="88" cy="64" r="2.8" fill="#fff" opacity="0.85"/>
      <circle cx="192" cy="82" r="2.4" fill="#fff" opacity="0.8"/>
    `, 'A little snow');
  }

  /* ========================================================================
     9. TOYS (Countable)
     ======================================================================== */
  function toyDuck(x, y, s = 1) {
    return `
      <g transform="translate(${x},${y}) scale(${s})">
        <ellipse cx="0" cy="12" rx="17" ry="11" fill="#ffd60a" stroke="#2c3e50" stroke-width="2"/>
        <circle cx="-10" cy="-2" r="10" fill="#ffd60a" stroke="#2c3e50" stroke-width="2"/>
        <path d="M-19,0 Q-26,3 -18,6 Z" fill="#ff7d00" stroke="#2c3e50" stroke-width="1.6"/>
        <circle cx="-13" cy="-4" r="1.8" fill="#2c3e50"/>
        <path d="M-4,10 Q6,6 10,14 Q2,18 -4,10 Z" fill="#fcbf49" stroke="#2c3e50" stroke-width="1.4"/>
      </g>
    `;
  }

  function toyBlock(x, y, letter, fill, rot = 0, s = 1) {
    return `
      <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
        <rect x="-15" y="-15" width="30" height="30" rx="4" fill="${fill}" stroke="#2c3e50" stroke-width="2.2"/>
        <rect x="-10" y="-10" width="20" height="20" rx="2" fill="#fff" opacity="0.26"/>
        <text x="0" y="6" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="sans-serif">${letter}</text>
      </g>
    `;
  }

  function toyBall(x, y, rad) {
    return `
      <g transform="translate(${x},${y})">
        <circle cx="0" cy="0" r="${rad}" fill="#ff595e" stroke="#2c3e50" stroke-width="2.2"/>
        <path d="M-${rad*0.7},-${rad*0.7} Q0,0 ${rad*0.7},${rad*0.7}" fill="none" stroke="#ffd166" stroke-width="6"/>
        <path d="M-${rad*0.7},${rad*0.7} Q0,0 ${rad*0.7},-${rad*0.7}" fill="none" stroke="#3a86ff" stroke-width="6"/>
        <circle cx="0" cy="0" r="${rad}" fill="none" stroke="#2c3e50" stroke-width="2.2"/>
        <circle cx="-${rad*0.35}" cy="-${rad*0.35}" r="${rad*0.2}" fill="#fff" opacity="0.65"/>
      </g>
    `;
  }

  function toysBig() {
    return wrapSvg(`
      ${kitchenBg('#fff3e6', '#ffe4cc', '#d4f0dc', '#a9dec0', 148)}
      <!-- Playroom bunting hint -->
      <path d="M0,12 Q70,40 140,12 T280,12" fill="none" stroke="#9ca3af" stroke-width="1.6"/>
      <polygon points="36,24 52,24 44,40" fill="#ff595e"/>
      <polygon points="74,26 90,26 82,42" fill="#ffbe0b"/>
      <polygon points="184,22 200,22 192,38" fill="#3a86ff"/>
      <polygon points="222,20 238,20 230,36" fill="#06d6a0"/>
      <ellipse cx="140" cy="178" rx="108" ry="14" fill="#3d5a45" opacity="0.22"/>
      <!-- Overflowing toys peeking out the back -->
      <!-- Toy Rocket -->
      <g transform="translate(88,58) rotate(-18)">
        <path d="M0,-28 C12,-14 12,18 12,26 L-12,26 C-12,18 -12,-14 0,-28 Z" fill="#f1f5f9" stroke="#2c3e50" stroke-width="2"/>
        <path d="M0,-28 C6,-20 8,-14 9,-8 L-9,-8 C-8,-14 -6,-20 0,-28 Z" fill="#ef476f"/>
        <circle cx="0" cy="4" r="5" fill="#3a86ff" stroke="#2c3e50" stroke-width="1.6"/>
      </g>
      <!-- Teddy Bear head -->
      <g transform="translate(142,64)">
        <circle cx="-18" cy="-16" r="10" fill="#b07d4b" stroke="#2c3e50" stroke-width="2"/>
        <circle cx="18" cy="-16" r="10" fill="#b07d4b" stroke="#2c3e50" stroke-width="2"/>
        <circle cx="0" cy="0" r="22" fill="#c69158" stroke="#2c3e50" stroke-width="2.2"/>
        <ellipse cx="0" cy="6" rx="10" ry="8" fill="#f3d8b8"/>
        <circle cx="-8" cy="-4" r="2.8" fill="#2c3e50"/>
        <circle cx="8" cy="-4" r="2.8" fill="#2c3e50"/>
        <ellipse cx="0" cy="3" rx="3.5" ry="2.5" fill="#2c3e50"/>
      </g>
      <!-- Toy Robot -->
      <g transform="translate(196,68) rotate(10)">
        <line x1="0" y1="-26" x2="0" y2="-16" stroke="#2c3e50" stroke-width="2.2"/>
        <circle cx="0" cy="-28" r="4" fill="#ff595e" stroke="#2c3e50" stroke-width="1.4"/>
        <rect x="-16" y="-16" width="32" height="24" rx="5" fill="#4cc9f0" stroke="#2c3e50" stroke-width="2"/>
        <circle cx="-6" cy="-5" r="3.5" fill="#fff"/>
        <circle cx="6" cy="-5" r="3.5" fill="#fff"/>
        <circle cx="-6" cy="-5" r="1.5" fill="#2c3e50"/>
        <circle cx="6" cy="-5" r="1.5" fill="#2c3e50"/>
        <rect x="-7" y="2" width="14" height="3" rx="1" fill="#2c3e50"/>
      </g>
      <!-- Wooden Toy Chest -->
      <rect x="52" y="96" width="176" height="74" rx="8" fill="#c98849" stroke="#5c3614" stroke-width="3"/>
      <rect x="58" y="102" width="164" height="62" rx="4" fill="#dba060" opacity="0.6"/>
      <line x1="52" y1="126" x2="228" y2="126" stroke="#8a5223" stroke-width="2"/>
      <line x1="52" y1="150" x2="228" y2="150" stroke="#8a5223" stroke-width="2"/>
      <!-- Star badge on chest -->
      ${star5(140, 134, 15, 7, '#ffd166', '#5c3614', 2, 0)}
      <!-- Pile of toys spilling around chest -->
      ${toyBlock(62, 92, 'A', '#ef476f', -12, 0.92)}
      ${toyBlock(114, 90, 'B', '#3a86ff', 10, 0.92)}
      ${toyBlock(172, 92, 'C', '#06d6a0', -8, 0.92)}
      ${toyDuck(228, 152, 1.08)}
      ${toyBall(44, 162, 18)}
      ${toyBlock(82, 174, 'D', '#ffbe0b', 6, 0.95)}
      ${toyBlock(118, 178, 'E', '#8338ec', -8, 0.85)}
      <!-- Little toy car in front -->
      <g transform="translate(174,174)">
        <rect x="-20" y="-8" width="40" height="14" rx="5" fill="#ff595e" stroke="#2c3e50" stroke-width="2"/>
        <path d="M-12,-8 L-6,-18 L8,-18 L14,-8 Z" fill="#90e0ef" stroke="#2c3e50" stroke-width="1.8"/>
        <circle cx="-12" cy="7" r="6" fill="#2c3e50"/>
        <circle cx="12" cy="7" r="6" fill="#2c3e50"/>
        <circle cx="-12" cy="7" r="2.5" fill="#ffd166"/>
        <circle cx="12" cy="7" r="2.5" fill="#ffd166"/>
      </g>
    `, 'Lots of toys');
  }

  function toysSmall() {
    return wrapSvg(`
      ${kitchenBg('#fff3e6', '#ffe4cc', '#d4f0dc', '#a9dec0', 148)}
      <ellipse cx="140" cy="170" rx="108" ry="12" fill="#3d5a45" opacity="0.16"/>
      <!-- Clean open rug with just 3 simple toys spaced out -->
      ${toyBall(68, 152, 19)}
      ${toyBlock(140, 152, 'A', '#3a86ff', -4, 1.05)}
      ${toyDuck(214, 148, 1.1)}
    `, 'A few toys');
  }

  /* ========================================================================
     10. COOKIES (Countable)
     ======================================================================== */
  function singleCookie(x, y, rad, rot = 0) {
    return `
      <g transform="translate(${x},${y}) rotate(${rot})">
        <ellipse cx="0" cy="4" rx="${rad}" ry="${rad*0.72}" fill="#8c531e" opacity="0.35"/>
        <ellipse cx="0" cy="0" rx="${rad}" ry="${rad*0.72}" fill="#d9964e" stroke="#6d3e14" stroke-width="2"/>
        <ellipse cx="-2" cy="-2" rx="${rad*0.84}" ry="${rad*0.56}" fill="#e8ae66"/>
        <!-- Chocolate chips -->
        <ellipse cx="${-rad*0.36}" cy="${-rad*0.18}" rx="3.4" ry="2.5" fill="#4a2511"/>
        <ellipse cx="${rad*0.26}" cy="${-rad*0.2}" rx="3.2" ry="2.2" fill="#4a2511"/>
        <ellipse cx="${-rad*0.04}" cy="${rad*0.18}" rx="3.5" ry="2.4" fill="#4a2511"/>
        <ellipse cx="${rad*0.42}" cy="${rad*0.1}" rx="2.8" ry="2" fill="#4a2511"/>
        <ellipse cx="${-rad*0.45}" cy="${rad*0.2}" rx="2.6" ry="2" fill="#4a2511"/>
      </g>
    `;
  }

  function cookiesBig() {
    const stack = [
      [82,138,23,-8],[124,142,24,6],[164,142,24,-5],[202,136,22,12],
      [96,120,23,10],[140,122,25,-4],[182,120,23,7],
      [108,100,22,-9],[154,102,23,8],
      [124,82,22,5],[162,80,21,-12],
      [142,60,21,-4],[138,44,19,8]
    ];
    return wrapSvg(`
      ${kitchenBg('#fff0f5', '#ffdce8', '#f5e1c8', '#dfc19b', 146)}
      <ellipse cx="140" cy="172" rx="94" ry="15" fill="#704a2b" opacity="0.22"/>
      <!-- Wide ceramic platter -->
      <ellipse cx="140" cy="156" rx="96" ry="24" fill="#ffffff" stroke="#2c3e50" stroke-width="3"/>
      <ellipse cx="140" cy="153" rx="82" ry="18" fill="#edf4fb" stroke="#b9cde0" stroke-width="1.5"/>
      <!-- Big pyramid of 13 cookies -->
      ${stack.map(([x,y,r,rot]) => singleCookie(x, y, r, rot)).join('')}
      <!-- Crumbs scattered -->
      <circle cx="62" cy="174" r="2.5" fill="#b87635"/>
      <circle cx="72" cy="180" r="1.8" fill="#6d3e14"/>
      <circle cx="218" cy="176" r="2.8" fill="#b87635"/>
      <circle cx="206" cy="182" r="2" fill="#4a2511"/>
      ${sparkle4(186, 48, 7, '#fff', 0.9)}
      ${sparkle4(84, 62, 6, '#fff', 0.85)}
    `, 'A lot of cookies');
  }

  function cookiesSmall() {
    return wrapSvg(`
      ${kitchenBg('#fff0f5', '#ffdce8', '#f5e1c8', '#dfc19b', 146)}
      <ellipse cx="140" cy="166" rx="88" ry="14" fill="#704a2b" opacity="0.2"/>
      <!-- Crisp blue-rimmed plate -->
      <ellipse cx="140" cy="146" rx="86" ry="26" fill="#ffffff" stroke="#2c3e50" stroke-width="3"/>
      <ellipse cx="140" cy="145" rx="70" ry="19" fill="#e6f2fa" stroke="#7fb3d5" stroke-width="2"/>
      <!-- Just 3 neatly spaced cookies -->
      ${singleCookie(104, 146, 20, -6)}
      ${singleCookie(146, 136, 20, 8)}
      ${singleCookie(174, 150, 20, -10)}
      <circle cx="122" cy="160" r="2" fill="#6d3e14"/>
    `, 'A few cookies');
  }

  /* ========================================================================
     11. PENCILS (Countable)
     ======================================================================== */
  function singlePencil(x, y, len, color, rotDeg) {
    return `
      <g transform="translate(${x},${y}) rotate(${rotDeg})">
        <!-- Eraser -->
        <rect x="-5.5" y="${len*0.42}" width="11" height="12" rx="3" fill="#ff8fa3" stroke="#2c3e50" stroke-width="1.6"/>
        <!-- Metal ferrule -->
        <rect x="-6" y="${len*0.36}" width="12" height="9" fill="#cbd5e1" stroke="#2c3e50" stroke-width="1.6"/>
        <!-- Painted body -->
        <rect x="-5.5" y="${-len*0.32}" width="11" height="${len*0.68}" fill="${color}" stroke="#2c3e50" stroke-width="1.7"/>
        <line x1="-2" y1="${-len*0.30}" x2="-2" y2="${len*0.34}" stroke="#fff" stroke-width="2" opacity="0.4"/>
        <!-- Sharpened wood cone -->
        <polygon points="-5.5,${-len*0.32} 5.5,${-len*0.32} 0,${-len*0.52}" fill="#f3d5b5" stroke="#2c3e50" stroke-width="1.7" stroke-linejoin="round"/>
        <!-- Colored lead tip -->
        <polygon points="-2.4,${-len*0.43} 2.4,${-len*0.43} 0,${-len*0.52}" fill="${color}"/>
      </g>
    `;
  }

  function pencilsBig() {
    const palette = ['#ef476f','#ff6b35','#ff9f1c','#ffd166','#8ac926','#06d6a0','#118ab2','#3a86ff','#7209b7','#f72585','#00b4d8','#52b788','#ff595e','#ffbe0b','#8338ec','#2a9d8f'];
    let backFan = '';
    for (let i = 0; i < 16; i++) {
      const ang = -36 + i * 4.8;
      const offsetX = -32 + i * 4.2;
      const len = 112 + (i % 3) * 14;
      backFan += singlePencil(140 + offsetX, 92, len, palette[i], ang);
    }
    return wrapSvg(`
      ${kitchenBg('#f0f9ff', '#dff0ff', '#edd2ad', '#d1aa77', 150)}
      <ellipse cx="140" cy="176" rx="56" ry="10" fill="#6b4a26" opacity="0.22"/>
      <!-- Bursting fan of 16 rainbow pencils -->
      ${backFan}
      <!-- Teal ceramic holder mug -->
      <path d="M90,104 L190,104 L182,168 C178,176 102,176 98,168 Z" fill="#168aad" stroke="#2c3e50" stroke-width="3" stroke-linejoin="round"/>
      <rect x="92" y="126" width="96" height="10" fill="#d9ed92" opacity="0.88"/>
      <ellipse cx="140" cy="104" rx="50" ry="10" fill="#1e6091" stroke="#2c3e50" stroke-width="2.6"/>
      <path d="M104,114 L109,162" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.38"/>
    `, 'Lots of pencils');
  }

  function pencilsSmall() {
    return wrapSvg(`
      ${kitchenBg('#f0f9ff', '#dff0ff', '#edd2ad', '#d1aa77', 150)}
      <g opacity="0.2">
        <ellipse cx="100" cy="144" rx="54" ry="8" fill="#5e3e1b"/>
        <ellipse cx="138" cy="156" rx="56" ry="8" fill="#5e3e1b"/>
        <ellipse cx="164" cy="168" rx="54" ry="8" fill="#5e3e1b"/>
      </g>
      <!-- Just 3 clean colored pencils resting neatly on desk -->
      ${singlePencil(118, 134, 128, '#ef476f', -78)}
      ${singlePencil(144, 150, 126, '#ffbe0b', -82)}
      ${singlePencil(158, 166, 124, '#3a86ff', -74)}
    `, 'A few pencils');
  }

  /* ========================================================================
     12. STARS (Countable)
     ======================================================================== */
  function starsBig() {
    const r = mulberry32(777);
    let bgStars = '';
    for (let i = 0; i < 34; i++) {
      const cx = 10 + r() * 260;
      const cy = 10 + r() * 144;
      bgStars += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.9 + r()*2.2).toFixed(1)}" fill="#fff8c9" opacity="${(0.45 + r()*0.55).toFixed(2)}"/>`;
    }
    const bigStars = [
      [34,36,13],[86,28,11],[146,24,14],[202,42,12],[252,32,11],
      [62,76,15],[120,66,10],[176,80,14],[234,82,12],
      [28,112,10],[96,118,13],[154,118,11],[214,124,14],[258,122,9],
      [54,144,9],[132,146,10],[190,152,9]
    ];
    return wrapSvg(`
      <defs>
        <linearGradient id="nightB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1335"/>
          <stop offset="65%" stop-color="#1d2d6b"/>
          <stop offset="100%" stop-color="#354f8f"/>
        </linearGradient>
        <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#ffe570" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#ffe570" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="280" height="210" fill="url(#nightB)"/>
      ${bgStars}
      <!-- Glowing crescent moon corner -->
      <circle cx="242" cy="54" r="32" fill="url(#halo)" opacity="0.55"/>
      <path d="M244,32 A22,22 0 1,0 264,62 A17,17 0 1,1 244,32 Z" fill="#fff3b0"/>
      <!-- Dazzling crowd of big twinkling golden stars -->
      ${bigStars.map(([x,y,R], i) => `
        <circle cx="${x}" cy="${y}" r="${R*1.6}" fill="url(#halo)" opacity="0.55"/>
        ${i % 3 === 0 ? sparkle4(x, y, R*1.15, '#fff6b3', 0.95) : star5(x, y, R, R*0.46, '#ffd60a', '#fff8c2', 1, (i*19)%360)}
      `).join('')}
      <!-- Dark silhouetted hills -->
      <path d="M0,180 Q75,156 150,178 T280,170 L280,210 L0,210 Z" fill="#0d1736"/>
    `, 'A lot of stars');
  }

  function starsSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="nightS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1335"/>
          <stop offset="65%" stop-color="#1d2d6b"/>
          <stop offset="100%" stop-color="#354f8f"/>
        </linearGradient>
        <radialGradient id="haloS" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#ffe570" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#ffe570" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="280" height="210" fill="url(#nightS)"/>
      <!-- Just 3 crisp lonely stars -->
      <circle cx="68" cy="72" r="24" fill="url(#haloS)" opacity="0.6"/>
      ${star5(68, 72, 16, 7.5, '#ffd60a', '#fff8c2', 1.4, 8)}
      <circle cx="144" cy="48" r="28" fill="url(#haloS)" opacity="0.65"/>
      ${star5(144, 48, 19, 8.8, '#ffe047', '#fff8c2', 1.4, -10)}
      <circle cx="218" cy="84" r="24" fill="url(#haloS)" opacity="0.6"/>
      ${star5(218, 84, 15, 7, '#ffd60a', '#fff8c2', 1.4, 14)}
      <path d="M0,180 Q75,156 150,178 T280,170 L280,210 L0,210 Z" fill="#0d1736"/>
    `, 'A few stars');
  }

  /* ========================================================================
     13. APPLES (Countable)
     ======================================================================== */
  function singleApple(x, y, rad, isGreen = false, rot = 0) {
    const body = isGreen ? '#70c439' : '#e63946';
    const shade = isGreen ? '#4d9620' : '#a81824';
    return `
      <g transform="translate(${x},${y}) rotate(${rot})">
        <!-- Stem & leaf -->
        <path d="M0,${-rad*0.7} Q2,${-rad*1.25} 6,${-rad*1.3}" fill="none" stroke="#5c3a21" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M2,${-rad*0.95} Q12,${-rad*1.25} 14,${-rad*0.8} Q6,${-rad*0.6} 2,${-rad*0.95} Z" fill="#52b788" stroke="#1b4332" stroke-width="1.2"/>
        <!-- Plump heart apple shape -->
        <path d="M0,${-rad*0.62} C${rad*0.58},${-rad*1.12} ${rad*1.25},${-rad*0.42} ${rad*1.04},${rad*0.32} C${rad*0.85},${rad*0.98} ${rad*0.25},${rad*1.02} 0,${rad*0.82} C${-rad*0.25},${rad*1.02} ${-rad*0.85},${rad*0.98} ${-rad*1.04},${rad*0.32} C${-rad*1.25},${-rad*0.42} ${-rad*0.58},${-rad*1.12} 0,${-rad*0.62} Z" fill="${body}" stroke="#2c3e50" stroke-width="2"/>
        <path d="M${rad*0.22},${rad*0.78} C${rad*0.75},${rad*0.82} ${rad*1.02},${rad*0.25} ${rad*0.86},${-rad*0.28}" fill="none" stroke="${shade}" stroke-width="4" opacity="0.45"/>
        <ellipse cx="${-rad*0.42}" cy="${-rad*0.25}" rx="${rad*0.18}" ry="${rad*0.34}" transform="rotate(-18 ${-rad*0.42} ${-rad*0.25})" fill="#fff" opacity="0.58"/>
      </g>
    `;
  }

  function applesBig() {
    const pile = [
      [82,92,18,false,-10],[114,88,18,true,6],[146,84,19,false,-8],[178,90,18,false,10],[204,96,17,true,-5],
      [96,70,18,false,8],[132,64,19,true,-6],[168,68,18,false,12],
      [114,48,18,false,-4],[152,46,18,false,6],
      [134,34,17,true,4]
    ];
    let weave = '';
    for (let y = 108; y <= 162; y += 16) {
      weave += `<line x1="60" y1="${y}" x2="220" y2="${y}" stroke="#8c5828" stroke-width="2"/>`;
    }
    for (let x = 76; x <= 204; x += 24) {
      weave += `<line x1="${x}" y1="98" x2="${x}" y2="170" stroke="#8c5828" stroke-width="2"/>`;
    }
    return wrapSvg(`
      <defs>
        <linearGradient id="orchSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87ceeb"/>
          <stop offset="100%" stop-color="#e0f7e9"/>
        </linearGradient>
      </defs>
      <rect width="280" height="148" fill="url(#orchSky)"/>
      <path d="M0,136 Q90,108 180,134 T280,126 L280,210 L0,210 Z" fill="#95d5b2"/>
      <rect x="0" y="148" width="280" height="62" fill="#74c69d"/>
      <ellipse cx="140" cy="176" rx="92" ry="12" fill="#2d6a4f" opacity="0.24"/>
      <!-- Overflowing pyramid of orchard apples -->
      ${pile.map(([x,y,r,g,rot]) => singleApple(x, y, r, g, rot)).join('')}
      <!-- Woven wicker basket -->
      <path d="M58,98 L222,98 L206,168 C202,174 78,174 74,168 Z" fill="#d49a56" stroke="#5c3614" stroke-width="3" stroke-linejoin="round"/>
      <g opacity="0.65">${weave}</g>
      <rect x="52" y="92" width="176" height="14" rx="7" fill="#c0803c" stroke="#5c3614" stroke-width="2.6"/>
      <!-- 3 extra apples spilled onto grass -->
      ${singleApple(44, 174, 17, false, -14)}
      ${singleApple(236, 172, 17, true, 16)}
      ${singleApple(202, 182, 15, false, 6)}
    `, 'Lots of apples');
  }

  function applesSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="orchSkyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87ceeb"/>
          <stop offset="100%" stop-color="#e0f7e9"/>
        </linearGradient>
      </defs>
      <rect width="280" height="148" fill="url(#orchSkyS)"/>
      <rect x="0" y="148" width="280" height="62" fill="#74c69d"/>
      <ellipse cx="140" cy="174" rx="88" ry="11" fill="#2d6a4f" opacity="0.2"/>
      <!-- Small wooden board -->
      <rect x="56" y="156" width="168" height="20" rx="8" fill="#d49a56" stroke="#5c3614" stroke-width="2.8"/>
      <!-- Just 3 crisp apples -->
      ${singleApple(94, 138, 22, false, -6)}
      ${singleApple(142, 134, 23, true, 5)}
      ${singleApple(190, 140, 21, false, -10)}
    `, 'A few apples');
  }

  /* ========================================================================
     14. BALLOONS (Countable)
     ======================================================================== */
  function singleBalloon(x, y, rx, ry, color, stringEndX = 140, stringEndY = 200) {
    return `
      <g>
        <path d="M${x},${y + ry + 3} Q${(x+stringEndX)/2 + (x>140?10:-10)},${(y+stringEndY)/2} ${stringEndX},${stringEndY}" fill="none" stroke="#475569" stroke-width="1.5" opacity="0.7"/>
        <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="#2c3e50" stroke-width="2"/>
        <polygon points="${x-4},${y+ry+3} ${x+4},${y+ry+3} ${x},${y+ry-2}" fill="${color}" stroke="#2c3e50" stroke-width="1.4"/>
        <ellipse cx="${x - rx*0.34}" cy="${y - ry*0.34}" rx="${rx*0.22}" ry="${ry*0.34}" transform="rotate(-22 ${x - rx*0.34} ${y - ry*0.34})" fill="#fff" opacity="0.62"/>
      </g>
    `;
  }

  function balloonsBig() {
    const cluster = [
      [56,74,20,24,'#ff595e'],[96,52,21,25,'#ffbe0b'],[144,44,22,26,'#3a86ff'],[192,50,21,25,'#06d6a0'],[230,74,20,24,'#8338ec'],
      [78,94,20,24,'#f72585'],[122,78,22,26,'#ff6b35'],[168,78,22,26,'#4cc9f0'],[210,94,20,24,'#8ac926'],
      [52,118,19,23,'#fb8500'],[100,112,21,25,'#4895ef'],[142,108,22,26,'#ef476f'],[186,112,21,25,'#ffd166'],[228,120,19,23,'#f15bb5'],
      [140,136,20,24,'#00bbf9']
    ];
    return wrapSvg(`
      <defs>
        <linearGradient id="bSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a2d9ff"/>
          <stop offset="100%" stop-color="#eef9ff"/>
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill="url(#bSky)"/>
      <g fill="#fff" opacity="0.8">
        <ellipse cx="42" cy="34" rx="28" ry="12"/>
        <ellipse cx="242" cy="176" rx="34" ry="12"/>
      </g>
      <!-- Huge celebratory bouquet of 15 balloons -->
      ${cluster.map(([x,y,rx,ry,c]) => singleBalloon(x, y, rx, ry, c, 140, 206)).join('')}
      <!-- Tied bow at bottom -->
      <circle cx="140" cy="196" r="5" fill="#e63946" stroke="#2c3e50" stroke-width="1.6"/>
    `, 'Lots of balloons');
  }

  function balloonsSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="bSkyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a2d9ff"/>
          <stop offset="100%" stop-color="#eef9ff"/>
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill="url(#bSkyS)"/>
      <g fill="#fff" opacity="0.82">
        <ellipse cx="64" cy="40" rx="28" ry="11"/>
        <ellipse cx="222" cy="166" rx="32" ry="12"/>
      </g>
      <!-- Just 3 clean spaced balloons -->
      ${singleBalloon(82, 86, 22, 27, '#ff595e', 112, 198)}
      ${singleBalloon(142, 66, 23, 28, '#ffbe0b', 140, 198)}
      ${singleBalloon(202, 92, 22, 27, '#3a86ff', 168, 198)}
    `, 'A few balloons');
  }

  /* ========================================================================
     15. TREES (Countable — connects directly to the Jungle Chant!)
     ======================================================================== */
  function singleTree(x, y, s, shade = '#2d9c5a') {
    const hi = shade === '#1f7a44' ? '#38b068' : (shade === '#2d9c5a' ? '#52cc7a' : '#80ed99');
    return `
      <g transform="translate(${x},${y}) scale(${s})">
        <rect x="-5" y="0" width="10" height="32" rx="3" fill="#7f4f24" stroke="#3a210d" stroke-width="1.8"/>
        <circle cx="-13" cy="-8" r="14" fill="${shade}" stroke="#164226" stroke-width="1.8"/>
        <circle cx="13" cy="-8" r="14" fill="${shade}" stroke="#164226" stroke-width="1.8"/>
        <circle cx="0" cy="-18" r="17" fill="${shade}" stroke="#164226" stroke-width="1.8"/>
        <circle cx="0" cy="-18" r="11" fill="${hi}" opacity="0.65"/>
        <circle cx="-9" cy="-12" r="7" fill="${hi}" opacity="0.5"/>
      </g>
    `;
  }

  function treeStump(x, y, s = 1) {
    return `
      <g transform="translate(${x},${y}) scale(${s})">
        <path d="M-12,0 L-14,14 L14,14 L12,0 Z" fill="#8b5a2b" stroke="#3a210d" stroke-width="1.8"/>
        <ellipse cx="0" cy="0" rx="12" ry="4.5" fill="#e6c391" stroke="#3a210d" stroke-width="1.6"/>
        <ellipse cx="0" cy="0" rx="6" ry="2.2" fill="none" stroke="#b58352" stroke-width="1"/>
      </g>
    `;
  }

  function treesBig() {
    const back = [[26,112,0.88,'#1f7a44'],[68,108,0.92,'#1f7a44'],[112,106,0.9,'#1f7a44'],[156,108,0.92,'#1f7a44'],[200,106,0.9,'#1f7a44'],[244,112,0.88,'#1f7a44']];
    const mid = [[44,136,1.02,'#2d9c5a'],[92,132,1.08,'#2d9c5a'],[140,130,1.12,'#2d9c5a'],[188,132,1.06,'#2d9c5a'],[236,136,1.02,'#2d9c5a']];
    const front = [[22,160,1.1,'#3cb371'],[118,158,1.14,'#3cb371'],[212,160,1.12,'#3cb371'],[262,162,1.05,'#3cb371']];
    return wrapSvg(`
      <defs>
        <linearGradient id="jSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#64dfdf"/>
          <stop offset="100%" stop-color="#d8f3dc"/>
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill="url(#jSky)"/>
      <circle cx="220" cy="40" r="24" fill="#fff3b0" opacity="0.9"/>
      <path d="M0,130 Q75,92 150,124 T280,110 L280,210 L0,210 Z" fill="#52b788"/>
      <rect x="0" y="140" width="280" height="70" fill="#40916c"/>
      ${back.map(([x,y,s,c]) => singleTree(x,y,s,c)).join('')}
      ${mid.map(([x,y,s,c]) => singleTree(x,y,s,c)).join('')}
      ${front.map(([x,y,s,c]) => singleTree(x,y,s,c)).join('')}
    `, 'Lots of trees');
  }

  function treesSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="jSkyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffe5b4"/>
          <stop offset="100%" stop-color="#fff4d6"/>
        </linearGradient>
      </defs>
      <rect width="280" height="210" fill="url(#jSkyS)"/>
      <path d="M0,138 Q90,118 180,136 T280,130 L280,210 L0,210 Z" fill="#b7d397"/>
      <rect x="0" y="148" width="280" height="62" fill="#9cc27a"/>
      <!-- Old stumps reminding of the chant -->
      ${treeStump(38, 166, 0.9)}
      ${treeStump(108, 178, 1)}
      ${treeStump(172, 168, 0.85)}
      ${treeStump(242, 180, 0.95)}
      <!-- Just 3 lone standing trees -->
      ${singleTree(64, 134, 1.05, '#2d9c5a')}
      ${singleTree(142, 128, 1.15, '#2d9c5a')}
      ${singleTree(218, 136, 1.05, '#2d9c5a')}
    `, 'A few trees');
  }

  /* ========================================================================
     16. SHELLS (Countable)
     ======================================================================== */
  function shellScallop(x, y, s, fill, line, rot = 0) {
    return `
      <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
        <path d="M-16,6 C-20,-10 -8,-20 0,-20 C8,-20 20,-10 16,6 L6,12 L-6,12 Z" fill="${fill}" stroke="#2c3e50" stroke-width="2" stroke-linejoin="round"/>
        <path d="M0,12 L-10,-12 M0,12 L-4,-18 M0,12 L4,-18 M0,12 L10,-12" stroke="${line}" stroke-width="1.6"/>
        <rect x="-7" y="10" width="14" height="5" rx="2" fill="${fill}" stroke="#2c3e50" stroke-width="1.6"/>
      </g>
    `;
  }

  function shellSpiral(x, y, s, fill, rot = 0) {
    return `
      <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
        <ellipse cx="0" cy="0" rx="16" ry="13" fill="${fill}" stroke="#2c3e50" stroke-width="2"/>
        <path d="M-2,0 C-2,-4 4,-4 4,0 C4,6 -6,6 -6,-1 C-6,-9 9,-9 9,1" fill="none" stroke="#6c584c" stroke-width="2" stroke-linecap="round"/>
        <path d="M12,-8 L20,-4 L14,6" fill="${fill}" stroke="#2c3e50" stroke-width="1.6"/>
      </g>
    `;
  }

  function shellsBig() {
    const items = [
      ['sc',46,162,0.92,'#ffafcc','#c95c84',-18],['sp',84,166,0.95,'#f6bd60',12],['sc',124,168,0.98,'#ffd6a5','#d9822b',4],['sp',166,168,0.92,'#e2cfea',-15],['sc',208,166,0.95,'#ff9b85','#c14b34',16],['sp',240,158,0.85,'#a8dadc',-8],
      ['sp',66,142,0.9,'#f5ebe0',-22],['sc',106,140,0.96,'#f4a261','#b56022',-8],['sp',144,142,1,'#ffcad4',6],['sc',186,140,0.95,'#cdb4db','#7f5a96',12],['sp',224,136,0.88,'#ffe599',-10],
      ['sc',90,118,0.9,'#ffb5a7','#bf5c4a',12],['sp',130,116,0.92,'#b8f2e6',-8],['sc',168,118,0.9,'#ffd166','#b88514',-14],
      ['sc',128,96,0.88,'#ff758f','#a4133c',4]
    ];
    return wrapSvg(`
      <defs>
        <linearGradient id="shSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#48cae4"/>
          <stop offset="100%" stop-color="#caf0f8"/>
        </linearGradient>
      </defs>
      <rect width="280" height="84" fill="url(#shSky)"/>
      <path d="M0,78 Q70,66 140,78 T280,74 L280,108 L0,108 Z" fill="#0096c7"/>
      <path d="M0,104 Q70,92 140,104 T280,98 L280,118 L0,118 Z" fill="#f1faee"/>
      <rect x="0" y="108" width="280" height="102" fill="#f7dca4"/>
      <ellipse cx="142" cy="176" rx="112" ry="18" fill="#b0894a" opacity="0.22"/>
      <!-- Rich mound of 15 seashells -->
      ${items.map(it => it[0]==='sc'
        ? shellScallop(it[1],it[2],it[3],it[4],it[5],it[6])
        : shellSpiral(it[1],it[2],it[3],it[4],it[5])
      ).join('')}
    `, 'Lots of shells');
  }

  function shellsSmall() {
    return wrapSvg(`
      <defs>
        <linearGradient id="shSkyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#48cae4"/>
          <stop offset="100%" stop-color="#caf0f8"/>
        </linearGradient>
      </defs>
      <rect width="280" height="84" fill="url(#shSkyS)"/>
      <path d="M0,78 Q70,66 140,78 T280,74 L280,108 L0,108 Z" fill="#0096c7"/>
      <path d="M0,104 Q70,92 140,104 T280,98 L280,118 L0,118 Z" fill="#f1faee"/>
      <rect x="0" y="108" width="280" height="102" fill="#f7dca4"/>
      <!-- Just 3 distinct shells on open sandy beach -->
      ${shellScallop(74, 154, 1.15, '#ffafcc', '#c95c84', -10)}
      ${shellSpiral(144, 156, 1.18, '#f5ebe0', 8)}
      ${shellScallop(212, 152, 1.12, '#ffd166', '#b88514', 12)}
    `, 'A few shells');
  }

  /* ========================================================================
     MAP OF ALL 16 PAIRS (32 SCENES)
     ======================================================================== */
  const BUILDERS = {
    juice:    { big: juiceBig,    small: juiceSmall },
    cola:     { big: colaBig,     small: colaSmall },
    soup:     { big: soupBig,     small: soupSmall },
    paint:    { big: paintBig,    small: paintSmall },
    sand:     { big: sandBig,     small: sandSmall },
    rice:     { big: riceBig,     small: riceSmall },
    honey:    { big: honeyBig,    small: honeySmall },
    snow:     { big: snowBig,     small: snowSmall },
    toys:     { big: toysBig,     small: toysSmall },
    cookies:  { big: cookiesBig,  small: cookiesSmall },
    pencils:  { big: pencilsBig,  small: pencilsSmall },
    stars:    { big: starsBig,    small: starsSmall },
    apples:   { big: applesBig,   small: applesSmall },
    balloons: { big: balloonsBig, small: balloonsSmall },
    trees:    { big: treesBig,    small: treesSmall },
    shells:   { big: shellsBig,   small: shellsSmall }
  };

  /* ========================================================================
     ANIMATED JUNGLE PANORAMA (Game 2: Save the Jungle!)
     Shows 10 tree slots that dynamically regrow from stumps into lush canopy
     ======================================================================== */
  function renderJungleScene(treesPlanted, totalSlots = 10) {
    const pct = Math.max(0, Math.min(1, treesPlanted / totalSlots));
    const skyTop = pct >= 0.7 ? '#38b6ff' : (pct >= 0.4 ? '#78b8c9' : '#e09f56');
    const skyBot = pct >= 0.7 ? '#d8f8e1' : (pct >= 0.4 ? '#e8edd4' : '#f7d694');
    const grass = pct >= 0.7 ? '#3fa34d' : (pct >= 0.4 ? '#7fb069' : '#bfa867');

    // 10 artistic slots across the panorama (back row then front row)
    const slots = [
      { x: 110, y: 120, s: 0.92, c: '#1f7a44' },
      { x: 225, y: 114, s: 0.88, c: '#1f7a44' },
      { x: 350, y: 118, s: 0.94, c: '#1f7a44' },
      { x: 645, y: 116, s: 0.92, c: '#1f7a44' },
      { x: 775, y: 118, s: 0.90, c: '#1f7a44' },
      { x: 895, y: 122, s: 0.95, c: '#1f7a44' },
      { x: 165, y: 146, s: 1.15, c: '#2d9c5a' },
      { x: 295, y: 150, s: 1.12, c: '#2d9c5a' },
      { x: 705, y: 148, s: 1.18, c: '#2d9c5a' },
      { x: 838, y: 150, s: 1.12, c: '#2d9c5a' }
    ];

    const slotMarkup = slots.map((st, idx) => {
      if (idx < treesPlanted) {
        return `<g class="jungle-tree-pop" style="transform-origin:${st.x}px ${st.y + 30}px">${singleTree(st.x, st.y, st.s, st.c)}</g>`;
      }
      return treeStump(st.x, st.y + 20, st.s);
    }).join('');

    const birds = pct >= 0.5 ? `
      <g fill="none" stroke="#2c3e50" stroke-width="2.2" stroke-linecap="round" opacity="0.72">
        <path d="M440,42 Q448,34 456,42 Q464,34 472,42"/>
        <path d="M490,28 Q496,22 502,28 Q508,22 514,28"/>
        ${pct >= 0.8 ? '<path d="M555,46 Q562,38 569,46 Q576,38 583,46"/>' : ''}
      </g>
    ` : '';

    const flowers = pct >= 0.7 ? `
      <g>
        <circle cx="90" cy="166" r="4.5" fill="#ff595e"/><circle cx="90" cy="166" r="2" fill="#ffd166"/>
        <circle cx="385" cy="164" r="4.5" fill="#ffd166"/><circle cx="385" cy="164" r="2" fill="#fff"/>
        <circle cx="615" cy="168" r="4.5" fill="#ff595e"/><circle cx="615" cy="168" r="2" fill="#ffd166"/>
        <circle cx="920" cy="164" r="4.5" fill="#ffbe0b"/><circle cx="920" cy="164" r="2" fill="#fff"/>
      </g>
    ` : '';

    return uniqueify(`<svg viewBox="0 0 1000 185" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" style="display:block;">
      <defs>
        <linearGradient id="jpSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${skyTop}"/>
          <stop offset="100%" stop-color="${skyBot}"/>
        </linearGradient>
        <linearGradient id="jpRiver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#90e0ef"/>
          <stop offset="100%" stop-color="#0096c7"/>
        </linearGradient>
      </defs>
      <rect width="1000" height="185" fill="url(#jpSky)"/>
      <!-- Soft Sun -->
      <circle cx="500" cy="58" r="32" fill="#fff3b0" opacity="${0.55 + pct * 0.4}"/>
      <circle cx="500" cy="58" r="48" fill="#fff3b0" opacity="0.2"/>
      <!-- Clouds -->
      <g fill="#fff" opacity="0.72">
        <ellipse cx="160" cy="40" rx="46" ry="14"/>
        <ellipse cx="185" cy="32" rx="28" ry="12"/>
        <ellipse cx="810" cy="48" rx="52" ry="15"/>
        <ellipse cx="845" cy="38" rx="30" ry="12"/>
      </g>
      ${birds}
      <!-- Distant misty mountains -->
      <path d="M0,126 Q140,60 280,118 T560,108 T840,120 T1000,98 L1000,185 L0,185 Z" fill="#6d9f8c" opacity="0.5"/>
      <!-- Main grassy hills -->
      <path d="M0,136 Q240,108 500,132 Q760,108 1000,132 L1000,185 L0,185 Z" fill="${grass}"/>
      <!-- Winding jungle stream right down center -->
      <path d="M468,125 C430,148 530,160 462,185 L556,185 C612,158 518,148 526,125 Z" fill="url(#jpRiver)" opacity="0.88"/>
      <path d="M482,152 Q502,148 520,152" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"/>
      <path d="M486,170 Q512,166 534,170" fill="none" stroke="#fff" stroke-width="2" opacity="0.65"/>
      ${slotMarkup}
      ${flowers}
      ${pct === 1 ? sparkle4(440, 88, 12, '#fff', 0.9) + sparkle4(565, 84, 14, '#fff', 0.9) + sparkle4(500, 114, 10, '#fff', 0.85) : ''}
    </svg>`);
  }

  /* Compact raw SVG export helper for gallery.html */
  function getRaw(nounKey, size) {
    const pair = BUILDERS[nounKey];
    if (!pair || !pair[size]) return '';
    return pair[size]();
  }

  function render(nounKey, size) {
    return uniqueify(getRaw(nounKey, size));
  }

  global.SVGFactory = {
    render,
    getRaw,
    renderJungleScene,
    uniqueify,
    keys: Object.keys(BUILDERS)
  };
})(window);
