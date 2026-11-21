/* Animals & Food — navigation + vocabulary hints only.
   No audio, scoring, timers or answer checking by design. */
(function () {
    "use strict";

    var data = window.ANIMAL_FOOD_DATA || [];
    var index = 0;
    var hintsVisible = false;

    var imgEl = document.getElementById("animal-img");
    var frameEl = document.getElementById("pic-frame");
    var nameEl = document.getElementById("animal-name");
    var sentenceEl = document.getElementById("sentence");
    var counterEl = document.getElementById("counter");
    var hintToggle = document.getElementById("hint-toggle");
    var hintLabel = hintToggle.querySelector(".toggle-label");
    var hintsEl = document.getElementById("hints");
    var animalHintEl = document.getElementById("hint-animal");
    var foodHintEl = document.getElementById("hint-food");
    var prevBtn = document.getElementById("prev-btn");
    var nextBtn = document.getElementById("next-btn");

    /* Build "Name the ______ [likes / doesn't like] ______." */
    function buildSentence(item) {
        sentenceEl.textContent = "";

        sentenceEl.appendChild(document.createTextNode(item.name + " the "));

        var animalBlank = document.createElement("span");
        animalBlank.className = "blank";
        sentenceEl.appendChild(animalBlank);

        sentenceEl.appendChild(document.createTextNode(" "));

        var choice = document.createElement("span");
        choice.className = "choice";
        choice.textContent = "[likes / doesn't like]";
        sentenceEl.appendChild(choice);

        sentenceEl.appendChild(document.createTextNode(" "));

        var foodBlank = document.createElement("span");
        foodBlank.className = "blank";
        sentenceEl.appendChild(foodBlank);

        sentenceEl.appendChild(document.createTextNode("."));
    }

    function setHints(on) {
        hintsVisible = on;
        hintsEl.hidden = !on;
        hintToggle.classList.toggle("on", on);
        hintToggle.setAttribute("aria-pressed", on ? "true" : "false");
        hintLabel.textContent = on ? "Hide Vocabulary Hints" : "Show Vocabulary Hints";
    }

    function render(animate) {
        if (!data.length) return;
        var item = data[index];

        imgEl.src = item.img;
        imgEl.alt = item.name + " the " + item.animal.toLowerCase();
        nameEl.textContent = item.name;
        buildSentence(item);
        counterEl.textContent = (index + 1) + " / " + data.length;

        animalHintEl.textContent = item.animal;
        foodHintEl.textContent = item.food;

        /* Hints always start hidden for every new animal. */
        setHints(false);

        if (animate) {
            frameEl.classList.remove("swap");
            void frameEl.offsetWidth;
            frameEl.classList.add("swap");
        }
    }

    function go(delta) {
        if (!data.length) return;
        index = (index + delta + data.length) % data.length;
        render(true);
    }

    prevBtn.addEventListener("click", function () { go(-1); });
    nextBtn.addEventListener("click", function () { go(1); });

    hintToggle.addEventListener("click", function () {
        setHints(!hintsVisible);
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(-1);
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            go(1);
        }
    });

    document.getElementById("fs-btn").addEventListener("click", function () {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(function () {});
        } else {
            document.exitFullscreen();
        }
    });

    /* Preload so Previous/Next feel instant on the classroom tablet. */
    for (var i = 0; i < data.length; i++) {
        var pre = new Image();
        pre.src = data[i].img;
    }

    render(false);
})();