(function () {
    "use strict";

    var COLS = ["1", "2", "3"];
    var ROWS = ["A", "B", "C", "D"];

    var PLACES = {
        "hospital": {
            id: "hospital",
            name: "hospital",
            label: "Hospital",
            sentenceName: "hospital",
            audio: "hospital.mp3",
            hasLabel: true
        },
        "movie-theater": {
            id: "movie-theater",
            name: "movie theater",
            label: "Movie Theater",
            sentenceName: "movie theater",
            audio: "movie_theater.mp3",
            hasLabel: true
        },
        "cafe": {
            id: "cafe",
            name: "café",
            label: "Café",
            sentenceName: "café",
            audio: "cafe.mp3",
            hasLabel: true
        },
        "sports-center": {
            id: "sports-center",
            name: "sports center",
            label: "Sports Center",
            sentenceName: "sports center",
            audio: null,
            hasLabel: true
        },
        "train-station": {
            id: "train-station",
            name: "train station",
            label: "Train Station",
            sentenceName: "train station",
            audio: "train_station.mp3",
            hasLabel: true
        },
        "green-park": {
            id: "green-park",
            name: "park",
            label: "Park",
            sentenceName: "park",
            audio: "park.mp3",
            hasLabel: false
        },
        "parking-lot": {
            id: "parking-lot",
            name: "parking lot",
            label: "Parking Lot",
            sentenceName: "parking lot",
            audio: null,
            hasLabel: true
        },
        "monument": {
            id: "monument",
            name: "monument",
            label: "Monument",
            sentenceName: "monument",
            audio: null,
            hasLabel: true
        },
        "museum": {
            id: "museum",
            name: "museum",
            label: "Museum",
            sentenceName: "museum",
            audio: null,
            hasLabel: true
        },
        "store": {
            id: "store",
            name: "store",
            label: "Store",
            sentenceName: "store",
            audio: "store.mp3",
            hasLabel: true
        },
        "playground": {
            id: "playground",
            name: "playground",
            label: "Playground",
            sentenceName: "playground",
            audio: "playground.mp3",
            hasLabel: true
        },
        "school": {
            id: "school",
            name: "school",
            label: "School",
            sentenceName: "school",
            audio: "school.mp3",
            hasLabel: true
        }
    };

    var BOOK_ORDER = [
        "hospital", "movie-theater", "cafe",
        "sports-center", "train-station", "green-park",
        "parking-lot", "monument", "museum",
        "store", "playground", "school"
    ];

    /* ═══ Handcrafted Flat-Vector SVGs Matching the Textbook Map ═══ */
    function svgHospital() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="32" cy="96" rx="14" ry="5" fill="#4f9d3a" opacity="0.45"/>' +
            '<rect x="29" y="76" width="6" height="20" rx="2" fill="#7c4a2d"/>' +
            '<circle cx="32" cy="64" r="14" fill="#388e3c"/>' +
            '<circle cx="25" cy="68" r="9" fill="#4caf50"/>' +
            '<circle cx="39" cy="67" r="9" fill="#43a047"/>' +
            '<ellipse cx="148" cy="96" rx="14" ry="5" fill="#4f9d3a" opacity="0.45"/>' +
            '<rect x="145" y="76" width="6" height="20" rx="2" fill="#7c4a2d"/>' +
            '<circle cx="148" cy="62" r="14" fill="#388e3c"/>' +
            '<circle cx="141" cy="67" r="9" fill="#4caf50"/>' +
            '<ellipse cx="90" cy="100" rx="46" ry="8" fill="#4f9d3a" opacity="0.4"/>' +
            '<rect x="54" y="20" width="72" height="78" rx="4" fill="#e8f3fa" stroke="#334155" stroke-width="2.5"/>' +
            '<rect x="52" y="15" width="76" height="9" rx="3" fill="#5aa9e6" stroke="#334155" stroke-width="2.5"/>' +
            '<rect x="78" y="29" width="24" height="20" rx="4" fill="#ffffff" stroke="#5aa9e6" stroke-width="2"/>' +
            '<rect x="87" y="32" width="6" height="14" rx="1" fill="#ef4444"/>' +
            '<rect x="83" y="36" width="14" height="6" rx="1" fill="#ef4444"/>' +
            '<rect x="62" y="54" width="14" height="14" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="83" y="54" width="14" height="14" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="104" y="54" width="14" height="14" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="62" y="74" width="14" height="14" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="104" y="74" width="14" height="14" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="80" y="73" width="20" height="25" rx="2" fill="#60a5fa" stroke="#334155" stroke-width="2"/>' +
            '<line x1="90" y1="73" x2="90" y2="98" stroke="#334155" stroke-width="1.8"/>' +
            '</svg>';
    }

    function svgMovieTheater() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="100" rx="64" ry="9" fill="#4f9d3a" opacity="0.4"/>' +
            '<rect x="34" y="42" width="112" height="56" rx="4" fill="#a78bfa" stroke="#334155" stroke-width="2.5"/>' +
            '<path d="M30 44 Q90 12 150 44 Z" fill="#7c3aed" stroke="#334155" stroke-width="2.5"/>' +
            '<path d="M40 44 Q90 20 140 44" fill="none" stroke="#fbbf24" stroke-width="3"/>' +
            '<rect x="44" y="50" width="92" height="16" rx="4" fill="#fef3c7" stroke="#334155" stroke-width="2"/>' +
            '<circle cx="51" cy="58" r="2.5" fill="#f59e0b"/>' +
            '<circle cx="129" cy="58" r="2.5" fill="#f59e0b"/>' +
            '<text x="90" y="61" text-anchor="middle" font-size="8.5" font-weight="900" fill="#5b21b6" font-family="sans-serif">CINEMA</text>' +
            '<rect x="44" y="72" width="18" height="20" rx="2" fill="#bae6fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="118" y="72" width="18" height="20" rx="2" fill="#bae6fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="70" y="70" width="40" height="28" rx="3" fill="#60a5fa" stroke="#334155" stroke-width="2.2"/>' +
            '<line x1="90" y1="70" x2="90" y2="98" stroke="#334155" stroke-width="2"/>' +
            '<circle cx="24" cy="90" r="8" fill="#43a047" stroke="#2e7d32" stroke-width="1.5"/>' +
            '<circle cx="156" cy="90" r="8" fill="#43a047" stroke="#2e7d32" stroke-width="1.5"/>' +
            '</svg>';
    }

    function svgCafe() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="100" rx="68" ry="10" fill="#9ca3af" opacity="0.55"/>' +
            '<rect x="52" y="26" width="76" height="58" rx="4" fill="#fde68a" stroke="#334155" stroke-width="2.5"/>' +
            '<rect x="48" y="20" width="84" height="10" rx="3" fill="#f59e0b" stroke="#334155" stroke-width="2.2"/>' +
            '<path d="M50 40 L130 40 L136 52 L44 52 Z" fill="#ef4444" stroke="#334155" stroke-width="2"/>' +
            '<rect x="58" y="40" width="12" height="12" fill="#ffffff"/>' +
            '<rect x="84" y="40" width="12" height="12" fill="#ffffff"/>' +
            '<rect x="110" y="40" width="12" height="12" fill="#ffffff"/>' +
            '<rect x="60" y="58" width="24" height="18" rx="2" fill="#bae6fd" stroke="#334155" stroke-width="2"/>' +
            '<rect x="96" y="56" width="22" height="28" rx="2" fill="#60a5fa" stroke="#334155" stroke-width="2"/>' +
            '<!-- Patio tables -->' +
            '<line x1="28" y1="78" x2="28" y2="98" stroke="#78350f" stroke-width="2.5"/>' +
            '<ellipse cx="28" cy="86" rx="12" ry="4" fill="#fef3c7" stroke="#334155" stroke-width="1.6"/>' +
            '<path d="M13 78 Q28 63 43 78 Z" fill="#fb923c" stroke="#334155" stroke-width="1.8"/>' +
            '<line x1="152" y1="78" x2="152" y2="98" stroke="#78350f" stroke-width="2.5"/>' +
            '<ellipse cx="152" cy="86" rx="12" ry="4" fill="#fef3c7" stroke="#334155" stroke-width="1.6"/>' +
            '<path d="M137 78 Q152 63 167 78 Z" fill="#ef4444" stroke="#334155" stroke-width="1.8"/>' +
            '</svg>';
    }

    function svgSportsCenter() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="100" rx="68" ry="9" fill="#4f9d3a" opacity="0.4"/>' +
            '<rect x="30" y="48" width="120" height="50" rx="5" fill="#e11d48" stroke="#334155" stroke-width="2.5"/>' +
            '<path d="M26 50 Q90 18 154 50 Z" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/>' +
            '<path d="M36 50 Q90 26 144 50" fill="none" stroke="#38bdf8" stroke-width="4"/>' +
            '<rect x="42" y="58" width="22" height="22" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="116" y="58" width="22" height="22" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="74" y="64" width="32" height="34" rx="3" fill="#bae6fd" stroke="#334155" stroke-width="2"/>' +
            '<line x1="90" y1="64" x2="90" y2="98" stroke="#334155" stroke-width="2"/>' +
            '<circle cx="90" cy="40" r="8" fill="#fb923c" stroke="#334155" stroke-width="1.8"/>' +
            '<path d="M84 36 Q90 40 96 36 M84 44 Q90 40 96 44" fill="none" stroke="#7c2d12" stroke-width="1.3"/>' +
            '<circle cx="20" cy="91" r="8" fill="#43a047" stroke="#2e7d32" stroke-width="1.5"/>' +
            '</svg>';
    }

    function svgTrainStation(isBookAdjacent) {
        if (isBookAdjacent) {
            return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
                '<rect x="20" y="88" width="160" height="10" fill="#6b7280" rx="2"/>' +
                '<line x1="22" y1="92" x2="180" y2="92" stroke="#d97706" stroke-width="4" stroke-dasharray="6 7"/>' +
                '<line x1="20" y1="88" x2="180" y2="88" stroke="#e2e8f0" stroke-width="2"/>' +
                '<rect x="24" y="34" width="102" height="58" rx="4" fill="#fde68a" stroke="#334155" stroke-width="2.5"/>' +
                '<polygon points="16,36 75,14 134,36" fill="#2e7d32" stroke="#334155" stroke-width="2.5"/>' +
                '<circle cx="75" cy="26" r="8" fill="#ffffff" stroke="#334155" stroke-width="2"/>' +
                '<line x1="75" y1="26" x2="75" y2="21" stroke="#334155" stroke-width="1.8"/>' +
                '<line x1="75" y1="26" x2="79" y2="26" stroke="#334155" stroke-width="1.8"/>' +
                '<rect x="34" y="48" width="16" height="16" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
                '<rect x="100" y="48" width="16" height="16" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
                '<rect x="64" y="58" width="22" height="34" rx="2" fill="#60a5fa" stroke="#334155" stroke-width="2"/>' +
                '<rect x="34" y="70" width="16" height="16" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
                '<rect x="100" y="70" width="16" height="16" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
                '<!-- Track leading right into 3B -->' +
                '<rect x="136" y="72" width="44" height="16" rx="4" fill="#2563eb" stroke="#334155" stroke-width="2"/>' +
                '<rect x="142" y="75" width="10" height="7" rx="1" fill="#bae6fd"/>' +
                '<rect x="157" y="75" width="10" height="7" rx="1" fill="#bae6fd"/>' +
                '<circle cx="146" cy="90" r="4" fill="#1e293b"/>' +
                '<circle cx="164" cy="90" r="4" fill="#1e293b"/>' +
                '</svg>';
        }

        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<rect x="8" y="92" width="164" height="9" fill="#64748b" rx="3"/>' +
            '<line x1="12" y1="96" x2="168" y2="96" stroke="#d97706" stroke-width="4" stroke-dasharray="6 7"/>' +
            '<line x1="8" y1="91" x2="172" y2="91" stroke="#e2e8f0" stroke-width="2"/>' +
            '<rect x="20" y="30" width="88" height="58" rx="4" fill="#fde68a" stroke="#334155" stroke-width="2.5"/>' +
            '<polygon points="12,32 64,12 116,32" fill="#2e7d32" stroke="#334155" stroke-width="2.5"/>' +
            '<circle cx="64" cy="23" r="8" fill="#ffffff" stroke="#334155" stroke-width="2"/>' +
            '<line x1="64" y1="23" x2="64" y2="18" stroke="#334155" stroke-width="1.8"/>' +
            '<line x1="64" y1="23" x2="68" y2="23" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="30" y="44" width="16" height="16" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="82" y="44" width="16" height="16" rx="2" fill="#93c5fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="54" y="54" width="20" height="34" rx="2" fill="#60a5fa" stroke="#334155" stroke-width="2"/>' +
            '<!-- Cute passenger train right alongside -->' +
            '<rect x="106" y="64" width="60" height="24" rx="6" fill="#2563eb" stroke="#334155" stroke-width="2.2"/>' +
            '<rect x="106" y="77" width="60" height="6" fill="#ef4444"/>' +
            '<rect x="114" y="69" width="11" height="7" rx="1.5" fill="#bae6fd"/>' +
            '<rect x="129" y="69" width="11" height="7" rx="1.5" fill="#bae6fd"/>' +
            '<rect x="145" y="68" width="13" height="9" rx="2" fill="#bae6fd"/>' +
            '<circle cx="120" cy="90" r="4.5" fill="#1e293b"/>' +
            '<circle cx="152" cy="90" r="4.5" fill="#1e293b"/>' +
            '</svg>';
    }

    function svgGreenPark(isTrainExtension) {
        if (isTrainExtension) {
            return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
                '<rect x="0" y="88" width="180" height="10" fill="#6b7280"/>' +
                '<line x1="0" y1="92" x2="180" y2="92" stroke="#d97706" stroke-width="4" stroke-dasharray="6 7"/>' +
                '<line x1="0" y1="88" x2="180" y2="88" stroke="#e2e8f0" stroke-width="2"/>' +
                '<!-- Train cars extending across 3B -->' +
                '<rect x="0" y="64" width="62" height="24" rx="4" fill="#2563eb" stroke="#334155" stroke-width="2.2"/>' +
                '<rect x="0" y="76" width="62" height="6" fill="#ef4444"/>' +
                '<rect x="8" y="69" width="12" height="7" rx="1.5" fill="#bae6fd"/>' +
                '<rect x="25" y="69" width="12" height="7" rx="1.5" fill="#bae6fd"/>' +
                '<rect x="42" y="69" width="12" height="7" rx="1.5" fill="#bae6fd"/>' +
                '<circle cx="16" cy="90" r="4.5" fill="#1e293b"/>' +
                '<circle cx="48" cy="90" r="4.5" fill="#1e293b"/>' +
                '<rect x="65" y="75" width="7" height="5" fill="#334155"/>' +
                '<path d="M72 64 L144 64 Q162 64 166 88 L72 88 Z" fill="#2563eb" stroke="#334155" stroke-width="2.2"/>' +
                '<path d="M72 76 L163 76 L165 82 L72 82 Z" fill="#ef4444"/>' +
                '<rect x="80" y="69" width="12" height="7" rx="1.5" fill="#bae6fd"/>' +
                '<rect x="98" y="69" width="12" height="7" rx="1.5" fill="#bae6fd"/>' +
                '<rect x="116" y="69" width="12" height="7" rx="1.5" fill="#bae6fd"/>' +
                '<path d="M135 67 L150 67 L155 76 L135 76 Z" fill="#bae6fd"/>' +
                '<circle cx="90" cy="90" r="4.5" fill="#1e293b"/>' +
                '<circle cx="142" cy="90" r="4.5" fill="#1e293b"/>' +
                '</svg>';
        }

        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="52" cy="88" rx="18" ry="6" fill="#4f9d3a" opacity="0.45"/>' +
            '<rect x="48" y="62" width="8" height="26" rx="3" fill="#7c4a2d"/>' +
            '<circle cx="52" cy="46" r="20" fill="#2e7d32"/>' +
            '<circle cx="41" cy="52" r="13" fill="#43a047"/>' +
            '<circle cx="63" cy="51" r="13" fill="#4caf50"/>' +
            '<ellipse cx="128" cy="90" rx="16" ry="5" fill="#4f9d3a" opacity="0.45"/>' +
            '<rect x="124" y="68" width="7" height="22" rx="3" fill="#7c4a2d"/>' +
            '<circle cx="128" cy="54" r="17" fill="#388e3c"/>' +
            '<circle cx="119" cy="59" r="11" fill="#66bb6a"/>' +
            '<!-- Cozy bench & wildflowers -->' +
            '<rect x="74" y="82" width="32" height="6" rx="2" fill="#d97706" stroke="#334155" stroke-width="1.6"/>' +
            '<rect x="74" y="74" width="32" height="5" rx="2" fill="#f59e0b" stroke="#334155" stroke-width="1.6"/>' +
            '<line x1="78" y1="88" x2="78" y2="95" stroke="#334155" stroke-width="2.5"/>' +
            '<line x1="102" y1="88" x2="102" y2="95" stroke="#334155" stroke-width="2.5"/>' +
            '<circle cx="30" cy="94" r="3" fill="#fde047"/>' +
            '<circle cx="150" cy="92" r="3" fill="#f472b6"/>' +
            '<circle cx="92" cy="98" r="2.8" fill="#ffffff"/>' +
            '</svg>';
    }

    function svgParkingLot() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<rect x="16" y="16" width="148" height="88" rx="10" fill="#374151" stroke="#1f2937" stroke-width="2.5"/>' +
            '<line x1="78" y1="22" x2="156" y2="22" stroke="#ffffff" stroke-width="2.5"/>' +
            '<line x1="78" y1="48" x2="156" y2="48" stroke="#ffffff" stroke-width="2.5"/>' +
            '<line x1="78" y1="74" x2="156" y2="74" stroke="#ffffff" stroke-width="2.5"/>' +
            '<!-- Green car -->' +
            '<rect x="92" y="25" width="46" height="19" rx="6" fill="#22c55e" stroke="#1e293b" stroke-width="2"/>' +
            '<rect x="103" y="27" width="24" height="8" rx="3" fill="#bae6fd"/>' +
            '<circle cx="102" cy="44" r="4" fill="#111827"/>' +
            '<circle cx="128" cy="44" r="4" fill="#111827"/>' +
            '<!-- Red car -->' +
            '<rect x="92" y="51" width="46" height="19" rx="6" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>' +
            '<rect x="103" y="53" width="24" height="8" rx="3" fill="#bae6fd"/>' +
            '<circle cx="102" cy="70" r="4" fill="#111827"/>' +
            '<circle cx="128" cy="70" r="4" fill="#111827"/>' +
            '<!-- Ticket booth & striped barrier -->' +
            '<rect x="26" y="56" width="24" height="32" rx="3" fill="#fde047" stroke="#1e293b" stroke-width="2"/>' +
            '<rect x="30" y="61" width="16" height="11" rx="2" fill="#93c5fd" stroke="#1e293b" stroke-width="1.5"/>' +
            '<rect x="52" y="80" width="88" height="6" rx="2" fill="#ef4444" stroke="#1e293b" stroke-width="1.5"/>' +
            '<rect x="64" y="80" width="12" height="6" fill="#ffffff"/>' +
            '<rect x="88" y="80" width="12" height="6" fill="#ffffff"/>' +
            '<rect x="112" y="80" width="12" height="6" fill="#ffffff"/>' +
            '</svg>';
    }

    function svgMonument() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="86" rx="54" ry="22" fill="#86efac" opacity="0.5"/>' +
            '<ellipse cx="90" cy="86" rx="44" ry="16" fill="#a3e635" stroke="#4d7c0f" stroke-width="2"/>' +
            '<circle cx="48" cy="76" r="8" fill="#43a047" stroke="#2e7d32" stroke-width="1.5"/>' +
            '<circle cx="132" cy="76" r="8" fill="#43a047" stroke="#2e7d32" stroke-width="1.5"/>' +
            '<!-- Golden Triumphal Arch -->' +
            '<rect x="56" y="24" width="68" height="62" rx="3" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>' +
            '<rect x="52" y="18" width="76" height="9" rx="2" fill="#eab308" stroke="#854d0e" stroke-width="2.2"/>' +
            '<rect x="56" y="34" width="68" height="5" fill="#ca8a04"/>' +
            '<path d="M75 86 L75 56 Q90 42 105 56 L105 86 Z" fill="#9bd86b" stroke="#854d0e" stroke-width="2.2"/>' +
            '<rect x="62" y="45" width="8" height="10" rx="1" fill="#fde047" stroke="#a16207" stroke-width="1.4"/>' +
            '<rect x="110" y="45" width="8" height="10" rx="1" fill="#fde047" stroke="#a16207" stroke-width="1.4"/>' +
            '</svg>';
    }

    function svgMuseum() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="100" rx="64" ry="9" fill="#4f9d3a" opacity="0.4"/>' +
            '<rect x="34" y="46" width="112" height="50" rx="3" fill="#fef3c7" stroke="#334155" stroke-width="2.5"/>' +
            '<polygon points="24,48 90,18 156,48" fill="#dc2626" stroke="#334155" stroke-width="2.5"/>' +
            '<polygon points="44,46 90,26 136,46" fill="#fde68a" stroke="#334155" stroke-width="1.8"/>' +
            '<!-- Classical white columns -->' +
            '<rect x="44" y="50" width="10" height="40" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/>' +
            '<rect x="64" y="50" width="10" height="40" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/>' +
            '<rect x="106" y="50" width="10" height="40" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/>' +
            '<rect x="126" y="50" width="10" height="40" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/>' +
            '<rect x="80" y="64" width="20" height="26" rx="2" fill="#92400e" stroke="#334155" stroke-width="2"/>' +
            '<rect x="30" y="90" width="120" height="8" rx="2" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>' +
            '</svg>';
    }

    function svgStore() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="100" rx="64" ry="9" fill="#4f9d3a" opacity="0.4"/>' +
            '<rect x="28" y="34" width="124" height="60" rx="4" fill="#fde047" stroke="#334155" stroke-width="2.5"/>' +
            '<rect x="24" y="26" width="132" height="11" rx="3" fill="#f59e0b" stroke="#334155" stroke-width="2.2"/>' +
            '<rect x="38" y="48" width="52" height="28" rx="3" fill="#bae6fd" stroke="#334155" stroke-width="2"/>' +
            '<rect x="102" y="48" width="38" height="46" rx="3" fill="#60a5fa" stroke="#334155" stroke-width="2"/>' +
            '<line x1="121" y1="48" x2="121" y2="94" stroke="#334155" stroke-width="1.8"/>' +
            '<!-- Shopping carts outside -->' +
            '<rect x="38" y="82" width="14" height="9" rx="1.5" fill="none" stroke="#475569" stroke-width="2"/>' +
            '<rect x="55" y="82" width="14" height="9" rx="1.5" fill="none" stroke="#475569" stroke-width="2"/>' +
            '<circle cx="41" cy="94" r="2.2" fill="#1e293b"/>' +
            '<circle cx="49" cy="94" r="2.2" fill="#1e293b"/>' +
            '<circle cx="58" cy="94" r="2.2" fill="#1e293b"/>' +
            '<circle cx="66" cy="94" r="2.2" fill="#1e293b"/>' +
            '</svg>';
    }

    function svgPlayground() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="76" rx="64" ry="30" fill="#a3e635" stroke="#ffffff" stroke-width="3" stroke-dasharray="7 5"/>' +
            '<!-- Red Slide -->' +
            '<line x1="46" y1="44" x2="46" y2="74" stroke="#78350f" stroke-width="3"/>' +
            '<path d="M46 44 Q60 44 68 74" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>' +
            '<!-- Swing Set -->' +
            '<line x1="104" y1="36" x2="146" y2="36" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>' +
            '<line x1="104" y1="36" x2="96" y2="72" stroke="#15803d" stroke-width="3"/>' +
            '<line x1="146" y1="36" x2="154" y2="72" stroke="#15803d" stroke-width="3"/>' +
            '<line x1="117" y1="36" x2="117" y2="62" stroke="#475569" stroke-width="1.8"/>' +
            '<line x1="133" y1="36" x2="133" y2="62" stroke="#475569" stroke-width="1.8"/>' +
            '<rect x="112" y="61" width="10" height="4" rx="1" fill="#f59e0b"/>' +
            '<rect x="128" y="61" width="10" height="4" rx="1" fill="#f59e0b"/>' +
            '<!-- Seesaw -->' +
            '<polygon points="78,94 84,82 90,94" fill="#64748b"/>' +
            '<line x1="60" y1="88" x2="108" y2="78" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>' +
            '</svg>';
    }

    function svgSchool() {
        return '<svg viewBox="0 0 180 120" aria-hidden="true">' +
            '<ellipse cx="90" cy="100" rx="62" ry="9" fill="#4f9d3a" opacity="0.4"/>' +
            '<rect x="34" y="42" width="112" height="54" rx="4" fill="#dc2626" stroke="#334155" stroke-width="2.5"/>' +
            '<polygon points="24,44 90,14 156,44" fill="#2563eb" stroke="#334155" stroke-width="2.5"/>' +
            '<circle cx="90" cy="30" r="8" fill="#ffffff" stroke="#334155" stroke-width="2"/>' +
            '<line x1="90" y1="30" x2="90" y2="25" stroke="#334155" stroke-width="1.8"/>' +
            '<line x1="90" y1="30" x2="94" y2="30" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="44" y="54" width="16" height="16" rx="2" fill="#bae6fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="120" y="54" width="16" height="16" rx="2" fill="#bae6fd" stroke="#334155" stroke-width="1.8"/>' +
            '<rect x="74" y="62" width="32" height="34" rx="3" fill="#3b82f6" stroke="#334155" stroke-width="2.2"/>' +
            '<line x1="90" y1="62" x2="90" y2="96" stroke="#334155" stroke-width="2"/>' +
            '</svg>';
    }

    function getArt(placeId, isBookTrainExtension, isBookTrainStation) {
        switch (placeId) {
            case "hospital": return svgHospital();
            case "movie-theater": return svgMovieTheater();
            case "cafe": return svgCafe();
            case "sports-center": return svgSportsCenter();
            case "train-station": return svgTrainStation(isBookTrainStation);
            case "green-park": return svgGreenPark(isBookTrainExtension);
            case "parking-lot": return svgParkingLot();
            case "monument": return svgMonument();
            case "museum": return svgMuseum();
            case "store": return svgStore();
            case "playground": return svgPlayground();
            case "school": return svgSchool();
            default: return svgGreenPark(false);
        }
    }

    /* ═══ State ═══ */
    var state = {
        board: BOOK_ORDER.slice(),
        selectedIndex: null,
        litCol: null,
        litRow: null,
        labelsVisible: true,
        sound: true,
        isBookMode: true
    };

    /* ═══ DOM Elements ═══ */
    var gridEl = document.getElementById("coord-grid");
    var randomBtn = document.getElementById("random-btn");
    var bookBtn = document.getElementById("book-btn");
    var labelsBtn = document.getElementById("labels-btn");
    var labelsBtnText = document.getElementById("labels-btn-text");
    var soundBtn = document.getElementById("sound-btn");
    var fsBtn = document.getElementById("fs-btn");
    var burstLayer = document.getElementById("burst-layer");

    var spotlightEmpty = document.getElementById("spotlight-empty");
    var spotlightActive = document.getElementById("spotlight-active");
    var spotlightCoord = document.getElementById("spotlight-coord");
    var spotlightArt = document.getElementById("spotlight-art");
    var spotlightName = document.getElementById("spotlight-name");
    var spotlightSentence = document.getElementById("spotlight-sentence");
    var speakBtn = document.getElementById("speak-btn");

    /* ═══ Audio System (Web Audio SFX + MP3 / TTS Speech) ═══ */
    var actx = null;
    var currentAudio = null;

    function getAudioCtx() {
        if (!actx) {
            var Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) actx = new Ctx();
        }
        if (actx && actx.state === "suspended") {
            actx.resume().catch(function () {});
        }
        return actx;
    }

    function playTone(freq, duration, type, delay, gainPeak) {
        if (!state.sound) return;
        var ctx = getAudioCtx();
        if (!ctx) return;

        var now = ctx.currentTime + (delay || 0);
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();

        osc.type = type || "triangle";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak || 0.14, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    function sfxPop() {
        playTone(523.25, 0.11, "sine", 0, 0.14);
        playTone(783.99, 0.13, "triangle", 0.04, 0.11);
    }

    function sfxSwap() {
        playTone(440, 0.09, "sine", 0, 0.12);
        playTone(587.33, 0.12, "triangle", 0.05, 0.13);
    }

    function sfxShuffle() {
        var notes = [392, 493.88, 587.33, 659.25, 783.99];
        notes.forEach(function (n, idx) {
            playTone(n, 0.12, "triangle", idx * 0.045, 0.12);
        });
    }

    function sfxHeader() {
        playTone(659.25, 0.08, "sine", 0, 0.09);
    }

    function speakPlace(place) {
        if (!state.sound || !place) return;

        if (currentAudio) {
            try {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            } catch (e) {}
            currentAudio = null;
        }
        if (window.speechSynthesis) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }

        if (place.audio) {
            var audio = new Audio("../../static/audio/" + place.audio);
            currentAudio = audio;
            audio.play().catch(function () {
                speakTTS(place.name);
            });
        } else {
            speakTTS(place.name);
        }
    }

    function speakTTS(text) {
        if (!state.sound || !window.speechSynthesis || !text) return;
        try {
            var utter = new SpeechSynthesisUtterance(text);
            utter.lang = "en-US";
            utter.rate = 0.92;
            window.speechSynthesis.speak(utter);
        } catch (e) {}
    }

    /* ═══ Coordinate Helpers ═══ */
    function coordOf(index) {
        var row = Math.floor(index / 3);
        var col = index % 3;
        return {
            col: col,
            row: row,
            label: COLS[col] + ROWS[row]
        };
    }

    function isConnectedTrainLayout() {
        return state.board[4] === "train-station" && state.board[5] === "green-park";
    }

    /* ═══ Rendering ═══ */
    function renderGrid(animatePop) {
        gridEl.innerHTML = "";
        gridEl.classList.toggle("labels-hidden", !state.labelsVisible);

        var trainConnected = isConnectedTrainLayout();

        // Top header row: corner, 1, 2, 3, corner
        gridEl.appendChild(makeCorner());
        COLS.forEach(function (cLabel, cIdx) {
            gridEl.appendChild(makeColHeader(cLabel, cIdx));
        });
        gridEl.appendChild(makeCorner());

        // 4 map rows: A, B, C, D
        ROWS.forEach(function (rLabel, rIdx) {
            gridEl.appendChild(makeRowHeader(rLabel, rIdx));

            for (var cIdx = 0; cIdx < 3; cIdx++) {
                var cellIndex = rIdx * 3 + cIdx;
                var placeId = state.board[cellIndex];
                var place = PLACES[placeId];
                var isTrainExt = trainConnected && cellIndex === 5;
                var isTrainStn = trainConnected && cellIndex === 4;

                var cell = document.createElement("div");
                cell.className = "map-cell";
                cell.setAttribute("role", "gridcell");
                cell.setAttribute("data-index", String(cellIndex));
                cell.setAttribute("data-col", String(cIdx));
                cell.setAttribute("data-row", String(rIdx));
                cell.setAttribute("tabindex", "0");

                if (isTrainExt) {
                    cell.classList.add("is-train-extension");
                }
                if (animatePop) {
                    cell.classList.add("pop-in");
                    cell.style.setProperty("--stagger", String(cellIndex));
                }

                var coord = coordOf(cellIndex);
                cell.setAttribute("aria-label", coord.label + " " + place.label);

                var coordTag = document.createElement("span");
                coordTag.className = "cell-coord";
                coordTag.textContent = coord.label;
                cell.appendChild(coordTag);

                var art = document.createElement("div");
                art.className = "cell-art";
                art.innerHTML = getArt(placeId, isTrainExt, isTrainStn);
                cell.appendChild(art);

                if (place.hasLabel) {
                    var lbl = document.createElement("div");
                    lbl.className = "cell-label";
                    lbl.textContent = place.label;
                    cell.appendChild(lbl);
                }

                attachCellInteraction(cell, cellIndex);
                gridEl.appendChild(cell);
            }

            gridEl.appendChild(makeRowHeader(rLabel, rIdx));
        });

        // Bottom header row: corner, 1, 2, 3, corner
        gridEl.appendChild(makeCorner());
        COLS.forEach(function (cLabel, cIdx) {
            gridEl.appendChild(makeColHeader(cLabel, cIdx));
        });
        gridEl.appendChild(makeCorner());

        applyHighlights();
    }

    function makeCorner() {
        var el = document.createElement("div");
        el.className = "coord-corner";
        el.setAttribute("aria-hidden", "true");
        return el;
    }

    function makeColHeader(label, colIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "coord-hdr col-hdr";
        btn.setAttribute("data-col", String(colIdx));
        btn.textContent = label;
        btn.setAttribute("aria-label", "Highlight column " + label);
        btn.addEventListener("click", function () {
            state.selectedIndex = null;
            state.litRow = null;
            state.litCol = state.litCol === colIdx ? null : colIdx;
            sfxHeader();
            applyHighlights();
            updateSpotlight();
        });
        return btn;
    }

    function makeRowHeader(label, rowIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "coord-hdr row-hdr";
        btn.setAttribute("data-row", String(rowIdx));
        btn.textContent = label;
        btn.setAttribute("aria-label", "Highlight row " + label);
        btn.addEventListener("click", function () {
            state.selectedIndex = null;
            state.litCol = null;
            state.litRow = state.litRow === rowIdx ? null : rowIdx;
            sfxHeader();
            applyHighlights();
            updateSpotlight();
        });
        return btn;
    }

    function applyHighlights() {
        var selCoord = state.selectedIndex != null ? coordOf(state.selectedIndex) : null;
        var activeCol = selCoord ? selCoord.col : state.litCol;
        var activeRow = selCoord ? selCoord.row : state.litRow;

        var cells = gridEl.querySelectorAll(".map-cell");
        Array.prototype.forEach.call(cells, function (cell) {
            var idx = Number(cell.getAttribute("data-index"));
            var col = Number(cell.getAttribute("data-col"));
            var row = Number(cell.getAttribute("data-row"));

            cell.classList.toggle("selected", idx === state.selectedIndex);
            cell.classList.toggle("col-lit", selCoord == null && activeCol === col);
            cell.classList.toggle("row-lit", selCoord == null && activeRow === row);
        });

        var colHdrs = gridEl.querySelectorAll(".col-hdr");
        Array.prototype.forEach.call(colHdrs, function (hdr) {
            hdr.classList.toggle("lit", Number(hdr.getAttribute("data-col")) === activeCol);
        });

        var rowHdrs = gridEl.querySelectorAll(".row-hdr");
        Array.prototype.forEach.call(rowHdrs, function (hdr) {
            hdr.classList.toggle("lit", Number(hdr.getAttribute("data-row")) === activeRow);
        });
    }

    function updateSpotlight() {
        if (state.selectedIndex == null) {
            spotlightEmpty.hidden = false;
            spotlightActive.hidden = true;
            return;
        }

        var idx = state.selectedIndex;
        var placeId = state.board[idx];
        var place = PLACES[placeId];
        var coord = coordOf(idx);
        var trainConnected = isConnectedTrainLayout();
        var isTrainExt = trainConnected && idx === 5;
        var isTrainStn = trainConnected && idx === 4;

        spotlightEmpty.hidden = true;
        spotlightActive.hidden = false;

        if (isTrainExt) {
            spotlightCoord.textContent = "3B";
            spotlightArt.innerHTML = getArt("green-park", true, false);
            spotlightName.textContent = "Train";
            spotlightSentence.textContent = "The train is in square 3B (next to 2B).";
        } else {
            spotlightCoord.textContent = coord.label;
            spotlightArt.innerHTML = getArt(placeId, false, isTrainStn);
            spotlightName.textContent = place.label;
            spotlightSentence.textContent = "The " + place.sentenceName + " is in square " + coord.label + ".";
        }
    }

    function selectCell(index) {
        state.selectedIndex = index;
        state.litCol = null;
        state.litRow = null;

        applyHighlights();
        updateSpotlight();

        var el = gridEl.querySelector('.map-cell[data-index="' + index + '"]');
        if (el) {
            el.classList.remove("tapped");
            void el.offsetWidth;
            el.classList.add("tapped");
        }

        sfxPop();

        var trainConnected = isConnectedTrainLayout();
        if (trainConnected && index === 5) {
            speakPlace({ name: "train", audio: "train.mp3" });
        } else {
            speakPlace(PLACES[state.board[index]]);
        }
    }

    /* ═══ Drag & Drop Swapping + Tap Detection ═══ */
    var dragState = null;

    function attachCellInteraction(cell, index) {
        cell.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectCell(index);
            }
        });

        cell.addEventListener("pointerdown", function (e) {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            cell.setPointerCapture(e.pointerId);

            dragState = {
                pointerId: e.pointerId,
                fromIndex: index,
                sourceEl: cell,
                startX: e.clientX,
                startY: e.clientY,
                active: false,
                ghost: null,
                hoverIndex: null
            };
        });

        cell.addEventListener("pointermove", function (e) {
            if (!dragState || dragState.pointerId !== e.pointerId) return;

            var dx = e.clientX - dragState.startX;
            var dy = e.clientY - dragState.startY;
            if (!dragState.active && Math.hypot(dx, dy) > 10) {
                startDrag(dragState, e);
            }

            if (dragState.active && dragState.ghost) {
                dragState.ghost.style.left = e.clientX + "px";
                dragState.ghost.style.top = e.clientY + "px";
                updateDropTarget(e.clientX, e.clientY);
            }
        });

        cell.addEventListener("pointerup", function (e) {
            if (!dragState || dragState.pointerId !== e.pointerId) return;
            finishInteraction(e);
        });

        cell.addEventListener("pointercancel", function (e) {
            if (!dragState || dragState.pointerId !== e.pointerId) return;
            cleanupDrag();
        });
    }

    function startDrag(ds, e) {
        ds.active = true;
        ds.sourceEl.classList.add("dragging");

        var rect = ds.sourceEl.getBoundingClientRect();
        var ghost = document.createElement("div");
        ghost.className = "drag-ghost";
        ghost.style.width = rect.width + "px";
        ghost.style.height = rect.height + "px";
        ghost.style.left = e.clientX + "px";
        ghost.style.top = e.clientY + "px";

        var placeId = state.board[ds.fromIndex];
        var place = PLACES[placeId];
        var artClone = document.createElement("div");
        artClone.className = "cell-art";
        artClone.innerHTML = getArt(placeId, false, false);
        ghost.appendChild(artClone);

        if (place.hasLabel && state.labelsVisible) {
            var lbl = document.createElement("div");
            lbl.className = "cell-label";
            lbl.textContent = place.label;
            ghost.appendChild(lbl);
        }

        document.body.appendChild(ghost);
        ds.ghost = ghost;
    }

    function updateDropTarget(clientX, clientY) {
        var el = document.elementFromPoint(clientX, clientY);
        var cell = el && el.closest ? el.closest(".map-cell") : null;
        var nextIdx = cell ? Number(cell.getAttribute("data-index")) : null;

        if (nextIdx === dragState.fromIndex) nextIdx = null;
        if (dragState.hoverIndex === nextIdx) return;

        dragState.hoverIndex = nextIdx;
        var cells = gridEl.querySelectorAll(".map-cell");
        Array.prototype.forEach.call(cells, function (c) {
            c.classList.toggle("drop-target", Number(c.getAttribute("data-index")) === nextIdx);
        });
    }

    function finishInteraction(e) {
        var ds = dragState;
        if (!ds.active) {
            var tappedIdx = ds.fromIndex;
            cleanupDrag();
            selectCell(tappedIdx);
            return;
        }

        var targetIdx = ds.hoverIndex;
        var fromIdx = ds.fromIndex;
        cleanupDrag();

        if (targetIdx != null && targetIdx !== fromIdx) {
            var tmp = state.board[fromIdx];
            state.board[fromIdx] = state.board[targetIdx];
            state.board[targetIdx] = tmp;
            state.isBookMode = arraysEqual(state.board, BOOK_ORDER);

            if (state.selectedIndex === fromIdx) {
                state.selectedIndex = targetIdx;
            } else if (state.selectedIndex === targetIdx) {
                state.selectedIndex = fromIdx;
            }

            sfxSwap();
            renderGrid(false);
            updateSpotlight();
        }
    }

    function cleanupDrag() {
        if (!dragState) return;
        if (dragState.sourceEl) dragState.sourceEl.classList.remove("dragging");
        if (dragState.ghost && dragState.ghost.parentNode) {
            dragState.ghost.parentNode.removeChild(dragState.ghost);
        }
        var targets = gridEl.querySelectorAll(".drop-target");
        Array.prototype.forEach.call(targets, function (c) {
            c.classList.remove("drop-target");
        });
        dragState = null;
    }

    /* ═══ Randomizer + Fun Effects ═══ */
    function arraysEqual(a, b) {
        if (a.length !== b.length) return false;
        for (var i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    }

    function shuffleBoard() {
        var next = state.board.slice();
        var tries = 0;
        do {
            for (var i = next.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var tmp = next[i];
                next[i] = next[j];
                next[j] = tmp;
            }
            tries++;
        } while (arraysEqual(next, state.board) && tries < 6);

        state.board = next;
        state.selectedIndex = null;
        state.litCol = null;
        state.litRow = null;
        state.isBookMode = arraysEqual(state.board, BOOK_ORDER);

        randomBtn.classList.remove("rolling");
        void randomBtn.offsetWidth;
        randomBtn.classList.add("rolling");

        sfxShuffle();
        burstStars(randomBtn);
        renderGrid(true);
        updateSpotlight();
    }

    function resetToBook() {
        state.board = BOOK_ORDER.slice();
        state.selectedIndex = null;
        state.litCol = null;
        state.litRow = null;
        state.isBookMode = true;

        sfxPop();
        renderGrid(true);
        updateSpotlight();
    }

    function burstStars(originEl) {
        if (!originEl || !burstLayer) return;
        var rect = originEl.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var symbols = ["✨", "⭐", "🌟", "🎲", "📍"];

        for (var i = 0; i < 10; i++) {
            var star = document.createElement("span");
            star.className = "burst-star";
            star.textContent = symbols[i % symbols.length];

            var angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
            var dist = 55 + Math.random() * 75;
            star.style.left = cx + "px";
            star.style.top = cy + "px";
            star.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
            star.style.setProperty("--dy", Math.round(Math.sin(angle) * dist) + "px");
            star.style.setProperty("--rot", Math.round((Math.random() - 0.5) * 260) + "deg");

            burstLayer.appendChild(star);
            (function (el) {
                setTimeout(function () {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }, 700);
            })(star);
        }
    }

    /* ═══ Controls ═══ */
    randomBtn.addEventListener("click", shuffleBoard);
    bookBtn.addEventListener("click", resetToBook);

    labelsBtn.addEventListener("click", function () {
        state.labelsVisible = !state.labelsVisible;
        labelsBtn.classList.toggle("active", state.labelsVisible);
        labelsBtn.setAttribute("aria-pressed", state.labelsVisible ? "true" : "false");
        labelsBtnText.textContent = state.labelsVisible ? "Labels On" : "Labels Off";
        gridEl.classList.toggle("labels-hidden", !state.labelsVisible);
        sfxHeader();
    });

    speakBtn.addEventListener("click", function () {
        if (state.selectedIndex == null) return;
        var idx = state.selectedIndex;
        var trainConnected = isConnectedTrainLayout();
        if (trainConnected && idx === 5) {
            speakPlace({ name: "train", audio: "train.mp3" });
        } else {
            speakPlace(PLACES[state.board[idx]]);
        }
    });

    soundBtn.addEventListener("click", function () {
        state.sound = !state.sound;
        soundBtn.textContent = state.sound ? "🔊" : "🔇";
        soundBtn.classList.toggle("muted", !state.sound);
        soundBtn.setAttribute("aria-pressed", state.sound ? "true" : "false");
        if (state.sound) sfxPop();
    });

    fsBtn.addEventListener("click", function () {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(function () {});
        } else {
            document.exitFullscreen().catch(function () {});
        }
    });

    /* ═══ Init ═══ */
    renderGrid(false);
    updateSpotlight();
})();
