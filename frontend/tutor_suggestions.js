"use strict";

(() => {

  function init() {

    const grid =
      document.getElementById("grid");

    const search =
      document.getElementById("searchInput");

    const bannerTop =
      document.querySelector(".banner-top");

    if (!grid || !search || !bannerTop) {
      return;
    }


    // ========================================
    // SEARCH SHORTCUT
    // ========================================

    const shortcut =
      document.createElement("button");

    shortcut.id = "function-ai-shortcut";

    shortcut.className = "search-ai-suggestion";

    shortcut.type = "button";

    shortcut.hidden = true;

    bannerTop.after(shortcut);

    let selectedFunction = "";


    // ========================================
    // SEND CONTEXT TO THE AI TUTOR
    // ========================================

    function askTutor(functionName) {

      if (!functionName) return;

      document.dispatchEvent(

        new CustomEvent("python-tutor:context", {

          detail: {
            functionName
          }

        })

      );

    }


    // ========================================
    // FUNCTION CARD INTERACTIONS
    // ========================================

    // One listener handles all function cards,
    // including cards created after filtering.

grid.addEventListener("click", event => {

  const button =
    event.target.closest(".ask-function");

  if (!button || !grid.contains(button)) {
    return;
  }

  const name =
    button.closest(".card")?.dataset.name;

  if (!name) return;

  askTutor(name);

}, true);


    // ========================================
    // CONTEXTUAL SEARCH SUGGESTIONS
    // ========================================

    function updateSearchShortcut() {

      const query = search.value
        .trim()
        .toLowerCase()
        .replace(/\s*\(\s*\)?\s*$/, "");

      const names = Array.from(

        grid.querySelectorAll(".card"),

        card => card.dataset.name

      ).filter(Boolean);


      // Only suggest recognizable function names.

      const matches =
        /^[a-z_][a-z0-9_]*$/.test(query)

          ? names.filter(name =>
              name.toLowerCase().startsWith(query)
            )

          : [];


      // Prioritize exact function matches.
      // Otherwise, suggest a unique prefix match.

      selectedFunction =

        matches.find(
          name =>
            name.toLowerCase() === query + "()"
        )

        ||

        (matches.length === 1
          ? matches[0]
          : "");


      // Hide the shortcut for ambiguous searches.

      shortcut.hidden = !selectedFunction;

      shortcut.textContent = selectedFunction

        ? "Ask AI about " + selectedFunction

        : "";

    }


    // Update the shortcut whenever the reference
    // is searched or filtered.

    document.addEventListener(

      "python-functions:rendered",

      updateSearchShortcut

    );


    // Let the student choose to open the tutor.

    shortcut.addEventListener("click", () => {

      askTutor(selectedFunction);

    });


    updateSearchShortcut();

  }


  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      init
    );

  } else {

    init();

  }

})();