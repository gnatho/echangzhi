(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuickTapIllustrations = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function wrap(body, bg) {
    var fill = bg || '#f8fafc';
    return (
      '<svg viewBox="0 0 160 120" width="100%" height="100%" aria-hidden="true">' +
      '<rect width="160" height="120" rx="14" fill="' + fill + '"/>' +
      body +
      '</svg>'
    );
  }

  function car(color, roofColor) {
    return wrap(
      '<rect x="0" y="92" width="160" height="28" fill="#cbd5e1"/>' +
      '<path d="M24 72 L42 46 Q46 42 54 42 L104 42 Q112 42 117 48 L134 70 Q142 72 142 82 L142 90 L18 90 L18 80 Q18 72 24 72 Z" fill="' + color + '" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M48 48 L98 48 L112 68 L36 68 Z" fill="' + (roofColor || '#e0f2fe') + '" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<line x1="76" y1="48" x2="76" y2="68" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="46" cy="90" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="46" cy="90" r="6" fill="#e2e8f0"/>' +
      '<circle cx="114" cy="90" r="14" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="114" cy="90" r="6" fill="#e2e8f0"/>' +
      '<rect x="132" y="75" width="9" height="6" rx="2" fill="#fde047"/>',
      '#e0f2fe'
    );
  }

  function numberBadge(num, bg, fg) {
    return wrap(
      '<circle cx="80" cy="60" r="44" fill="' + bg + '" stroke="#0f172a" stroke-width="4"/>' +
      '<text x="80" y="77" text-anchor="middle" font-family="Arial Rounded MT Bold, Segoe UI, sans-serif" font-size="56" font-weight="900" fill="' + fg + '">' + num + '</text>',
      '#f1f5f9'
    );
  }

  function star(color) {
    return wrap(
      '<polygon points="80,14 96,46 132,50 105,74 112,108 80,91 48,108 55,74 28,50 64,46" fill="' + color + '" stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="70" cy="58" r="3.5" fill="#0f172a"/>' +
      '<circle cx="90" cy="58" r="3.5" fill="#0f172a"/>' +
      '<path d="M72 70 Q80 77 88 70" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>',
      '#f8fafc'
    );
  }

  function bird(x, y, scale) {
    return (
      '<g transform="translate(' + x + ',' + y + ') scale(' + (scale || 1) + ')">' +
      '<ellipse cx="0" cy="0" rx="14" ry="11" fill="#38bdf8" stroke="#0f172a" stroke-width="2.2"/>' +
      '<circle cx="10" cy="-7" r="8" fill="#38bdf8" stroke="#0f172a" stroke-width="2.2"/>' +
      '<polygon points="17,-7 24,-4 17,-1" fill="#f97316" stroke="#0f172a" stroke-width="1.5"/>' +
      '<circle cx="12" cy="-9" r="2" fill="#0f172a"/>' +
      '<path d="M-8 -2 Q-2 -11 5 -2 Z" fill="#0284c7" stroke="#0f172a" stroke-width="1.8"/>' +
      '<polygon points="-13,0 -21,-6 -18,4" fill="#0284c7" stroke="#0f172a" stroke-width="1.8"/>' +
      '</g>'
    );
  }

  function birdsCount(n) {
    var coords = {
      1: [[80, 62, 1.35]],
      2: [[52, 62, 1.05], [108, 62, 1.05]],
      3: [[42, 46, 0.9], [82, 74, 0.9], [118, 46, 0.9]],
      4: [[44, 42, 0.85], [112, 42, 0.85], [44, 82, 0.85], [112, 82, 0.85]]
    };
    var items = (coords[n] || coords[1]).map(function (c) { return bird(c[0], c[1], c[2]); }).join('');
    return wrap(
      '<line x1="16" y1="98" x2="144" y2="98" stroke="#84cc16" stroke-width="6" stroke-linecap="round"/>' +
      items,
      '#ecfeff'
    );
  }

  function applesBowl(n) {
    var pos = {
      1: [[80, 56]],
      2: [[64, 56], [96, 56]],
      3: [[55, 58], [80, 50], [105, 58]],
      5: [[48, 60], [64, 56], [80, 52], [96, 56], [112, 60]]
    };
    var apples = (pos[n] || pos[1]).map(function (p) {
      return (
        '<g transform="translate(' + p[0] + ',' + p[1] + ')">' +
        '<circle cx="0" cy="0" r="13" fill="#ef4444" stroke="#0f172a" stroke-width="2.2"/>' +
        '<path d="M0 -13 Q4 -21 9 -18" fill="none" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="5" cy="-16" rx="5" ry="3" fill="#22c55e" stroke="#0f172a" stroke-width="1.5"/>' +
        '</g>'
      );
    }).join('');
    return wrap(
      apples +
      '<path d="M30 62 L130 62 Q122 100 80 100 Q38 100 30 62 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>',
      '#fefce8'
    );
  }

  function ballSize(r) {
    return wrap(
      '<circle cx="80" cy="60" r="' + r + '" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>' +
      '<circle cx="80" cy="60" r="' + (r * 0.34) + '" fill="#0f172a"/>' +
      '<line x1="80" y1="' + (60 - r) + '" x2="80" y2="' + (60 - r * 0.34) + '" stroke="#0f172a" stroke-width="2"/>' +
      '<line x1="' + (80 - r * 0.85) + '" y1="' + (60 + r * 0.45) + '" x2="' + (80 - r * 0.28) + '" y2="' + (60 + r * 0.16) + '" stroke="#0f172a" stroke-width="2"/>' +
      '<line x1="' + (80 + r * 0.85) + '" y1="' + (60 + r * 0.45) + '" x2="' + (80 + r * 0.28) + '" y2="' + (60 + r * 0.16) + '" stroke="#0f172a" stroke-width="2"/>',
      '#ecfccb'
    );
  }

  function treeHeight(heightPx, canopyR, label) {
    var groundY = 104;
    var trunkTop = groundY - heightPx;
    return wrap(
      '<rect x="0" y="102" width="160" height="18" fill="#86efac"/>' +
      '<rect x="73" y="' + trunkTop + '" width="14" height="' + heightPx + '" fill="#92400e" stroke="#0f172a" stroke-width="2.2"/>' +
      '<circle cx="80" cy="' + (trunkTop - canopyR * 0.45) + '" r="' + canopyR + '" fill="#22c55e" stroke="#0f172a" stroke-width="2.5"/>' +
      (label || ''),
      '#eff6ff'
    );
  }

  function kidPerson(x, y, shirt, hair, hatColor) {
    return (
      '<g transform="translate(' + x + ',' + y + ')">' +
      '<rect x="-9" y="12" width="18" height="22" rx="6" fill="' + shirt + '" stroke="#0f172a" stroke-width="2.2"/>' +
      '<line x1="-5" y1="34" x2="-6" y2="47" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="5" y1="34" x2="6" y2="47" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="0" cy="0" r="12" fill="#fed7aa" stroke="#0f172a" stroke-width="2.2"/>' +
      '<path d="M-12 -2 Q0 -16 12 -2 Z" fill="' + hair + '" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="-4" cy="0" r="1.7" fill="#0f172a"/>' +
      '<circle cx="4" cy="0" r="1.7" fill="#0f172a"/>' +
      '<path d="M-4 5 Q0 8 4 5" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>' +
      (hatColor
        ? '<path d="M-13 -4 Q0 -20 13 -4 Z" fill="' + hatColor + '" stroke="#0f172a" stroke-width="2"/>' +
          '<rect x="-16" y="-5" width="32" height="4" rx="2" fill="' + hatColor + '" stroke="#0f172a" stroke-width="1.8"/>'
        : '') +
      '</g>'
    );
  }

  function catSprite(x, y) {
    return (
      '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M12 6 Q24 2 22 -8" fill="none" stroke="#f97316" stroke-width="4.5" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="6" rx="14" ry="10" fill="#fb923c" stroke="#0f172a" stroke-width="2.2"/>' +
      '<polygon points="-12,-8 -14,-21 -3,-13" fill="#fb923c" stroke="#0f172a" stroke-width="2"/>' +
      '<polygon points="4,-13 14,-21 12,-8" fill="#fb923c" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="0" cy="-6" r="11" fill="#fb923c" stroke="#0f172a" stroke-width="2.2"/>' +
      '<circle cx="-4" cy="-7" r="1.8" fill="#0f172a"/>' +
      '<circle cx="4" cy="-7" r="1.8" fill="#0f172a"/>' +
      '<polygon points="0,-4 -2,-2 2,-2" fill="#f43f5e"/>' +
      '</g>'
    );
  }

  function balloons(count, color) {
    var xs = count === 1 ? [80] : count === 2 ? [60, 100] : [45, 80, 115];
    var parts = xs.map(function (x, i) {
      var y = (i % 2 === 0) ? 40 : 34;
      return (
        '<path d="M' + x + ' ' + (y + 22) + ' Q' + (x + 5) + ' 82 ' + x + ' 105" fill="none" stroke="#475569" stroke-width="2"/>' +
        '<ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="22" fill="' + color + '" stroke="#0f172a" stroke-width="2.5"/>' +
        '<ellipse cx="' + (x - 5) + '" cy="' + (y - 7) + '" rx="4" ry="7" fill="#ffffff" opacity="0.45"/>'
      );
    }).join('');
    return wrap(parts, '#f0f9ff');
  }

  var SVGS = {
    giraffe: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bef264"/>' +
      '<rect x="66" y="34" width="18" height="46" rx="6" fill="#facc15" stroke="#0f172a" stroke-width="2.6"/>' +
      '<ellipse cx="84" cy="80" rx="24" ry="15" fill="#facc15" stroke="#0f172a" stroke-width="2.8"/>' +
      '<rect x="65" y="90" width="7" height="22" fill="#facc15" stroke="#0f172a" stroke-width="2.2"/>' +
      '<rect x="94" y="90" width="7" height="22" fill="#facc15" stroke="#0f172a" stroke-width="2.2"/>' +
      '<circle cx="72" cy="24" r="13" fill="#facc15" stroke="#0f172a" stroke-width="2.6"/>' +
      '<line x1="67" y1="12" x2="65" y2="5" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>' +
      '<line x1="77" y1="12" x2="79" y2="5" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="65" cy="5" r="3" fill="#92400e"/>' +
      '<circle cx="79" cy="5" r="3" fill="#92400e"/>' +
      '<circle cx="68" cy="22" r="2.2" fill="#0f172a"/>' +
      '<circle cx="75" cy="48" r="4" fill="#b45309"/>' +
      '<circle cx="73" cy="64" r="4.5" fill="#b45309"/>' +
      '<circle cx="88" cy="79" r="5" fill="#b45309"/>',
      '#fef9c3'
    ),

    car_blue: car('#2563eb'),
    car_red: car('#ef4444'),
    car_yellow: car('#eab308'),
    car_green: car('#16a34a'),

    num_7: numberBadge('7', '#38bdf8', '#0f172a'),
    num_3: numberBadge('3', '#fb923c', '#0f172a'),
    num_5: numberBadge('5', '#a78bfa', '#0f172a'),
    num_9: numberBadge('9', '#4ade80', '#0f172a'),

    star_yellow: star('#facc15'),
    star_blue: star('#3b82f6'),
    star_red: star('#ef4444'),
    star_purple: star('#a855f7'),

    shape_triangle: wrap('<polygon points="80,18 134,102 26,102" fill="#f97316" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>', '#fff7ed'),
    shape_circle: wrap('<circle cx="80" cy="60" r="42" fill="#3b82f6" stroke="#0f172a" stroke-width="4"/>', '#eff6ff'),
    shape_square: wrap('<rect x="38" y="18" width="84" height="84" rx="6" fill="#22c55e" stroke="#0f172a" stroke-width="4"/>', '#f0fdf4'),
    shape_heart: wrap('<path d="M80 100 C30 68 24 30 52 22 C68 18 80 34 80 34 C80 34 92 18 108 22 C136 30 130 68 80 100 Z" fill="#ec4899" stroke="#0f172a" stroke-width="4"/>', '#fdf2f8'),

    weather_sun: wrap(
      '<circle cx="80" cy="60" r="28" fill="#facc15" stroke="#ea580c" stroke-width="3.5"/>' +
      '<g stroke="#f59e0b" stroke-width="5" stroke-linecap="round">' +
      '<line x1="80" y1="12" x2="80" y2="23"/><line x1="80" y1="97" x2="80" y2="108"/>' +
      '<line x1="32" y1="60" x2="43" y2="60"/><line x1="117" y1="60" x2="128" y2="60"/>' +
      '<line x1="46" y1="26" x2="54" y2="34"/><line x1="106" y1="86" x2="114" y2="94"/>' +
      '<line x1="114" y1="26" x2="106" y2="34"/><line x1="54" y1="86" x2="46" y2="94"/>' +
      '</g>',
      '#e0f2fe'
    ),
    weather_rain: wrap(
      '<path d="M42 62 Q38 40 58 36 Q68 20 92 26 Q116 26 118 50 Q128 54 124 66 Q120 72 110 72 L48 72 Q36 72 42 62 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="3"/>' +
      '<g stroke="#2563eb" stroke-width="4" stroke-linecap="round">' +
      '<line x1="54" y1="82" x2="48" y2="98"/><line x1="80" y1="82" x2="74" y2="98"/><line x1="106" y1="82" x2="100" y2="98"/>' +
      '</g>',
      '#dbeafe'
    ),
    weather_snow: wrap(
      '<path d="M42 60 Q38 38 58 34 Q68 18 92 24 Q116 24 118 48 Q128 52 124 64 Q120 70 110 70 L48 70 Q36 70 42 60 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>' +
      '<circle cx="54" cy="88" r="5" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/>' +
      '<circle cx="80" cy="96" r="5" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/>' +
      '<circle cx="106" cy="86" r="5" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/>',
      '#e0f2fe'
    ),
    weather_moon: wrap(
      '<path d="M96 22 A38 38 0 1 0 112 92 A30 30 0 1 1 96 22 Z" fill="#fde047" stroke="#f59e0b" stroke-width="3"/>' +
      '<circle cx="116" cy="36" r="3" fill="#ffffff"/><circle cx="44" cy="34" r="2.5" fill="#ffffff"/><circle cx="122" cy="66" r="2.5" fill="#ffffff"/>',
      '#1e293b'
    ),

    writing_pen: wrap(
      '<g transform="translate(80,60) rotate(-35)">' +
      '<rect x="-42" y="-10" width="76" height="20" rx="5" fill="#2563eb" stroke="#0f172a" stroke-width="2.8"/>' +
      '<polygon points="34,-10 56,0 34,10" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<circle cx="54" cy="0" r="2.5" fill="#0f172a"/>' +
      '<rect x="-46" y="-8" width="12" height="16" rx="3" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>' +
      '<line x1="-18" y1="-10" x2="12" y2="-10" stroke="#93c5fd" stroke-width="3"/>' +
      '</g>',
      '#f1f5f9'
    ),
    computer_mouse: wrap(
      '<path d="M80 20 C54 20 40 38 40 62 L40 76 C40 96 56 108 80 108 C104 108 120 96 120 76 L120 62 C120 38 106 20 80 20 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="4"/>' +
      '<path d="M80 21 L80 54" stroke="#0f172a" stroke-width="3.5"/>' +
      '<rect x="74" y="34" width="12" height="18" rx="6" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/>' +
      '<path d="M42 62 Q80 70 118 62" fill="none" stroke="#94a3b8" stroke-width="2.5"/>',
      '#f1f5f9'
    ),

    birds_1: birdsCount(1),
    birds_2: birdsCount(2),
    birds_3: birdsCount(3),
    birds_4: birdsCount(4),

    apples_1: applesBowl(1),
    apples_2: applesBowl(2),
    apples_3: applesBowl(3),
    apples_5: applesBowl(5),

    ball_big: ballSize(44),
    ball_medium: ballSize(30),
    ball_small: ballSize(19),
    ball_tiny: ballSize(11),

    shoes: wrap(
      '<path d="M26 78 L26 52 L48 52 L60 66 L76 68 Q84 70 84 82 L26 82 Z" fill="#2563eb" stroke="#0f172a" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<rect x="24" y="80" width="62" height="8" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>' +
      '<path d="M84 62 L84 36 L106 36 L118 50 L134 52 Q142 54 142 66 L84 66 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<rect x="82" y="64" width="62" height="8" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>',
      '#eff6ff'
    ),
    hat: wrap(
      '<path d="M38 66 Q40 28 80 28 Q120 28 122 66 Z" fill="#f97316" stroke="#0f172a" stroke-width="3"/>' +
      '<ellipse cx="80" cy="68" rx="56" ry="12" fill="#ea580c" stroke="#0f172a" stroke-width="3"/>' +
      '<rect x="42" y="54" width="76" height="9" fill="#fde047" stroke="#0f172a" stroke-width="2"/>',
      '#fff7ed'
    ),
    glasses: wrap(
      '<circle cx="52" cy="62" r="22" fill="#bfdbfe" stroke="#0f172a" stroke-width="4"/>' +
      '<circle cx="108" cy="62" r="22" fill="#bfdbfe" stroke="#0f172a" stroke-width="4"/>' +
      '<path d="M74 60 Q80 54 86 60" fill="none" stroke="#0f172a" stroke-width="4"/>' +
      '<line x1="20" y1="54" x2="30" y2="58" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="130" y1="58" x2="140" y2="54" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>',
      '#f8fafc'
    ),
    backpack: wrap(
      '<path d="M58 24 Q80 12 102 24" fill="none" stroke="#0f172a" stroke-width="5"/>' +
      '<rect x="44" y="28" width="72" height="72" rx="22" fill="#16a34a" stroke="#0f172a" stroke-width="3.2"/>' +
      '<rect x="54" y="58" width="52" height="30" rx="10" fill="#4ade80" stroke="#0f172a" stroke-width="2.5"/>' +
      '<line x1="56" y1="70" x2="104" y2="70" stroke="#0f172a" stroke-width="2.5"/>',
      '#f0fdf4'
    ),

    birthday_cake: wrap(
      '<rect x="34" y="56" width="92" height="44" rx="10" fill="#f472b6" stroke="#0f172a" stroke-width="3"/>' +
      '<path d="M34 64 Q49 74 64 64 Q80 74 96 64 Q111 74 126 64 L126 56 L34 56 Z" fill="#ffffff"/>' +
      '<rect x="54" y="34" width="8" height="22" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/>' +
      '<rect x="76" y="30" width="8" height="26" fill="#facc15" stroke="#0f172a" stroke-width="2"/>' +
      '<rect x="98" y="34" width="8" height="22" fill="#4ade80" stroke="#0f172a" stroke-width="2"/>' +
      '<ellipse cx="58" cy="27" rx="4" ry="6" fill="#f97316"/>' +
      '<ellipse cx="80" cy="23" rx="4" ry="6" fill="#f97316"/>' +
      '<ellipse cx="102" cy="27" rx="4" ry="6" fill="#f97316"/>',
      '#fdf2f8'
    ),
    sandwich: wrap(
      '<polygon points="28,74 80,28 132,74" fill="#fde68a" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="28" y="72" width="104" height="8" rx="3" fill="#22c55e" stroke="#0f172a" stroke-width="2"/>' +
      '<rect x="28" y="80" width="104" height="8" rx="3" fill="#facc15" stroke="#0f172a" stroke-width="2"/>' +
      '<rect x="28" y="88" width="104" height="12" rx="4" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>',
      '#fefce8'
    ),
    carrot: wrap(
      '<path d="M52 46 Q80 28 132 70 Q92 94 52 46 Z" fill="#f97316" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M52 46 L30 28 M54 44 L44 22 M50 48 L24 44" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>',
      '#fff7ed'
    ),

    // Challenge Scenes
    scene_boy_bike: wrap(
      '<rect x="0" y="94" width="160" height="26" fill="#bbf7d0"/>' +
      '<circle cx="48" cy="86" r="18" fill="none" stroke="#1e293b" stroke-width="4"/>' +
      '<circle cx="114" cy="86" r="18" fill="none" stroke="#1e293b" stroke-width="4"/>' +
      '<path d="M48 86 L76 62 L104 62 L114 86 M76 62 L82 86 L48 86" fill="none" stroke="#ef4444" stroke-width="4" stroke-linejoin="round"/>' +
      '<line x1="100" y1="52" x2="112" y2="52" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="104" y1="62" x2="104" y2="52" stroke="#1e293b" stroke-width="3.5"/>' +
      kidPerson(74, 34, '#3b82f6', '#78350f', null),
      '#e0f2fe'
    ),
    scene_boy_reading: wrap(
      '<rect x="0" y="94" width="160" height="26" fill="#fef3c7"/>' +
      kidPerson(80, 38, '#22c55e', '#78350f', null) +
      '<polygon points="50,62 80,68 80,92 50,86" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>' +
      '<polygon points="110,62 80,68 80,92 110,86" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/>',
      '#fefce8'
    ),
    scene_boy_swimming: wrap(
      '<rect x="0" y="64" width="160" height="56" fill="#38bdf8"/>' +
      '<path d="M0 66 Q20 58 40 66 T80 66 T120 66 T160 66" fill="none" stroke="#ffffff" stroke-width="4"/>' +
      '<circle cx="62" cy="52" r="13" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>' +
      '<path d="M49 50 Q62 36 75 50 Z" fill="#78350f"/>' +
      '<circle cx="58" cy="52" r="2" fill="#0f172a"/><circle cx="66" cy="52" r="2" fill="#0f172a"/>' +
      '<path d="M74 62 Q96 42 114 60" fill="none" stroke="#fed7aa" stroke-width="7" stroke-linecap="round"/>',
      '#e0f2fe'
    ),
    scene_boy_sleeping: wrap(
      '<rect x="24" y="68" width="112" height="32" rx="8" fill="#6366f1" stroke="#0f172a" stroke-width="2.8"/>' +
      '<rect x="28" y="56" width="32" height="16" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>' +
      '<circle cx="46" cy="54" r="12" fill="#fed7aa" stroke="#0f172a" stroke-width="2.2"/>' +
      '<path d="M40 54 L46 54 M49 54 L54 54" stroke="#0f172a" stroke-width="2"/>' +
      '<text x="98" y="40" font-size="18" font-weight="900" fill="#4338ca">Z z z</text>',
      '#eef2ff'
    ),

    scene_girl_behind_tree: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bbf7d0"/>' +
      // Girl first (behind trunk!)
      kidPerson(102, 44, '#ec4899', '#92400e', null) +
      // Tree in front covering part of girl
      '<rect x="64" y="54" width="28" height="48" fill="#92400e" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="78" cy="40" r="32" fill="#22c55e" stroke="#0f172a" stroke-width="2.8"/>',
      '#eff6ff'
    ),
    scene_girl_infront_tree: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bbf7d0"/>' +
      '<rect x="66" y="48" width="26" height="52" fill="#92400e" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="79" cy="36" r="30" fill="#22c55e" stroke="#0f172a" stroke-width="2.8"/>' +
      // Girl in front of tree
      kidPerson(79, 58, '#ec4899', '#92400e', null),
      '#eff6ff'
    ),
    scene_girl_under_tree: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bbf7d0"/>' +
      '<rect x="34" y="42" width="22" height="58" fill="#92400e" stroke="#0f172a" stroke-width="2.5"/>' +
      '<ellipse cx="76" cy="32" rx="54" ry="24" fill="#22c55e" stroke="#0f172a" stroke-width="2.8"/>' +
      kidPerson(96, 60, '#ec4899', '#92400e', null),
      '#eff6ff'
    ),
    scene_girl_beside_tree: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bbf7d0"/>' +
      '<rect x="36" y="50" width="22" height="50" fill="#92400e" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="47" cy="38" r="28" fill="#22c55e" stroke="#0f172a" stroke-width="2.8"/>' +
      kidPerson(118, 54, '#ec4899', '#92400e', null),
      '#eff6ff'
    ),

    scene_two_football: wrap(
      '<rect x="0" y="88" width="160" height="32" fill="#86efac"/>' +
      kidPerson(42, 46, '#3b82f6', '#78350f', null) +
      kidPerson(118, 46, '#ef4444', '#1e293b', null) +
      '<circle cx="80" cy="86" r="12" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="80" cy="86" r="4.5" fill="#0f172a"/>',
      '#e0f2fe'
    ),
    scene_one_football: wrap(
      '<rect x="0" y="88" width="160" height="32" fill="#86efac"/>' +
      kidPerson(64, 46, '#3b82f6', '#78350f', null) +
      '<circle cx="104" cy="86" r="12" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="104" cy="86" r="4.5" fill="#0f172a"/>',
      '#e0f2fe'
    ),
    scene_two_painting: wrap(
      '<rect x="52" y="34" width="56" height="44" rx="4" fill="#ffffff" stroke="#92400e" stroke-width="3"/>' +
      '<circle cx="80" cy="56" r="12" fill="#facc15"/>' +
      kidPerson(32, 54, '#a855f7', '#78350f', null) +
      kidPerson(128, 54, '#14b8a6', '#1e293b', null),
      '#fef3c7'
    ),
    scene_two_reading: wrap(
      '<rect x="0" y="92" width="160" height="28" fill="#fde68a"/>' +
      kidPerson(48, 46, '#22c55e', '#78350f', null) +
      kidPerson(112, 46, '#f97316', '#1e293b', null) +
      '<rect x="34" y="64" width="28" height="20" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>' +
      '<rect x="98" y="64" width="28" height="20" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>',
      '#fefce8'
    ),

    animal_mouse: wrap(
      '<path d="M40 78 Q18 74 22 58" fill="none" stroke="#f472b6" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="76" cy="76" rx="28" ry="18" fill="#94a3b8" stroke="#0f172a" stroke-width="2.6"/>' +
      '<circle cx="96" cy="54" r="12" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.4"/>' +
      '<circle cx="96" cy="54" r="6" fill="#fbcfe8"/>' +
      '<circle cx="104" cy="72" r="3" fill="#0f172a"/>' +
      '<circle cx="114" cy="76" r="4" fill="#f472b6"/>',
      '#f1f5f9'
    ),
    animal_whale: wrap(
      '<rect x="0" y="84" width="160" height="36" fill="#bae6fd"/>' +
      '<path d="M24 72 Q26 32 82 32 Q122 32 132 66 Q142 52 148 44 Q146 66 136 74 Q146 84 148 94 Q134 86 126 80 Q82 94 24 72 Z" fill="#0284c7" stroke="#0f172a" stroke-width="3"/>' +
      '<circle cx="48" cy="56" r="4" fill="#ffffff"/><circle cx="48" cy="56" r="2" fill="#0f172a"/>',
      '#e0f2fe'
    ),
    animal_dinosaur: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bbf7d0"/>' +
      '<path d="M36 96 L46 74 Q42 54 72 52 L98 22 Q108 14 118 22 Q122 30 112 34 L102 64 Q108 82 94 96 L84 96 L84 82 L64 82 L64 96 Z" fill="#16a34a" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="108" cy="24" r="2.5" fill="#0f172a"/>',
      '#ecfccb'
    ),
    animal_elephant_svg: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#fde68a"/>' +
      '<circle cx="52" cy="54" r="24" fill="#94a3b8" stroke="#0f172a" stroke-width="2.8"/>' +
      '<ellipse cx="94" cy="68" rx="34" ry="26" fill="#94a3b8" stroke="#0f172a" stroke-width="2.8"/>' +
      '<path d="M32 60 Q14 74 26 88" fill="none" stroke="#94a3b8" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="44" cy="48" r="3" fill="#0f172a"/>',
      '#fefce8'
    ),

    cat_on_box: wrap(
      '<rect x="44" y="64" width="72" height="44" rx="4" fill="#d97706" stroke="#0f172a" stroke-width="3"/>' +
      '<line x1="44" y1="80" x2="116" y2="80" stroke="#92400e" stroke-width="2.5"/>' +
      catSprite(80, 48),
      '#fef3c7'
    ),
    cat_in_box: wrap(
      '<rect x="44" y="62" width="72" height="46" rx="4" fill="#b45309" stroke="#0f172a" stroke-width="3"/>' +
      catSprite(80, 62) +
      '<rect x="44" y="66" width="72" height="42" rx="4" fill="#d97706" stroke="#0f172a" stroke-width="3"/>',
      '#fef3c7'
    ),
    cat_under_box: wrap(
      '<rect x="34" y="24" width="92" height="36" rx="4" fill="#d97706" stroke="#0f172a" stroke-width="3"/>' +
      '<line x1="42" y1="60" x2="42" y2="108" stroke="#78350f" stroke-width="6"/>' +
      '<line x1="118" y1="60" x2="118" y2="108" stroke="#78350f" stroke-width="6"/>' +
      catSprite(80, 92),
      '#fef3c7'
    ),
    cat_next_box: wrap(
      '<rect x="26" y="60" width="54" height="46" rx="4" fill="#d97706" stroke="#0f172a" stroke-width="3"/>' +
      catSprite(114, 90),
      '#fef3c7'
    ),

    scene_girl_reading: wrap(
      kidPerson(80, 40, '#ec4899', '#78350f', null) +
      '<polygon points="48,66 80,72 80,96 48,90" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>' +
      '<polygon points="112,66 80,72 80,96 112,90" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/>',
      '#fdf2f8'
    ),
    scene_girl_running: wrap(
      '<rect x="0" y="96" width="160" height="24" fill="#bbf7d0"/>' +
      '<line x1="22" y1="54" x2="46" y2="54" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="16" y1="66" x2="42" y2="66" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="rotate(12 84 60)">' + kidPerson(84, 46, '#ec4899', '#78350f', null) + '</g>',
      '#e0f2fe'
    ),
    scene_girl_eating: wrap(
      kidPerson(80, 42, '#ec4899', '#78350f', null) +
      '<circle cx="98" cy="54" r="10" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>' +
      '<rect x="34" y="84" width="92" height="16" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.5"/>',
      '#fefce8'
    ),
    scene_girl_singing: wrap(
      kidPerson(74, 46, '#ec4899', '#78350f', null) +
      '<text x="108" y="36" font-size="24" font-weight="900" fill="#9333ea">♪</text>' +
      '<text x="122" y="56" font-size="20" font-weight="900" fill="#db2777">♫</text>',
      '#faf5ff'
    ),

    tree_tallest: treeHeight(52, 28, ''),
    tree_medium: treeHeight(34, 21, ''),
    tree_short: treeHeight(20, 15, ''),
    tree_sprout: treeHeight(10, 9, ''),

    ball_under_table: wrap(
      '<rect x="28" y="42" width="104" height="12" rx="4" fill="#b45309" stroke="#0f172a" stroke-width="2.8"/>' +
      '<rect x="36" y="54" width="10" height="52" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<rect x="114" y="54" width="10" height="52" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<circle cx="80" cy="92" r="14" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>',
      '#fff7ed'
    ),
    ball_on_table: wrap(
      '<rect x="28" y="54" width="104" height="12" rx="4" fill="#b45309" stroke="#0f172a" stroke-width="2.8"/>' +
      '<rect x="36" y="66" width="10" height="40" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<rect x="114" y="66" width="10" height="40" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<circle cx="80" cy="39" r="14" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>',
      '#fff7ed'
    ),
    ball_next_table: wrap(
      '<rect x="22" y="54" width="76" height="12" rx="4" fill="#b45309" stroke="#0f172a" stroke-width="2.8"/>' +
      '<rect x="28" y="66" width="10" height="40" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<rect x="82" y="66" width="10" height="40" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<circle cx="126" cy="92" r="14" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>',
      '#fff7ed'
    ),
    ball_above_table: wrap(
      '<rect x="28" y="66" width="104" height="12" rx="4" fill="#b45309" stroke="#0f172a" stroke-width="2.8"/>' +
      '<rect x="36" y="78" width="10" height="28" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<rect x="114" y="78" width="10" height="28" fill="#92400e" stroke="#0f172a" stroke-width="2.4"/>' +
      '<circle cx="80" cy="24" r="14" fill="#ef4444" stroke="#0f172a" stroke-width="2.6"/>',
      '#fff7ed'
    ),

    boy_no_hat: wrap(kidPerson(80, 46, '#3b82f6', '#78350f', null), '#f8fafc'),
    boy_blue_hat: wrap(kidPerson(80, 48, '#3b82f6', '#78350f', '#2563eb'), '#f8fafc'),
    boy_red_hat: wrap(kidPerson(80, 48, '#3b82f6', '#78350f', '#ef4444'), '#f8fafc'),
    boy_yellow_hat: wrap(kidPerson(80, 48, '#3b82f6', '#78350f', '#eab308'), '#f8fafc'),

    face_happy: wrap(
      '<circle cx="80" cy="60" r="40" fill="#fde047" stroke="#0f172a" stroke-width="3.5"/>' +
      '<circle cx="65" cy="50" r="4.5" fill="#0f172a"/><circle cx="95" cy="50" r="4.5" fill="#0f172a"/>' +
      '<path d="M60 66 Q80 86 100 66" fill="none" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>',
      '#fefce8'
    ),
    face_sad: wrap(
      '<circle cx="80" cy="60" r="40" fill="#93c5fd" stroke="#0f172a" stroke-width="3.5"/>' +
      '<circle cx="65" cy="50" r="4.5" fill="#0f172a"/><circle cx="95" cy="50" r="4.5" fill="#0f172a"/>' +
      '<path d="M62 78 Q80 62 98 78" fill="none" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>',
      '#eff6ff'
    ),
    face_sleepy: wrap(
      '<circle cx="80" cy="60" r="40" fill="#cbd5e1" stroke="#0f172a" stroke-width="3.5"/>' +
      '<line x1="58" y1="50" x2="72" y2="50" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="88" y1="50" x2="102" y2="50" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="80" cy="73" rx="6" ry="5" fill="#0f172a"/>',
      '#f1f5f9'
    ),
    face_surprised: wrap(
      '<circle cx="80" cy="60" r="40" fill="#fed7aa" stroke="#0f172a" stroke-width="3.5"/>' +
      '<circle cx="65" cy="48" r="5" fill="#0f172a"/><circle cx="95" cy="48" r="5" fill="#0f172a"/>' +
      '<ellipse cx="80" cy="73" rx="8" ry="11" fill="#0f172a"/>',
      '#fff7ed'
    ),

    balloons_2_red: balloons(2, '#ef4444'),
    balloons_2_blue: balloons(2, '#3b82f6'),
    balloons_3_red: balloons(3, '#ef4444'),
    balloons_1_red: balloons(1, '#ef4444'),

    dog_sleeping_rug: wrap(
      '<ellipse cx="80" cy="84" rx="58" ry="20" fill="#a855f7" stroke="#0f172a" stroke-width="2.8"/>' +
      '<ellipse cx="82" cy="78" rx="30" ry="14" fill="#d97706" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="54" cy="74" r="13" fill="#d97706" stroke="#0f172a" stroke-width="2.5"/>' +
      '<ellipse cx="48" cy="76" rx="5" ry="9" fill="#92400e"/>' +
      '<line x1="50" y1="71" x2="56" y2="71" stroke="#0f172a" stroke-width="2"/>' +
      '<text x="102" y="42" font-size="18" font-weight="900" fill="#6b21a8">Z z</text>',
      '#faf5ff'
    ),
    dog_running_park: wrap(
      '<rect x="0" y="90" width="160" height="30" fill="#86efac"/>' +
      '<ellipse cx="80" cy="74" rx="26" ry="13" fill="#d97706" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="106" cy="60" r="12" fill="#d97706" stroke="#0f172a" stroke-width="2.5"/>' +
      '<line x1="62" y1="84" x2="50" y2="98" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="94" y1="84" x2="108" y2="96" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>',
      '#e0f2fe'
    ),
    dog_eating_bowl: wrap(
      '<rect x="0" y="94" width="160" height="26" fill="#fde68a"/>' +
      '<ellipse cx="62" cy="74" rx="24" ry="14" fill="#d97706" stroke="#0f172a" stroke-width="2.5"/>' +
      '<circle cx="88" cy="76" r="12" fill="#d97706" stroke="#0f172a" stroke-width="2.5"/>' +
      '<path d="M98 86 L128 86 L124 98 L102 98 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.2"/>',
      '#fefce8'
    ),
    cat_sleeping_rug: wrap(
      '<ellipse cx="80" cy="84" rx="58" ry="20" fill="#a855f7" stroke="#0f172a" stroke-width="2.8"/>' +
      '<ellipse cx="80" cy="78" rx="24" ry="13" fill="#94a3b8" stroke="#0f172a" stroke-width="2.5"/>' +
      '<polygon points="50,68 48,54 58,64" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>' +
      '<polygon points="62,64 70,54 68,68" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="59" cy="72" r="11" fill="#94a3b8" stroke="#0f172a" stroke-width="2.5"/>' +
      '<text x="102" y="42" font-size="18" font-weight="900" fill="#6b21a8">Z z</text>',
      '#faf5ff'
    )
  };

  function getSVG(key) {
    return SVGS[key] || wrap('<circle cx="80" cy="60" r="30" fill="#cbd5e1"/>');
  }

  return {
    SVGS: SVGS,
    getSVG: getSVG
  };
}));
