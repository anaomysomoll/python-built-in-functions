"use strict";

/*
 * BasicPythonFunctions — function reference
 * 1. Categories and learning data
 * 2. Search and filtering
 * 3. Accessible, expandable function cards
 *
 * Works with the original index.html and style.css.
 * Examples are reference snippets, not an executable Python environment.
 */

const CATS = {
  "math": "Math & Numbers",
  "type": "Type Conversion",
  "iterable": "Iterables & Sequences",
  "string": "Strings & Repr",
  "object": "Object & Class Tools",
  "functional": "Functional",
  "io": "Input / Output",
  "scope": "Scope & Introspection",
  "advanced": "Advanced / Internals"
};

const procs = [
  {"name":"abs()","tag":"math","sig":"abs(x)","desc":"Returns the non-negative absolute value of a real number, or the magnitude of a complex number.","input":"x = -7","output":"7","example":"abs(-7)\n# 7\nabs(3-4j)\n# 5.0"},
  {"name":"aiter()","tag":"io","sig":"aiter(async_iterable)","desc":"Turns an async-iterable object into an async iterator, so you can step through it with anext().","input":"an async-iterable object","output":"an async iterator","example":"it = aiter(my_async_gen())"},
  {"name":"all()","tag":"iterable","sig":"all(iterable)","desc":"Checks a whole iterable and returns True only if every item is truthy (or the iterable is empty).","input":"[1, 2, 3]","output":"True","example":"all([1, 2, 3])\n# True\nall([1, 0, 3])\n# False"},
  {"name":"anext()","tag":"io","sig":"anext(async_iterator, default)","desc":"The async version of next() — awaited to pull the next value from an async iterator.","input":"an async iterator","output":"next value (awaited)","example":"value = await anext(it)"},
  {"name":"any()","tag":"iterable","sig":"any(iterable)","desc":"Returns True the moment it finds one truthy item in an iterable; False if none are truthy.","input":"[0, 0, 5]","output":"True","example":"any([0, 0, 5])\n# True\nany([0, 0, 0])\n# False"},
  {"name":"ascii()","tag":"string","sig":"ascii(object)","desc":"Like repr(), but escapes any non-ASCII characters so the result is plain ASCII text.","input":"'café'","output":"\"'caf\\xe9'\"","example":"ascii('café')\n# \"'caf\\xe9'\""},
  {"name":"bin()","tag":"type","sig":"bin(x)","desc":"Converts an integer into its binary text form, prefixed with 0b.","input":"10","output":"'0b1010'","example":"bin(10)\n# '0b1010'"},
  {"name":"bool()","tag":"type","sig":"bool(x)","desc":"Evaluates a value using Python's truthiness rules and returns True or False.","input":"0","output":"False","example":"bool(0)\n# False\nbool('hi')\n# True"},
  {"name":"breakpoint()","tag":"advanced","sig":"breakpoint()","desc":"Drops you straight into the debugger at the line where it's called, saving an explicit pdb import.","input":"(no arguments needed)","output":"opens the debugger","example":"breakpoint()\n# (Pdb) prompt appears"},
  {"name":"bytearray()","tag":"type","sig":"bytearray(source)","desc":"Builds a mutable sequence of bytes, which you can edit in place unlike bytes objects.","input":"5","output":"bytearray(b'\\x00\\x00\\x00\\x00\\x00')","example":"bytearray(5)\n# bytearray(b'\\x00\\x00\\x00\\x00\\x00')"},
  {"name":"bytes()","tag":"type","sig":"bytes(source)","desc":"Creates an immutable sequence of bytes, useful for raw binary data.","input":"'hi', 'utf-8'","output":"b'hi'","example":"bytes('hi', 'utf-8')\n# b'hi'"},
  {"name":"callable()","tag":"object","sig":"callable(object)","desc":"Tells you whether an object can be called like a function (has a __call__ method).","input":"print","output":"True","example":"callable(print)\n# True\ncallable(42)\n# False"},
  {"name":"chr()","tag":"string","sig":"chr(i)","desc":"Turns a Unicode code point number into the matching single character.","input":"97","output":"'a'","example":"chr(97)\n# 'a'\nchr(8364)\n# '€'"},
  {"name":"classmethod()","tag":"object","sig":"@classmethod","desc":"Decorator that turns a method into one bound to the class itself rather than an instance.","input":"a method definition","output":"a class method","example":"class C:\n    @classmethod\n    def make(cls):\n        return cls()"},
  {"name":"compile()","tag":"advanced","sig":"compile(source, filename, mode)","desc":"Compiles a string of Python source (or an AST) into a code object that exec() or eval() can run.","input":"'1 + 1', '<string>', 'eval'","output":"a code object","example":"c = compile('1 + 1', '<string>', 'eval')\neval(c)\n# 2"},
  {"name":"complex()","tag":"type","sig":"complex(real, imag)","desc":"Builds a complex number from real/imaginary parts, or parses one from a string.","input":"2, 3","output":"(2+3j)","example":"complex(2, 3)\n# (2+3j)"},
  {"name":"delattr()","tag":"object","sig":"delattr(object, name)","desc":"Removes a named attribute from an object, equivalent to writing del object.name.","input":"obj, 'color'","output":"attribute removed","example":"class Item:\n    pass\n\nobj = Item()\nobj.color = 'red'\ndelattr(obj, 'color')\nhasattr(obj, 'color')\n# False"},
  {"name":"dict()","tag":"type","sig":"dict(**kwargs)","desc":"Creates a new dictionary, from keyword args, a mapping, or an iterable of key/value pairs.","input":"a=1, b=2","output":"{'a': 1, 'b': 2}","example":"dict(a=1, b=2)\n# {'a': 1, 'b': 2}"},
  {"name":"dir()","tag":"scope","sig":"dir(object)","desc":"Lists the names available in the current scope, or the attributes of an object if you pass one.","input":"[1, 2, 3]","output":"a sorted list of attribute names","example":"dir([1, 2])\n# ['append', 'clear', 'copy', ...]"},
  {"name":"divmod()","tag":"math","sig":"divmod(a, b)","desc":"Returns a tuple containing the quotient from floor division and the remainder.","input":"7, 2","output":"(3, 1)","example":"divmod(7, 2)\n# (3, 1)"},
  {"name":"enumerate()","tag":"iterable","sig":"enumerate(iterable, start=0)","desc":"Wraps an iterable so each item comes paired with a running index, handy for numbered loops.","input":"['a', 'b']","output":"[(0, 'a'), (1, 'b')]","example":"list(enumerate(['a', 'b']))\n# [(0, 'a'), (1, 'b')]"},
  {"name":"eval()","tag":"advanced","sig":"eval(source)","desc":"Evaluates a Python expression and returns its result. Only evaluate expressions you trust.","input":"'2 + 3'","output":"5","example":"x = 1\neval('x + 1')\n# 2"},
  {"name":"exec()","tag":"advanced","sig":"exec(source)","desc":"Executes Python statements and returns None. Only execute code you trust.","input":"'x = 5\\nprint(x)'","output":"5 (printed)","example":"exec('x = 5\\nprint(x)')\n# 5"},
  {"name":"filter()","tag":"functional","sig":"filter(function, iterable)","desc":"Returns an iterator containing items for which a function returns a truthy value. With None, it keeps truthy items.","input":"lambda n: n>2, [1,2,3,4]","output":"[3, 4]","example":"list(filter(lambda n: n > 2, [1, 2, 3, 4]))\n# [3, 4]"},
  {"name":"float()","tag":"type","sig":"float(x)","desc":"Converts a number or numeric string into a floating-point value.","input":"'3.14'","output":"3.14","example":"float('3.14')\n# 3.14"},
  {"name":"format()","tag":"string","sig":"format(value, format_spec)","desc":"Formats a single value into a string according to a format-spec mini-language pattern.","input":"255, '#x'","output":"'0xff'","example":"format(255, '#x')\n# '0xff'"},
  {"name":"frozenset()","tag":"type","sig":"frozenset(iterable)","desc":"Creates an immutable version of a set — useful as a dict key or set element.","input":"[1, 2, 2, 3]","output":"frozenset({1, 2, 3})","example":"frozenset([1, 2, 2, 3])\n# frozenset({1, 2, 3})"},
  {"name":"getattr()","tag":"object","sig":"getattr(object, name, default)","desc":"Fetches a named attribute from an object by string name, with an optional fallback value.","input":"obj, 'name', 'n/a'","output":"the attribute or 'n/a'","example":"class Person:\n    name = 'Ada'\n\nobj = Person()\ngetattr(obj, 'name', 'n/a')\n# 'Ada'"},
  {"name":"globals()","tag":"scope","sig":"globals()","desc":"Returns a dictionary representing the current module's global namespace.","input":"(no arguments)","output":"a dict of global names/values","example":"globals()['__name__']\n# '__main__'"},
  {"name":"hasattr()","tag":"object","sig":"hasattr(object, name)","desc":"Checks whether an object has a given attribute, returning True or False.","input":"obj, 'name'","output":"True / False","example":"class Person:\n    name = 'Ada'\n\nobj = Person()\nhasattr(obj, 'name')\n# True"},
  {"name":"hash()","tag":"advanced","sig":"hash(object)","desc":"Returns an integer hash value for an object, used internally for fast dict/set lookups.","input":"'hello'","output":"an integer","example":"hash('hello')\n# e.g. 5299...(varies)"},
  {"name":"help()","tag":"scope","sig":"help(request)","desc":"Opens Python's interactive help system for a module, function, class, or object.","input":"len","output":"prints documentation","example":"help(len)\n# Help on built-in function len..."},
  {"name":"hex()","tag":"type","sig":"hex(x)","desc":"Converts an integer to a lowercase hexadecimal string, prefixed with 0x.","input":"255","output":"'0xff'","example":"hex(255)\n# '0xff'"},
  {"name":"id()","tag":"advanced","sig":"id(object)","desc":"Returns an integer identity that is unique among objects with overlapping lifetimes.","input":"x","output":"a unique integer","example":"x = object()\nid(x)\n# An integer that varies between runs"},
  {"name":"input()","tag":"io","sig":"input(prompt)","desc":"Displays an optional prompt, then reads and returns a line of text typed by the user.","input":"'Name: '","output":"whatever the user typed","example":"name = input('Name: ')\n# Name: Ada\n# name -> 'Ada'"},
  {"name":"int()","tag":"type","sig":"int(x, base=10)","desc":"Converts a number or string into an integer, optionally parsing a given numeric base.","input":"'FF', 16","output":"255","example":"int('FF', 16)\n# 255"},
  {"name":"isinstance()","tag":"object","sig":"isinstance(object, classinfo)","desc":"Checks if an object is an instance of a class (or any class in a tuple of classes).","input":"5, int","output":"True","example":"isinstance(5, int)\n# True"},
  {"name":"issubclass()","tag":"object","sig":"issubclass(cls, classinfo)","desc":"Checks whether one class is a subclass of another (a class counts as its own subclass).","input":"bool, int","output":"True","example":"issubclass(bool, int)\n# True"},
  {"name":"iter()","tag":"iterable","sig":"iter(iterable)","desc":"Produces an iterator from an iterable object, or repeatedly calls a function until a sentinel value.","input":"[1, 2, 3]","output":"an iterator","example":"it = iter([1, 2, 3])\nnext(it)\n# 1"},
  {"name":"len()","tag":"iterable","sig":"len(object)","desc":"Returns how many items are in a sequence or collection.","input":"'hello'","output":"5","example":"len('hello')\n# 5"},
  {"name":"list()","tag":"type","sig":"list(iterable)","desc":"Builds a new, mutable list from any iterable, or an empty list with no arguments.","input":"(1, 2, 3)","output":"[1, 2, 3]","example":"list((1, 2, 3))\n# [1, 2, 3]"},
  {"name":"locals()","tag":"scope","sig":"locals()","desc":"Returns a mapping of the current local variable names to their values.","input":"(no arguments)","output":"a dict of local names/values","example":"def f():\n    x = 1\n    return locals()\n\nf()\n# {'x': 1}"},
  {"name":"map()","tag":"functional","sig":"map(function, iterable)","desc":"Applies a function to every item of an iterable and returns an iterator of the results.","input":"str, [1, 2, 3]","output":"['1', '2', '3']","example":"list(map(str, [1, 2, 3]))\n# ['1', '2', '3']"},
  {"name":"max()","tag":"iterable","sig":"max(iterable, key=None)","desc":"Finds the largest item in an iterable, or the largest of several arguments.","input":"[3, 7, 2]","output":"7","example":"max([3, 7, 2])\n# 7"},
  {"name":"memoryview()","tag":"type","sig":"memoryview(object)","desc":"Creates a view onto a buffer's memory without copying it, for efficient slicing of binary data.","input":"b'abc'","output":"<memory at 0x...>","example":"mv = memoryview(b'abc')\nmv[0]\n# 97"},
  {"name":"min()","tag":"iterable","sig":"min(iterable, key=None)","desc":"Finds the smallest item in an iterable, or the smallest of several arguments.","input":"[3, 7, 2]","output":"2","example":"min([3, 7, 2])\n# 2"},
  {"name":"next()","tag":"iterable","sig":"next(iterator, default)","desc":"Pulls the next item out of an iterator, or returns a default if it's exhausted.","input":"it (from iter([1,2]))","output":"1, then 2","example":"it = iter([1, 2])\nnext(it)\n# 1"},
  {"name":"object()","tag":"object","sig":"object()","desc":"Creates a bare, featureless object — the base class every other Python class inherits from.","input":"(no arguments)","output":"a new plain object","example":"o = object()\ntype(o)\n# <class 'object'>"},
  {"name":"oct()","tag":"type","sig":"oct(x)","desc":"Converts an integer to an octal string, prefixed with 0o.","input":"8","output":"'0o10'","example":"oct(8)\n# '0o10'"},
  {"name":"open()","tag":"io","sig":"open(file, mode='r')","desc":"Opens a file and returns a file object you can read from or write to.","input":"'notes.txt', 'r'","output":"a file object","example":"# Assumes notes.txt exists in the current directory\nwith open('notes.txt') as f:\n    text = f.read()"},
  {"name":"ord()","tag":"string","sig":"ord(c)","desc":"Returns the Unicode code point of a single character — the inverse of chr().","input":"'a'","output":"97","example":"ord('a')\n# 97"},
  {"name":"pow()","tag":"math","sig":"pow(base, exp, mod=None)","desc":"Raises a number to a power, and can also compute a modular power efficiently.","input":"2, 10","output":"1024","example":"pow(2, 10)\n# 1024\npow(4, 3, 5)\n# 4"},
  {"name":"print()","tag":"io","sig":"print(*objects, sep=' ', end='\\n')","desc":"Writes text to the console (or another stream), joining multiple values with a separator.","input":"'Hello', 'World'","output":"Hello World","example":"print('Hello', 'World')\n# Hello World"},
  {"name":"property()","tag":"object","sig":"property(fget, fset, fdel)","desc":"Creates a managed attribute with getter/setter/deleter functions, often used as a decorator.","input":"a getter function","output":"a property descriptor","example":"class C:\n    @property\n    def x(self):\n        return self._x"},
  {"name":"range()","tag":"iterable","sig":"range(start, stop, step=1)","desc":"Produces an immutable, memory-efficient sequence of numbers, commonly used to drive loops.","input":"0, 5","output":"range(0, 5)","example":"list(range(0, 5))\n# [0, 1, 2, 3, 4]"},
  {"name":"repr()","tag":"string","sig":"repr(object)","desc":"Returns an unambiguous string representation of an object, often usable to recreate it.","input":"'hi'","output":"\"'hi'\"","example":"repr('hi')\n# \"'hi'\""},
  {"name":"reversed()","tag":"iterable","sig":"reversed(sequence)","desc":"Returns an iterator that walks a sequence back to front.","input":"[1, 2, 3]","output":"[3, 2, 1]","example":"list(reversed([1, 2, 3]))\n# [3, 2, 1]"},
  {"name":"round()","tag":"math","sig":"round(number, ndigits=None)","desc":"Rounds a number to the nearest integer or specified decimal precision. Exact halfway cases use ties-to-even for built-in numeric types.","input":"3.14159, 2","output":"3.14","example":"round(3.14159, 2)\n# 3.14"},
  {"name":"set()","tag":"type","sig":"set(iterable)","desc":"Creates a new mutable set of unique, unordered elements from an iterable.","input":"[1, 2, 2, 3]","output":"{1, 2, 3}","example":"set([1, 2, 2, 3])\n# {1, 2, 3}"},
  {"name":"setattr()","tag":"object","sig":"setattr(object, name, value)","desc":"Assigns a value to a named attribute on an object, equivalent to object.name = value.","input":"obj, 'x', 5","output":"attribute set","example":"class Item:\n    pass\n\nobj = Item()\nsetattr(obj, 'x', 5)\nobj.x\n# 5"},
  {"name":"slice()","tag":"iterable","sig":"slice(start, stop, step)","desc":"Creates a slice object representing a range of indices, the same thing produced by a[1:5].","input":"1, 5","output":"slice(1, 5, None)","example":"s = slice(1, 5)\n[0,1,2,3,4,5,6][s]\n# [1, 2, 3, 4]"},
  {"name":"sorted()","tag":"iterable","sig":"sorted(iterable, key=None, reverse=False)","desc":"Returns a new sorted list built from the items of any iterable.","input":"[3, 1, 2]","output":"[1, 2, 3]","example":"sorted([3, 1, 2])\n# [1, 2, 3]"},
  {"name":"staticmethod()","tag":"object","sig":"@staticmethod","desc":"Decorator that turns a method into one that doesn't receive an implicit self or cls argument.","input":"a method definition","output":"a static method","example":"class C:\n    @staticmethod\n    def add(a, b):\n        return a + b"},
  {"name":"str()","tag":"type","sig":"str(object)","desc":"Returns a human-readable string version of an object.","input":"42","output":"'42'","example":"str(42)\n# '42'"},
  {"name":"sum()","tag":"math","sig":"sum(iterable, start=0)","desc":"Adds up all the items of an iterable, starting from an optional initial value.","input":"[1, 2, 3]","output":"6","example":"sum([1, 2, 3])\n# 6"},
  {"name":"super()","tag":"object","sig":"super()","desc":"Returns a proxy that lets you call methods from a parent (or sibling) class, handy in inheritance.","input":"(inside a method)","output":"a proxy to the parent class","example":"class Dog(Animal):\n    def speak(self):\n        return super().speak() + '!'"},
  {"name":"tuple()","tag":"type","sig":"tuple(iterable)","desc":"Builds a new, immutable tuple from any iterable.","input":"[1, 2, 3]","output":"(1, 2, 3)","example":"tuple([1, 2, 3])\n# (1, 2, 3)"},
  {"name":"type()","tag":"object","sig":"type(object)","desc":"With one argument, returns an object's type; with three, dynamically creates a brand-new class.","input":"42","output":"<class 'int'>","example":"type(42)\n# <class 'int'>"},
  {"name":"vars()","tag":"scope","sig":"vars(object)","desc":"Returns the __dict__ of a module, class, or instance; with no argument, behaves like locals().","input":"an object","output":"its attribute dict","example":"class Item:\n    pass\n\nobj = Item()\nobj.x = 1\nobj.y = 2\nvars(obj)\n# {'x': 1, 'y': 2}"},
  {"name":"zip()","tag":"iterable","sig":"zip(*iterables, strict=False)","desc":"Pairs items from iterables, stopping at the shortest by default. With strict=True, unequal lengths raise ValueError.","input":"[1,2,3], ['a','b','c']","output":"[(1,'a'), (2,'b'), (3,'c')]","example":"list(zip([1,2,3], ['a','b','c']))\n# [(1, 'a'), (2, 'b'), (3, 'c')]"},
  {"name":"__import__()","tag":"advanced","sig":"__import__(name)","desc":"The low-level function the import statement calls behind the scenes; rarely used directly.","input":"'math'","output":"the math module","example":"math = __import__('math')\nmath.pi\n# 3.14159..."}
];

