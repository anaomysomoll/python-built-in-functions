
const PYODIDE_BASE =
  "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

const MAX_OUTPUT = 16000;

let pyodide;
let running = false;

async function initialize() {
  try {
    const { loadPyodide } = await import(
      PYODIDE_BASE + "pyodide.mjs"
    );

    pyodide = await loadPyodide({
      indexURL: PYODIDE_BASE
    });

    self.postMessage({
      type: "ready"
    });

  } catch (error) {
    self.postMessage({
      type: "load-error",
      message: String(error.message || error)
    });
  }
}

self.addEventListener("message", async event => {
  if (
    !pyodide ||
    running ||
    event.data.type !== "run"
  ) {
    return;
  }

  running = true;

  const { id, code, stdin } = event.data;

  let output = "";
  let truncated = false;
  let globals;
  let runnerGlobals;

  function write(text) {
    const line = String(text) + "\n";

    const remaining = MAX_OUTPUT - output.length;

    if (remaining > 0) {
      output += line.slice(0, remaining);
    }

    if (line.length > remaining) {
      truncated = true;
    }
  }

  function getOutput() {
    return output + (
      truncated ? "\n[Output limit reached.]" : ""
    );
  }

  try {
    // Support the Python input() function.

    const inputLines = stdin === ""
      ? []
      : stdin.replace(/\r\n/g, "\n").split("\n");

    let inputIndex = 0;

    pyodide.setStdin({
      stdin: () => inputLines[inputIndex++],
      isatty: false
    });

    // Capture printed output and errors.

    pyodide.setStdout({
      batched: write
    });

    pyodide.setStderr({
      batched: write
    });

    // Create fresh variables for every execution.

    globals = pyodide.runPython(
      "dict(__name__='__main__')"
    );

    runnerGlobals = pyodide.runPython("dict()");

    runnerGlobals.set("source", code);
    runnerGlobals.set("learner_globals", globals);

    // Execute the Python source and display the result.

    await pyodide.runPythonAsync(
      "from pyodide.code import eval_code_async\n" +
      "result = await eval_code_async(source, globals=learner_globals, filename='main.py')\n" +
      "if result is not None:\n" +
      "    print(repr(result))",
      {
        globals: runnerGlobals
      }
    );

    self.postMessage({
      type: "result",
      id: id,
      output: getOutput()
    });

  } catch (error) {
    self.postMessage({
      type: "error",
      id: id,
      output: getOutput(),
      message: String(error.message || error)
        .slice(0, MAX_OUTPUT)
    });

  } finally {
    if (runnerGlobals) {
      runnerGlobals.destroy();
    }

    if (globals) {
      globals.destroy();
    }

    running = false;
  }
});

initialize();
