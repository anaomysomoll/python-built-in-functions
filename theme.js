(() => {

  const STORAGE_KEY = "python-theme";

  let currentTheme = "light";

  // Restore the saved theme
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY);

    if (savedTheme === "dark") {
      currentTheme = "dark";
    }

  } catch {
    // Use light mode if storage is unavailable
  }

  document.documentElement.dataset.theme = currentTheme;


  function initializeTheme() {

    const banner = document.querySelector(".banner-top");
    const searchBox = document.querySelector(".search-box");

    if (!banner || !searchBox) return;

    const tools = document.createElement("div");
    tools.className = "banner-tools";

    const toggle = document.createElement("button");
    toggle.id = "theme-toggle";
    toggle.type = "button";

    searchBox.before(tools);

    tools.appendChild(searchBox);
    tools.appendChild(toggle);


    function updateTheme() {

      document.documentElement.dataset.theme =
        currentTheme;

      const isDark = currentTheme === "dark";

      toggle.textContent = isDark
        ? "☀ Light"
        : "☾ Dark";

      toggle.setAttribute(
        "aria-label",
        isDark
          ? "Switch to light mode"
          : "Switch to dark mode"
      );

      try {
        localStorage.setItem(
          STORAGE_KEY,
          currentTheme
        );
      } catch {
        // Theme still works without storage
      }
    }


    toggle.addEventListener("click", () => {

      currentTheme =
        currentTheme === "dark"
          ? "light"
          : "dark";

      updateTheme();
    });

    updateTheme();
  }


  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initializeTheme
    );

  } else {
    initializeTheme();
  }

})();