// 2. DOM references and application state
const grid = document.getElementById("grid");
const filtersEl = document.getElementById("filters");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const countPill = document.getElementById("countPill");

let activeTag = "all";
const openCards = new Set();

// Escape plain text before placing it in an HTML template.
// This preserves Python output such as <class 'int'> and protects
// the page from accidental HTML markup in learning content.
function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeQuery(value) {
  return value.trim().toLowerCase();
}

function getFilteredFunctions() {
  const query = normalizeQuery(searchInput.value);

  return procs.filter(proc => {
    const matchesTag = activeTag === "all" || proc.tag === activeTag;
    const searchText = [
      proc.name,
      proc.sig,
      proc.desc,
      CATS[proc.tag]
    ].join(" ").toLowerCase();

    return matchesTag && (!query || searchText.includes(query));
  });
}

// Build filter buttons from the category data.
function buildFilters() {
  const tags = ["all", ...Object.keys(CATS)];

  filtersEl.innerHTML = tags.map(tag => {
    const selected = tag === activeTag;
    const label = tag === "all" ? "All" : CATS[tag];

    return `<button type="button" class="chip${selected ? " active" : ""}"
                    data-tag="${escapeHTML(tag)}" aria-pressed="${selected}">
              ${escapeHTML(label)}
            </button>`;
  }).join("");

  filtersEl.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      activeTag = chip.dataset.tag;

      filtersEl.querySelectorAll(".chip").forEach(button => {
        const selected = button.dataset.tag === activeTag;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });

      render();
    });
  });
}

