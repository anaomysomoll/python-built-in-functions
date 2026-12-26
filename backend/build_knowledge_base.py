import json
import re
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent.parent

SOURCE_FILE = BASE_DIR / "frontend" / "script.js"
OUTPUT_FILE = BASE_DIR / "backend" / "knowledge_base.json"


# Extract the existing function data
source = SOURCE_FILE.read_text(encoding="utf-8")

match = re.search(
    r"\bconst\s+procs\s*=\s*",
    source
)

if not match:
    raise ValueError("Function data was not found in script.js")

functions, _ = json.JSONDecoder().raw_decode(
    source[match.end():].lstrip()
)

knowledge_base = []

for function in functions:

    name = function["name"].removesuffix("()")

    record = {
        "name": function["name"],
        "category": function["tag"],
        "signature": function["sig"],
        "description": function["desc"],
        "input": function["input"],
        "output": function["output"],
        "example": function["example"],
        "source": (
            "https://docs.python.org/3/library/functions.html"
            f"#{name}"
        )
    }

    knowledge_base.append(record)


# Save the structured knowledge base
OUTPUT_FILE.write_text(
    json.dumps(
        knowledge_base,
        indent=2,
        ensure_ascii=False
    ),
    encoding="utf-8"
)

print(
    f"Knowledge base created: "
    f"{len(knowledge_base)} functions."
)

print(f"Saved to: {OUTPUT_FILE}")