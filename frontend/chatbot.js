"use strict";

(() => {

  // ========================================
  // CHATBOT INTERFACE
  // ========================================

  const chatbot = document.createElement("div");

  chatbot.id = "python-chatbot";

  chatbot.innerHTML = `
    <button
      id="chat-toggle"
      type="button"
      aria-expanded="false"
      aria-controls="chat-panel">

      Ask Python AI

    </button>

    <section
      id="chat-panel"
      hidden
      aria-label="Python AI Tutor">

      <div class="chat-header" role="group">

        <div class="chat-window-title">
          <h3>Python AI Tutor</h3>
          <p>Your Python learning assistant</p>
        </div>

        <div class="chat-window-actions">

          <button
            id="chat-expand"
            type="button"
            aria-label="Expand chat window"
            title="Expand chat window">
            ⤢
          </button>

          <button
            id="chat-close"
            type="button"
            aria-label="Close chatbot"
            title="Close chatbot">
            &times;
          </button>

        </div>

      </div>

      <div
        id="chat-messages"
        role="log"
        aria-live="polite">

        <div class="chat-message bot">
          Hi! I'm your Python tutor.
          Ask me any question about Python!
        </div>

      </div>

      <details id="chat-suggestions">

        <summary id="suggestion-title">
          Suggested questions
        </summary>

        <div id="suggestion-list"></div>

      </details>

      <form id="chat-form">

        <input
          id="chat-input"
          type="text"
          placeholder="Ask a Python question..."
          aria-label="Ask a Python question"
          maxlength="2000"
          autocomplete="off"
          required>

        <button id="chat-send" type="submit">
          Send
        </button>

      </form>

      <p class="chat-notice">
        AI can make mistakes.
        Avoid sharing sensitive information.
      </p>

    </section>
  `;

  document.body.appendChild(chatbot);


  // ========================================
  // DOM ELEMENTS AND STATE
  // ========================================

  const toggle = document.getElementById("chat-toggle");
  const panel = document.getElementById("chat-panel");
  const close = document.getElementById("chat-close");

  const messages = document.getElementById("chat-messages");

  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const send = document.getElementById("chat-send");

  const suggestions =
    document.getElementById("chat-suggestions");

  const suggestionTitle =
    document.getElementById("suggestion-title");

  const suggestionList =
    document.getElementById("suggestion-list");

  const conversationHistory = [];

  const MAX_HISTORY = 3;
  const REQUEST_TIMEOUT = 90000;

  let lastSuggestedDraft = "";


  // ========================================
  // MOVABLE AND EXPANDABLE CHAT WINDOW
  // ========================================

  const chatHeader = panel.querySelector(".chat-header");
  const expandButton = panel.querySelector("#chat-expand");

  const desktopChat =
    window.matchMedia("(min-width: 601px)");

  const VIEWPORT_MARGIN = 8;
  const KEYBOARD_STEP = 12;

  let chatDrag = null;


  // Reset the window to its default position

  function resetChatPosition() {

    panel.classList.remove("chat-positioned");

    panel.style.removeProperty("--chat-x");
    panel.style.removeProperty("--chat-y");

  }


  // Prevent the window from leaving the viewport

  function positionChat(left, top) {

    if (panel.hidden || !desktopChat.matches) return;

    const rect = panel.getBoundingClientRect();

    const viewportWidth =
      document.documentElement.clientWidth;

    const viewportHeight = window.innerHeight;

    const maxX = Math.max(
      VIEWPORT_MARGIN,
      viewportWidth - rect.width - VIEWPORT_MARGIN
    );

    const maxY = Math.max(
      VIEWPORT_MARGIN,
      viewportHeight - rect.height - VIEWPORT_MARGIN
    );

    const x = Math.min(
      maxX,
      Math.max(VIEWPORT_MARGIN, left)
    );

    const y = Math.min(
      maxY,
      Math.max(VIEWPORT_MARGIN, top)
    );

    panel.style.setProperty("--chat-x", x + "px");
    panel.style.setProperty("--chat-y", y + "px");

    panel.classList.add("chat-positioned");

  }


  // Keep the window visible after resizing

  function clampChatPosition() {

    if (
      panel.hidden ||
      !desktopChat.matches ||
      !panel.classList.contains("chat-positioned")
    ) return;

    const rect = panel.getBoundingClientRect();

    positionChat(rect.left, rect.top);

  }


  // Expand or restore the chat window

  function setChatExpanded(expanded) {

    panel.classList.toggle("is-expanded", expanded);

    const label = expanded
      ? "Restore chat window"
      : "Expand chat window";

    expandButton.textContent = expanded
      ? "⤡"
      : "⤢";

    expandButton.setAttribute("aria-label", label);

    expandButton.title = label;

    clampChatPosition();

  }


  expandButton.addEventListener("click", () => {

    if (!desktopChat.matches) return;

    setChatExpanded(
      !panel.classList.contains("is-expanded")
    );

  });


  // Start dragging using pointer capture

  chatHeader.addEventListener("pointerdown", event => {

    if (
      !desktopChat.matches ||
      !event.isPrimary ||
      event.button !== 0 ||
      event.target.closest("button") ||
      chatDrag
    ) return;

    const rect = panel.getBoundingClientRect();

    chatDrag = {

      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: rect.left,
      top: rect.top

    };

    event.preventDefault();

    chatHeader.focus({
      preventScroll: true
    });

    chatHeader.setPointerCapture(event.pointerId);

    chatHeader.classList.add("is-dragging");

  });


  // Move the chat window

  chatHeader.addEventListener("pointermove", event => {

    if (
      !chatDrag ||
      event.pointerId !== chatDrag.id
    ) return;

    positionChat(

      chatDrag.left + event.clientX - chatDrag.startX,

      chatDrag.top + event.clientY - chatDrag.startY

    );

  });


  // Stop dragging

  function stopChatDrag() {

    const id = chatDrag?.id;

    chatDrag = null;

    chatHeader.classList.remove("is-dragging");

    if (
      id !== undefined &&
      chatHeader.hasPointerCapture(id)
    ) {

      chatHeader.releasePointerCapture(id);

    }

  }


  for (const type of [
    "pointerup",
    "pointercancel",
    "lostpointercapture"
  ]) {

    chatHeader.addEventListener(type, event => {

      if (
        chatDrag &&
        event.pointerId === chatDrag.id
      ) {

        stopChatDrag();

      }

    });

  }


  // Double-click the header to reset the window

  chatHeader.addEventListener("dblclick", event => {

    if (
      desktopChat.matches &&
      !event.target.closest("button")
    ) {

      resetChatPosition();

    }

  });


  // Accessible keyboard movement

  chatHeader.addEventListener("keydown", event => {

    if (
      !desktopChat.matches ||
      event.target !== chatHeader
    ) return;

    if (event.key === "Home") {

      event.preventDefault();

      resetChatPosition();

      return;

    }

    const directions = {

      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1]

    };

    if (!Object.hasOwn(directions, event.key)) return;

    event.preventDefault();

    const [dx, dy] = directions[event.key];

    const step = event.shiftKey
      ? 48
      : KEYBOARD_STEP;

    const rect = panel.getBoundingClientRect();

    positionChat(

      rect.left + dx * step,

      rect.top + dy * step

    );

  });


  // Responsive window behavior

  function updateChatLayout() {

    stopChatDrag();

    chatHeader.tabIndex =
      desktopChat.matches ? 0 : -1;

    chatHeader.setAttribute(

      "aria-label",

      desktopChat.matches

        ? "Chat window. Use arrow keys to move; Home resets position."

        : "Chat window controls"

    );

    chatHeader.title = desktopChat.matches

      ? "Drag to move. Double-click to reset position."

      : "";

    // Narrow screens retain their normal layout

    if (!desktopChat.matches) {

      resetChatPosition();

      setChatExpanded(false);

    } else {

      clampChatPosition();

    }

  }


  desktopChat.addEventListener(
    "change",
    updateChatLayout
  );

  window.addEventListener(
    "resize",
    clampChatPosition
  );

  updateChatLayout();


  // ========================================
  // OPEN AND CLOSE CHATBOT
  // ========================================

  function setOpen(open, focusInput = true) {

    panel.hidden = !open;

    if (open) {

      clampChatPosition();

    } else {

      stopChatDrag();

    }

    toggle.setAttribute(
      "aria-expanded",
      String(open)
    );

    if (open) {

      if (focusInput && !input.disabled) {

        input.focus({
          preventScroll: true
        });

      } else {

        suggestionTitle.focus({
          preventScroll: true
        });

      }

    } else {

      toggle.focus({
        preventScroll: true
      });

    }

  }


  toggle.addEventListener("click", () => {

    setOpen(
      panel.hidden,
      !window.matchMedia("(max-width: 600px)").matches
    );

  });


  close.addEventListener("click", () => {

    setOpen(false);

  });


  document.addEventListener("keydown", event => {

    if (
      event.key === "Escape" &&
      !panel.hidden &&
      (
        panel.contains(document.activeElement) ||
        document.activeElement === toggle
      )
    ) {

      setOpen(false);

    }

  });


  // ========================================
  // SUGGESTED QUESTIONS
  // ========================================

  function fillQuestion(question, focus = true) {

    if (input.disabled) return;

    input.value = question;

    lastSuggestedDraft = question;

    if (focus) {

      input.focus({
        preventScroll: true
      });

    }

  }


  function showSuggestions(name = "") {

    suggestionTitle.textContent = name

      ? "Questions about " + name

      : "Suggested questions";

    const questions = name ? [

      "What does " + name + " do?",

      "Show me a simple example of " + name + ".",

      "Give me a practice exercise using " + name + "."

    ] : [

      "What does len() do?",

      "What is the difference between list() and tuple()?",

      "Give me a beginner Python exercise."

    ];

    suggestionList.replaceChildren();

    questions.forEach(question => {

      const button = document.createElement("button");

      button.type = "button";

      button.className = "suggestion-button";

      button.textContent = question;

      button.disabled = input.disabled;

      button.addEventListener("click", () => {

        fillQuestion(question);

        suggestions.open = false;

      });

      suggestionList.appendChild(button);

    });

  }


  // Connect function cards and search results
  // to the AI tutor

  document.addEventListener("python-tutor:context", event => {

    const name = event.detail?.functionName;

    if (
      typeof name !== "string" ||
      !/^[a-zA-Z_][a-zA-Z0-9_]*\(\)$/.test(name)
    ) return;

    showSuggestions(name);

    suggestions.open = true;

    setOpen(true, false);

    // Preserve the user's current draft

    if (
      !input.value.trim() ||
      input.value === lastSuggestedDraft
    ) {

      fillQuestion(

        "What does " + name + " do?",

        false

      );

    }

  });


  // Initialize general suggestions

  showSuggestions();

  suggestions.open =
    !window.matchMedia("(max-width: 600px)").matches;


  // ========================================
  // SAFE MESSAGE RENDERING
  // ========================================

  function addMessage(text, sender) {

    const message = document.createElement("div");

    message.className =
      "chat-message " + sender;

    message.textContent = text;

    messages.appendChild(message);

    messages.scrollTop =
      messages.scrollHeight;

    return message;

  }


  // Render inline Markdown without raw HTML

  function appendInline(element, text) {

    const pattern =
      /`([^`]+)`|\*\*(.+?)\*\*|\*(.+?)\*/g;

    let lastIndex = 0;

    for (const match of text.matchAll(pattern)) {

      element.appendChild(

        document.createTextNode(
          text.slice(lastIndex, match.index)
        )

      );

      const node = document.createElement(

        match[1] !== undefined
          ? "code"
          : match[2] !== undefined
            ? "strong"
            : "em"

      );

      node.textContent =
        match[1] ?? match[2] ?? match[3];

      element.appendChild(node);

      lastIndex =
        match.index + match[0].length;

    }

    element.appendChild(

      document.createTextNode(
        text.slice(lastIndex)
      )

    );

  }


  // Split Markdown table cells

  function splitTableRow(line) {

    return line.trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split(/(?<!\\)\|/)
      .map(cell =>
        cell.replace(/\\\|/g, "|").trim()
      );

  }


  // ========================================
  // FORMAT AI RESPONSES
  // ========================================

  function renderReply(element, text) {

    element.replaceChildren();

    element.classList.add("formatted");

    const lines = text.split(/\r?\n/);

    let activeList = null;

    for (let i = 0; i < lines.length; i++) {

      const line = lines[i].trim();


      // Code blocks

      if (line.startsWith("```")) {

        activeList = null;

        const language = line.slice(3).trim();

        const codeLines = [];

        i++;

        while (
          i < lines.length &&
          !lines[i].trim().startsWith("```")
        ) {

          codeLines.push(lines[i]);

          i++;

        }

        const wrapper =
          document.createElement("div");

        wrapper.className = "chat-code-block";

        const label =
          document.createElement("div");

        label.className = "chat-code-label";

        label.textContent = language || "Code";

        const pre =
          document.createElement("pre");

        const code =
          document.createElement("code");

        code.textContent =
          codeLines.join("\n");

        pre.appendChild(code);

        wrapper.append(label, pre);

        element.appendChild(wrapper);

        continue;

      }


      // Empty lines

      if (!line) {

        activeList = null;

        continue;

      }


      // Markdown tables

      const header = splitTableRow(line);

      const separator = lines[i + 1]

        ? splitTableRow(lines[i + 1])

        : [];

      if (
        line.includes("|") &&
        header.length >= 2 &&
        separator.length === header.length &&
        separator.every(
          cell => /^:?-{3,}:?$/.test(cell)
        )
      ) {

        activeList = null;

        const wrapper =
          document.createElement("div");

        wrapper.className = "chat-table-wrap";

        const table =
          document.createElement("table");

        const thead =
          document.createElement("thead");

        const tbody =
          document.createElement("tbody");


        function addRow(parent, cells, isHeader) {

          const row = document.createElement("tr");

          cells.forEach(value => {

            const cell = document.createElement(

              isHeader ? "th" : "td"

            );

            if (isHeader) {

              cell.scope = "col";

            }

            appendInline(cell, value);

            row.appendChild(cell);

          });

          parent.appendChild(row);

        }


        addRow(thead, header, true);

        i++;

        while (
          i + 1 < lines.length &&
          lines[i + 1].includes("|")
        ) {

          const cells =
            splitTableRow(lines[i + 1]);

          if (cells.length !== header.length) {

            break;

          }

          addRow(tbody, cells, false);

          i++;

        }

        table.append(thead, tbody);

        wrapper.appendChild(table);

        element.appendChild(wrapper);

        continue;

      }


      // Headings

      const heading =
        line.match(/^#{1,6}\s+(.+)$/);

      if (heading) {

        activeList = null;

        const title =
          document.createElement("h4");

        appendInline(title, heading[1]);

        element.appendChild(title);

        continue;

      }


      // Horizontal divider

      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {

        activeList = null;

        element.appendChild(
          document.createElement("hr")
        );

        continue;

      }


      // Bullet points and numbered lists

      const bullet =
        line.match(/^[-*+]\s+(.+)$/);

      const numbered =
        line.match(/^(\d+)\.\s+(.+)$/);

      if (bullet || numbered) {

        const listType =
          numbered ? "ol" : "ul";

        if (
          !activeList ||
          activeList.tagName.toLowerCase() !== listType
        ) {

          activeList =
            document.createElement(listType);

          if (numbered) {

            activeList.start =
              Number(numbered[1]);

          }

          element.appendChild(activeList);

        }

        const item =
          document.createElement("li");

        appendInline(

          item,

          numbered ? numbered[2] : bullet[1]

        );

        activeList.appendChild(item);

        continue;

      }


      // Normal paragraphs

      activeList = null;

      const paragraph =
        document.createElement("p");

      appendInline(paragraph, line);

      element.appendChild(paragraph);

    }

  }


  // ========================================
  // RAG REFERENCE SOURCES
  // ========================================

  function appendSources(element, sources) {

    if (
      !Array.isArray(sources) ||
      !sources.length
    ) return;

    const container =
      document.createElement("div");

    container.className = "chat-sources";

    const heading =
      document.createElement("div");

    heading.className = "chat-sources-title";

    heading.textContent =
      "Retrieved references";

    container.appendChild(heading);

    let added = 0;

    for (const source of sources.slice(0, 3)) {

      try {

        const url = new URL(source.url);

        // Allow only official Python documentation

        if (
          url.origin !== "https://docs.python.org" ||
          url.pathname !== "/3/library/functions.html"
        ) continue;

        const link =
          document.createElement("a");

        link.href = url.href;

        link.textContent =
          (source.name || "Reference") +
          " — Python docs";

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        container.appendChild(link);

        added++;

      } catch {

        continue;

      }

    }

    if (added > 0) {

      element.appendChild(container);

    }

  }


  // ========================================
  // BACKEND API COMMUNICATION
  // ========================================

  function setBusy(busy) {

    input.disabled = busy;

    send.disabled = busy;

    send.textContent =
      busy ? "..." : "Send";

    suggestionList

      .querySelectorAll("button")

      .forEach(button => {

        button.disabled = busy;

      });

  }


  async function sendMessage() {

    const question = input.value.trim();

    if (!question || send.disabled) {

      return;

    }

    addMessage(question, "user");

    input.value = "";

    lastSuggestedDraft = "";

    suggestions.open = false;

    setBusy(true);

    const loading =
      addMessage("Thinking...", "bot");

    const controller =
      new AbortController();

    const timeout = setTimeout(() => {

      controller.abort();

    }, REQUEST_TIMEOUT);

    try {

      const response = await fetch("/api/chat", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({

          message: question,

          history: conversationHistory

        }),

        signal: controller.signal

      });

      const data = await response.json()
        .catch(() => null);

      if (!response.ok) {

        throw new Error(

          typeof data?.detail === "string"

            ? data.detail

            : "The AI tutor is currently unavailable."

        );

      }

      const reply = data?.reply;

      if (
        typeof reply !== "string" ||
        !reply.trim()
      ) {

        throw new Error(
          "No response received."
        );

      }


      // Render the AI response

      renderReply(loading, reply);


      // Display retrieved references

      appendSources(loading, data.sources);


      // Store completed conversation exchange

      conversationHistory.push({

        question,

        answer: Array.from(reply)
          .slice(0, 3000)
          .join("")

      });


      // Keep only the last three exchanges

      if (
        conversationHistory.length > MAX_HISTORY
      ) {

        conversationHistory.shift();

      }

    } catch (error) {

      console.error(
        "Chat request failed:",
        error.name
      );

      loading.textContent =

        error.name === "AbortError"

          ? "The request took too long. Please try again."

          : error.message;

      loading.classList.add("error");

    } finally {

      clearTimeout(timeout);

      setBusy(false);

      messages.scrollTop =
        messages.scrollHeight;

      if (
        !panel.hidden &&
        (
          document.activeElement === input ||
          document.activeElement === send ||
          document.activeElement === document.body
        )
      ) {

        input.focus({
          preventScroll: true
        });

      }

    }

  }


  // Submit only when requested by the user

  form.addEventListener("submit", event => {

    event.preventDefault();

    sendMessage();

  });

})();