// ========================================
// GENERATE FUNCTION CARDS
// ========================================

function renderCard(proc, index) {

  const isOpen = openCards.has(proc.name);

  const key = escapeHTML(proc.name);

  const detailsId = `function-details-${index}`;

  return `
    <div
      class="card${isOpen ? " open" : ""}"
      data-name="${key}">

      <div
        class="card-head"
        tabindex="0"
        role="button"
        aria-expanded="${isOpen}"
        aria-controls="${detailsId}"
        aria-label="${key} details">

        <div class="card-title">

          <h3>${key}</h3>

          <span class="tag">
            ${escapeHTML(CATS[proc.tag])}
          </span>

        </div>

        <svg
          class="chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true">

          <polyline points="6 9 12 15 18 9"></polyline>

        </svg>

      </div>

      <p class="desc">
        ${escapeHTML(proc.desc)}
      </p>

      <div
        class="extra"
        id="${detailsId}"
        aria-hidden="${!isOpen}"
        ${isOpen ? "" : "inert"}>

        <div class="extra-label">
          Signature
        </div>

        <span class="sig">
          ${escapeHTML(proc.sig)}
        </span>

        <div class="extra-label">
          Input
        </div>

        <div>
          ${escapeHTML(proc.input)}
        </div>

        <div class="extra-label">
          Output
        </div>

        <div>
          ${escapeHTML(proc.output)}
        </div>

        <div class="extra-label">
          Example
        </div>

        <pre><code>${escapeHTML(proc.example)}</code></pre>

        <button
          type="button"
          class="ask-function">

          Ask AI about ${key}

        </button>

      </div>

    </div>
  `;

}


