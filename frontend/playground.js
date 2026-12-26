"use strict";

(() => {
  const INITIAL_CODE = "numbers = [10, 20, 30]\nprint(sum(numbers))";
  const LOAD_TIMEOUT = 90000;
  const RUN_TIMEOUT = 10000;
  const INDENT = "    ";

  function init() {

    const banner = document.querySelector(".banner");

    if (!banner || document.getElementById("python-playground")) {
      return;
    }

    const panel = document.createElement("details");

    panel.className = "playground";
    panel.id = "python-playground";

    panel.innerHTML = `
      <summary class="playground-summary">
        Python playground
      </summary>

      <div class="playground-body">

        <p class="playground-description">
          Write Python code and run it in your browser.
          Use print() to display results.
          The first run downloads the Python runtime.
        </p>

        <div class="playground-code-panel">

          <div class="playground-editor-toolbar">

            <label for="playground-code">
              main.py
            </label>

            <span id="playground-cursor">
              Ln 1, Col 1
            </span>

          </div>

          <div class="playground-numbered-editor">

            <div
              class="playground-gutter"
              id="playground-gutter"
              aria-hidden="true">

              <div id="playground-lines"></div>

            </div>

            <textarea
              id="playground-code"
              class="playground-editor"
              rows="7"
              maxlength="16000"
              spellcheck="false"
              autocapitalize="off"
              autocomplete="off"
              aria-describedby="playground-shortcuts"
              wrap="off"></textarea>

          </div>

        </div>

        <p
          class="playground-shortcuts"
          id="playground-shortcuts">

          Tab: indent · Esc then Tab: leave editor · Ctrl/⌘ + Enter: run

        </p>

        <label
          class="playground-label"
          for="playground-input">

          Program input (optional, one value per line)

        </label>

        <textarea
          id="playground-input"
          class="playground-input"
          rows="2"
          maxlength="8000"
          spellcheck="false"
          placeholder="For programs that use input()"></textarea>

        <div class="playground-actions">

          <button
            type="button"
            id="playground-run"
            class="playground-button primary">
            ▶ Run code
          </button>

          <button
            type="button"
            id="playground-stop"
            class="playground-button"
            disabled>
            Stop
          </button>

          <button
            type="button"
            id="playground-reset"
            class="playground-button">
            Reset example
          </button>

          <span
            id="playground-status"
            class="playground-status"
            role="status">
            Ready
          </span>

        </div>

        <div class="playground-label">
          Output
        </div>

        <pre
          id="playground-output"
          class="playground-output"
          aria-live="polite">Run your code to see the result.</pre>

      </div>
    `;

    banner.after(panel);

    // DOM elements

    const editor = panel.querySelector("#playground-code");
    const input = panel.querySelector("#playground-input");

    const run = panel.querySelector("#playground-run");
    const stop = panel.querySelector("#playground-stop");
    const reset = panel.querySelector("#playground-reset");

    const status = panel.querySelector("#playground-status");
    const output = panel.querySelector("#playground-output");

    const gutter = panel.querySelector("#playground-gutter");
    const lines = panel.querySelector("#playground-lines");
    const cursor = panel.querySelector("#playground-cursor");

    editor.value = INITIAL_CODE;
    editor.setSelectionRange(0, 0);

    input.value = "";

    // Python worker state

    let worker = null;
    let loaded = false;
    let pending = null;
    let timer = null;
    let counter = 0;

    // Editor state

    let allowTabExit = false;
    let lastLineCount = 0;


    // ========================================
    // EDITOR FUNCTIONALITY
    // ========================================

    // Synchronize line numbers with scrolling

    function syncLineScroll() {

      lines.style.transform =
        "translateY(-" + editor.scrollTop + "px)";

    }


    // Update the current line and column

    function updateCursor() {

      const caret =
        editor.selectionDirection === "backward"
          ? editor.selectionStart
          : editor.selectionEnd;

      const before = editor.value.slice(0, caret);

      const line = before.split("\n").length;

      const column =
        before.length - before.lastIndexOf("\n");

      cursor.textContent =
        "Ln " + line + ", Col " + column;

    }


    // Update the line number gutter

    function updateEditor() {

      const count = editor.value.split("\n").length;

      if (count !== lastLineCount) {

        lines.textContent = Array.from(
          { length: count },
          (_, index) => index + 1
        ).join("\n");

        gutter.style.width =
          "calc(" +
          Math.max(2, String(count).length) +
          "ch + 16px)";

        lastLineCount = count;

      }

      syncLineScroll();
      updateCursor();

    }


    // Insert text at the current cursor position

    function insertText(text) {

      const start = editor.selectionStart;
      const end = editor.selectionEnd;

      const length =
        editor.value.length -
        (end - start) +
        text.length;

      if (
        editor.maxLength >= 0 &&
        length > editor.maxLength
      ) return;

      editor.setRangeText(
        text,
        start,
        end,
        "end"
      );

      updateEditor();

    }


    // ========================================
    // PYTHON WORKER FUNCTIONALITY
    // ========================================

    function setBusy(busy, message) {

      run.disabled = busy;
      reset.disabled = busy;
      stop.disabled = !busy;

      status.textContent = message;

    }


    function showOutput(message, isError = false) {

      output.textContent = message;

      output.classList.toggle(
        "has-error",
        isError
      );

    }


    function clearTimer() {

      if (timer !== null) {
        clearTimeout(timer);
      }

      timer = null;

    }


    function destroyWorker() {

      clearTimer();

      if (worker) {
        worker.terminate();
      }

      worker = null;
      loaded = false;
      pending = null;

    }


    function abort(message, isError = true) {

      destroyWorker();

      setBusy(
        false,
        isError ? "Stopped" : "Ready"
      );

      showOutput(message, isError);

    }


    function sendCode() {

      if (!worker || !loaded || !pending) {
        return;
      }

      clearTimer();

      setBusy(true, "Running...");
      showOutput("Running Python...");

      worker.postMessage(pending);

      timer = setTimeout(() => {

        abort(
          "Execution stopped after 10 seconds. " +
          "Check for long or infinite loops."
        );

      }, RUN_TIMEOUT);

    }


    function createWorker() {

      const instance = new Worker(
        "./python-worker.js",
        { type: "module" }
      );

      worker = instance;

      instance.addEventListener("message", event => {

        if (worker !== instance) return;

        const message = event.data;

        if (message.type === "ready") {

          loaded = true;

          sendCode();

          return;

        }

        if (message.type === "load-error") {

          abort(
            "Unable to load Python. Check your internet connection.\n" +
            message.message
          );

          return;

        }

        if (!pending || message.id !== pending.id) {
          return;
        }

        if (
          message.type === "result" ||
          message.type === "error"
        ) {

          clearTimer();

          pending = null;

          const failed = message.type === "error";

          const result = failed
            ? [message.output, message.message]
                .filter(Boolean)
                .join("\n")
            : (
                message.output ||
                "(Program finished with no output.)"
              );

          showOutput(result, failed);

          setBusy(
            false,
            failed ? "Python error" : "Finished"
          );

        }

      });


      instance.addEventListener("error", event => {

        if (worker !== instance) return;

        event.preventDefault();

        abort(
          "The Python worker could not run.\n" +
          "Check that python-worker.js is saved correctly.\n" +
          (event.message || "")
        );

      });

    }


    function runCode() {

      if (pending) return;

      const code = editor.value;

      if (!code.trim()) {

        setBusy(false, "Ready");

        showOutput(
          "Enter some Python code first."
        );

        return;

      }

      pending = {
        type: "run",
        id: ++counter,
        code: code,
        stdin: input.value
      };

      if (worker && loaded) {

        sendCode();

        return;

      }

      setBusy(true, "Loading Python...");

      showOutput(
        "Downloading the Python runtime. Please wait."
      );

      try {

        createWorker();

        timer = setTimeout(() => {

          abort(
            "Python took too long to load. " +
            "Check your internet connection and try again."
          );

        }, LOAD_TIMEOUT);

      } catch (error) {

        abort(
          "Could not start the Python worker.\n" +
          "Refresh the website and try again.\n" +
          error.message
        );

      }

    }


    // ========================================
    // USER INTERACTIONS
    // ========================================

    run.addEventListener("click", runCode);


    stop.addEventListener("click", () => {

      abort(
        "Execution stopped by you.",
        false
      );

    });


    reset.addEventListener("click", () => {

      editor.value = INITIAL_CODE;
      input.value = "";

      editor.setSelectionRange(0, 0);

      editor.scrollTop = 0;
      editor.scrollLeft = 0;

      showOutput(
        "Run your code to see the result."
      );

      setBusy(false, "Ready");

      updateEditor();

    });


    // Keep the line numbers and cursor updated

    editor.addEventListener("input", updateEditor);

    editor.addEventListener("scroll", syncLineScroll);

    editor.addEventListener("click", updateCursor);

    editor.addEventListener("keyup", updateCursor);

    editor.addEventListener("select", updateCursor);

    editor.addEventListener("focus", updateCursor);

    editor.addEventListener("blur", () => {

      allowTabExit = false;

    });

    document.addEventListener("selectionchange", () => {

      if (document.activeElement === editor) {

        updateCursor();

      }

    });


    // ========================================
    // KEYBOARD SHORTCUTS
    // ========================================

    editor.addEventListener("keydown", event => {

      if (event.isComposing) return;


      // Ctrl/Command + Enter: Run Python

      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === "Enter"
      ) {

        event.preventDefault();

        runCode();

        return;

      }


      // Allow keyboard users to leave the editor

      if (event.key === "Escape") {

        allowTabExit = true;

        return;

      }


      // Tab: insert four spaces

      if (event.key === "Tab") {

        if (
          allowTabExit ||
          event.shiftKey ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        ) {

          allowTabExit = false;

          return;

        }

        event.preventDefault();

        insertText(INDENT);

        return;

      }

      allowTabExit = false;


      // Enter: preserve indentation

      if (
        event.key === "Enter" &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.metaKey
      ) {

        event.preventDefault();

        const before = editor.value.slice(
          0,
          editor.selectionStart
        );

        const currentLine = before.slice(
          before.lastIndexOf("\n") + 1
        );

        const indent =
          currentLine.match(/^[ \t]*/)[0];

        const extra =
          currentLine.trimEnd().endsWith(":")
            ? INDENT
            : "";

        insertText(
          "\n" + indent + extra
        );

      }

    });


    panel.addEventListener(
      "toggle",
      syncLineScroll
    );


    window.addEventListener("pagehide", () => {

      if (pending) {

        abort(
          "Execution stopped when leaving the page.",
          false
        );

      } else {

        destroyWorker();

      }

    });


    // Initialize editor

    updateEditor();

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