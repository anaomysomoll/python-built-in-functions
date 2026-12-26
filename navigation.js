(() => {

  // Open the existing Python playground
  const playgroundButton =
    document.getElementById("nav-playground");

  playgroundButton?.addEventListener("click", () => {

    const playground =
      document.getElementById("python-playground");

    if (playground) {
      playground.open = true;
    }

  });


  // Open the existing AI tutor
  const aiButton =
    document.getElementById("nav-ai");

  aiButton?.addEventListener("click", () => {

    const chatToggle =
      document.getElementById("chat-toggle");

    const chatPanel =
      document.getElementById("chat-panel");

    if (!chatToggle) return;

    const isClosed =
      !chatPanel ||
      chatPanel.hidden ||
      getComputedStyle(chatPanel).display === "none" ||
      getComputedStyle(chatPanel).visibility === "hidden" ||
      chatToggle.getAttribute("aria-expanded") === "false";

    if (isClosed) {
      chatToggle.click();
    }

  });

})();