// ========================================
// EXPAND OR COLLAPSE FUNCTION CARDS
// ========================================

function toggleCard(card) {

  const isOpen = card.classList.toggle("open");

  if (isOpen) {

    openCards.add(card.dataset.name);

  } else {

    openCards.delete(card.dataset.name);

  }

  card.querySelector(".card-head")
    .setAttribute("aria-expanded", String(isOpen));

  const extra = card.querySelector(".extra");

  extra.setAttribute(
    "aria-hidden",
    String(!isOpen)
  );

  extra.inert = !isOpen;

}


// ========================================
// RENDER SEARCH AND FILTER RESULTS
// ========================================

function render() {

  const filtered = getFilteredFunctions();

  const count = filtered.length;

  countPill.textContent =
    `${count} function${count === 1 ? "" : "s"}`;

  emptyState.style.display =
    count ? "none" : "block";

  grid.innerHTML = filtered
    .map((proc, index) => renderCard(proc, index))
    .join("");

  grid.querySelectorAll(".card").forEach(card => {

    const head = card.querySelector(".card-head");

    // Expand cards when their summary is clicked.

    card.addEventListener("click", event => {

      if (event.target.closest(".extra")) {
        return;
      }

      if (window.getSelection()?.toString()) {
        return;
      }

      toggleCard(card);

    });


    // Keyboard accessibility

    head.addEventListener("keydown", event => {

      if (
        event.key === "Enter" ||
        event.key === " "
      ) {

        event.preventDefault();

        toggleCard(card);

      }

    });

  });


  // Notify other frontend modules that the
  // function grid has been refreshed.

  document.dispatchEvent(
    new CustomEvent("python-functions:rendered")
  );

}


// ========================================
// INITIALIZE FUNCTION REFERENCE
// ========================================

function init() {

  const subtitle =
    document.querySelector(".brand p");

  if (subtitle) {

    subtitle.textContent =
      `A complete, clickable reference — ${procs.length} functions`;

  }

  searchInput.setAttribute(
    "aria-label",
    "Search Python built-in functions"
  );

  countPill.setAttribute(
    "aria-live",
    "polite"
  );

  filtersEl.setAttribute(
    "role",
    "group"
  );

  filtersEl.setAttribute(
    "aria-label",
    "Filter by function category"
  );

  searchInput.addEventListener(
    "input",
    render
  );

  buildFilters();

  render();

}


if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    init
  );

} else {

  init();

}