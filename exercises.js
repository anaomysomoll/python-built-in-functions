"use strict";

/*
 * One practice exercise for each reference card.
 * Each entry contains code, the correct answer, two distractors,
 * an explanation, and (if needed) a custom question.
 * This module checks answers locally; it does not execute Python.
 */
(() => {
  const questions = {
    "abs()": ["print(abs(-12))", "12", "-12", "0", "Absolute value is the distance from zero."],
    "aiter()": ["it = aiter(async_source)", "An asynchronous iterator", "A sorted list", "A coroutine that must be awaited", "aiter() returns an asynchronous iterator from an async iterable.", "Assuming async_source is an async iterable, what is stored in it?"],
    "all()": ["print(all([True, 1, 0]))", "False", "True", "0", "Zero is falsy, so not every item is truthy."],
    "anext()": ["value = await anext(it, 'done')", "'done'", "StopAsyncIteration", "None", "With a default supplied, anext returns that default when the async iterator is exhausted.", "Inside an async function, if it is an exhausted async iterator, what is value?"],
    "any()": ["print(any([0, '', 9]))", "True", "False", "9", "Nine is truthy, so at least one item is truthy."],
    "ascii()": ["print(ascii('café'))", "'caf\\xe9'", "'café'", "'caf'", "ascii() escapes non-ASCII characters; é becomes a hexadecimal escape."],
    "bin()": ["print(bin(6))", "0b110", "110", "0x6", "Six equals 4 + 2 in binary, and bin adds the 0b prefix."],
    "bool()": ["print(bool('False'))", "True", "False", "TypeError", "Any nonempty string is truthy, even the string 'False'."],
    "breakpoint()": ["breakpoint()", "Enters the debugger", "Terminates the program", "Creates a new variable", "With the default breakpoint hook, Python enters its debugger.", "What happens with the default breakpoint hook?"],
    "bytearray()": ["print(list(bytearray(3)))", "[0, 0, 0]", "[3]", "[]", "An integer argument creates that many zero-filled bytes."],
    "bytes()": ["print(len(bytes('hi', 'utf-8')))", "2", "1", "TypeError", "Both ASCII characters encode to one byte each in UTF-8."],
    "callable()": ["print(callable(42))", "False", "True", "42", "An ordinary integer cannot be called as a function."],
    "chr()": ["print(chr(65))", "A", "a", "65", "Unicode code point 65 corresponds to uppercase A."],
    "classmethod()": ["class C:\n    @classmethod\n    def name(cls):\n        return cls.__name__\n\nprint(C.name())", "C", "name", "TypeError", "Python passes the class as the first argument to a class method."],
    "compile()": ["code = compile('3 * 4', '<string>', 'eval')", "A code object", "12", "A string", "compile() builds executable code; it does not itself evaluate the expression.", "What is stored in code?"],
    "complex()": ["print(complex(3, 2))", "(3+2j)", "(2+3j)", "5", "The first argument is the real part and the second is the imaginary part."],
    "delattr()": ["class C:\n    pass\n\nobj = C()\nobj.x = 5\ndelattr(obj, 'x')\nprint(hasattr(obj, 'x'))", "False", "True", "5", "delattr removes the attribute from the instance."],
    "dict()": ["print(dict(a=1, b=2)['b'])", "2", "1", "b", "The dictionary maps the key 'b' to the value 2."],
    "dir()": ["print('append' in dir([]))", "True", "False", "AttributeError", "dir lists attribute names, and lists have an append method."],
    "divmod()": ["print(divmod(17, 5))", "(3, 2)", "(2, 3)", "(3, 5)", "17 // 5 is 3, and 17 % 5 is 2."],
    "enumerate()": ["print(list(enumerate(['a', 'b'], start=1)))", "[(1, 'a'), (2, 'b')]", "[(0, 'a'), (1, 'b')]", "['a', 'b']", "The start argument makes enumeration begin at 1."],
    "eval()": ["print(eval('2 ** 3'))", "8", "6", "2 ** 3", "eval evaluates the trusted expression and returns 2 raised to the power of 3. Never evaluate untrusted input."],
    "exec()": ["exec('print(4 + 5)')", "9", "None", "4 + 5", "exec executes the trusted statement, and print writes 9. Never execute untrusted input."],
    "filter()": ["print(list(filter(None, [0, 2, '', 5])))", "[2, 5]", "[0, '']", "[0, 2, '', 5]", "When the function is None, filter retains truthy items."],
    "float()": ["print(float('7'))", "7.0", "7", "ValueError", "float converts the numeric string into a floating-point number."],
    "format()": ["print(format(12.345, '.2f'))", "12.35", "12.34", "12.345", "The .2f spec displays two decimal places. This particular float rounds to 12.35."],
    "frozenset()": ["print(len(frozenset([1, 1, 2])))", "2", "3", "1", "A frozenset has unique elements, just like a set."],
    "getattr()": ["class C:\n    pass\n\nprint(getattr(C(), 'name', 'unknown'))", "unknown", "None", "AttributeError", "The optional default is returned when the attribute is absent."],
    "globals()": ["marker = 8\nprint(globals()['marker'])", "8", "marker", "KeyError", "A variable assigned at module level is present in the global namespace."],
    "hasattr()": ["print(hasattr('hello', 'upper'))", "True", "False", "upper", "Strings have an upper method, so the attribute exists."],
    "hash()": ["print(hash('cat') == hash('cat'))", "True", "False", "A random number", "Identical strings have equal hash values within the same Python process."],
    "help()": ["help(len)", "Displays documentation for len", "Returns the length of len", "Deletes len", "help displays information about the supplied object.", "What does this call do in a normal Python session?"],
    "hex()": ["print(hex(31))", "0x1f", "0x31", "1f", "31 equals 1×16 + 15, so its hexadecimal form is 1f with the 0x prefix."],
    "id()": ["x = []\ny = x\nprint(id(x) == id(y))", "True", "False", "TypeError", "Both variables refer to the exact same list object."],
    "input()": ["text = input('Enter a number: ')\nprint(type(text).__name__)", "str", "int", "float", "input always returns a string, even when the user enters digits.", "If the user types 42 and presses Enter, what type name is printed?"],
    "int()": ["print(int('101', 2))", "5", "101", "4", "The base-2 number 101 equals 4 + 1."],
    "isinstance()": ["print(isinstance(3.0, int))", "False", "True", "float", "3.0 is a float, not an int, even though its mathematical value is whole."],
    "issubclass()": ["print(issubclass(bool, int))", "True", "False", "TypeError", "bool is a subclass of int in Python."],
    "iter()": ["it = iter([4, 8, 12])\nprint(next(it))", "4", "8", "[4, 8, 12]", "A fresh iterator starts at the first element."],
    "len()": ["print(len('Python'))", "6", "5", "7", "Python contains six characters."],
    "list()": ["print(list('abc'))", "['a', 'b', 'c']", "['abc']", "('a', 'b', 'c')", "The list constructor iterates over the characters of a string."],
    "locals()": ["def f():\n    x = 7\n    return locals()['x']\n\nprint(f())", "7", "x", "KeyError", "locals returns a mapping containing the function's local variable x."],
    "map()": ["print(list(map(abs, [-2, 3, -4])))", "[2, 3, 4]", "[-2, 3, -4]", "[2, 4]", "map applies abs to each item, and list collects the results."],
    "max()": ["print(max(4, 9, 2))", "9", "4", "2", "max selects the largest argument."],
    "memoryview()": ["v = memoryview(b'ABC')\nprint(v[1])", "66", "B", "65", "Indexing this byte-oriented memoryview returns the integer byte value for B."],
    "min()": ["print(min([5, -2, 8]))", "-2", "5", "8", "min selects the smallest item, which is -2."],
    "next()": ["it = iter([])\nprint(next(it, 99))", "99", "None", "StopIteration", "The provided default is returned instead of raising StopIteration."],
    "object()": ["print(type(object()).__name__)", "object", "type", "NoneType", "object() creates an instance of the base object class."],
    "oct()": ["print(oct(10))", "0o12", "0o10", "0b1010", "Decimal ten is 12 in base eight, with the 0o prefix."],
    "open()": ["with open('notes.txt', 'r') as f:\n    text = f.read()", "Read an existing file", "Overwrite the file", "Append text to the file", "Mode r opens an existing file for reading and does not overwrite it.", "Assuming notes.txt exists, what does mode 'r' allow?"],
    "ord()": ["print(ord('A'))", "65", "97", "A", "The Unicode code point for uppercase A is 65."],
    "pow()": ["print(pow(3, 2))", "9", "6", "8", "Three squared is nine."],
    "print()": ["print('a', 'b', sep='-')", "a-b", "ab", "a b", "The sep argument places a hyphen between the two values."],
    "property()": ["class C:\n    @property\n    def x(self):\n        return 7\n\nprint(C().x)", "7", "A bound method", "TypeError", "A property calls its getter when accessed as an attribute."],
    "range()": ["print(list(range(2, 8, 2)))", "[2, 4, 6]", "[2, 4, 6, 8]", "[0, 2, 4, 6]", "range begins at 2, steps by 2, and excludes the stop value 8."],
    "repr()": ["print(repr('hi'))", "'hi'", "hi", "str", "repr includes the surrounding quotes in the representation of a string."],
    "reversed()": ["print(list(reversed([4, 5, 6])))", "[6, 5, 4]", "[4, 5, 6]", "[5, 4, 6]", "reversed iterates through the sequence from the last item to the first."],
    "round()": ["print(round(2.5))", "2", "3", "2.5", "Python's built-in rounding uses ties-to-even for exact halfway cases."],
    "set()": ["print(len(set([2, 2, 3, 3])))", "2", "4", "3", "A set keeps only the unique elements 2 and 3."],
    "setattr()": ["class C:\n    pass\n\nobj = C()\nsetattr(obj, 'score', 10)\nprint(obj.score)", "10", "score", "AttributeError", "setattr assigns the attribute named score to 10."],
    "slice()": ["s = slice(1, 4)\nprint([0, 1, 2, 3, 4][s])", "[1, 2, 3]", "[1, 2, 3, 4]", "[0, 1, 2, 3]", "Slicing includes the starting index and excludes the stopping index."],
    "sorted()": ["print(sorted([2, 9, 1], reverse=True))", "[9, 2, 1]", "[1, 2, 9]", "[2, 9, 1]", "reverse=True sorts from largest to smallest."],
    "staticmethod()": ["class C:\n    @staticmethod\n    def add(a, b):\n        return a + b\n\nprint(C.add(2, 5))", "7", "TypeError", "25", "A static method does not receive an implicit self or cls argument."],
    "str()": ["print(type(str(42)).__name__)", "str", "int", "float", "str converts 42 into the string '42'."],
    "sum()": ["print(sum([1, 2, 3], 10))", "16", "6", "10", "The start value 10 is added to the sum of the items, 6."],
    "super()": ["class A:\n    def name(self):\n        return 'A'\n\nclass B(A):\n    def name(self):\n        return super().name() + 'B'\n\nprint(B().name())", "AB", "B", "BA", "super lets B call the inherited method, which returns A, then B is appended."],
    "tuple()": ["print(tuple([1, 2]))", "(1, 2)", "[1, 2]", "{1, 2}", "tuple builds an immutable tuple from the list."],
    "type()": ["print(type([]).__name__)", "list", "tuple", "dict", "Square brackets create a list."],
    "vars()": ["class C:\n    pass\n\nobj = C()\nobj.x = 3\nprint(vars(obj)['x'])", "3", "x", "KeyError", "vars returns the instance's attribute dictionary."],
    "zip()": ["print(list(zip([1, 2], ['a'])))", "[(1, 'a')]", "[(1, 'a'), (2, None)]", "[(1, 'a'), (2, 'a')]", "By default, zip stops as soon as the shortest iterable is exhausted."],
    "__import__()": ["math = __import__('math')\nprint(math.sqrt(16))", "4.0", "4", "16", "__import__ loads the math module, and sqrt returns a floating-point result."]
  };
  // Keep the user's attempts while the grid is filtered or searched.
  const attempts = new Map();

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

 
function buildPractice(name, question) {
  const [code, correct, wrong1, wrong2, explanation, prompt] = question;

  const section = make("section", "practice");

  section.setAttribute("aria-label", "Practice " + name);

  section.append(
    make("h4", "practice-title", "Practice exercise")
  );

  section.append(
    make("p", "practice-prompt", prompt || "What is the output?")
  );

  const pre = make("pre", "practice-code");
  pre.append(make("code", "", code));
  section.append(pre);

  const choices = make("div", "practice-choices");

  const answers = [correct, wrong1, wrong2];

  const offset =
    [...name].reduce(
      (sum, c) => sum + c.charCodeAt(0), 0
    ) % answers.length;

  const ordered = answers
    .slice(offset)
    .concat(answers.slice(0, offset));

  const buttons = ordered.map(answer => {
    const button = make("button", "practice-option", answer);

    button.type = "button";
    choices.append(button);

    return { button, answer };
  });

  section.append(choices);

  const feedback = make("p", "practice-feedback");

  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");

  section.append(feedback);

  const retry = make("button", "practice-retry", "Try again");
  retry.type = "button";
  section.append(retry);

  function update() {
    const chosen = attempts.get(name);
    const solved = chosen === correct;

    for (const { button, answer } of buttons) {

      button.classList.toggle(
        "is-correct",
        solved && answer === chosen
      );

      button.classList.toggle(
        "is-wrong",
        chosen !== undefined &&
        !solved &&
        answer === chosen
      );

      button.setAttribute(
        "aria-pressed",
        String(answer === chosen)
      );
    }

    if (chosen === undefined) {
      feedback.textContent = "";
      feedback.className = "practice-feedback";

    } else if (solved) {
      feedback.textContent = "Correct! " + explanation;
      feedback.className = "practice-feedback success";

    } else {
      feedback.textContent = "Not quite. Try another answer.";
      feedback.className = "practice-feedback incorrect";
    }

    retry.hidden = chosen === undefined;
  }

  for (const { button, answer } of buttons) {
    button.addEventListener("click", () => {
      attempts.set(name, answer);
      update();
    });
  }

  retry.addEventListener("click", () => {
    attempts.delete(name);
    update();
    buttons[0].button.focus();
  });

  update();

  return section;
}

  function init() {
    const grid = document.getElementById("grid");
    if (!grid) return;

    function syncExpandedState(card) {
      const extra = card.querySelector(".extra");
      if (extra) extra.inert = !card.classList.contains("open");
    }

    function attachExercises() {
      for (const card of grid.querySelectorAll(".card")) {
        const name = card.dataset.name || card.querySelector("h3")?.textContent.trim();
        const extra = card.querySelector(".extra");
        if (!extra || !Object.hasOwn(questions, name)) continue;
        if (!extra.querySelector(".practice")) {
          extra.classList.add("has-practice");
          extra.append(buildPractice(name, questions[name]));
        }
        syncExpandedState(card);
      }
    }// The reference script rebuilds the card grid after each search or
    // filter. Observe those changes and attach the corresponding exercises.
    const observer = new MutationObserver(records => {
      if (records.some(record => record.type === "childList" && record.target === grid)) {
        attachExercises();
      }
      for (const record of records) {
        if (record.type === "attributes" && record.target.classList.contains("card")) {
          syncExpandedState(record.target);
        }
      }
    });

    observer.observe(grid, {childList: true, attributes: true, attributeFilter: ["class"], subtree: true});
    attachExercises();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
