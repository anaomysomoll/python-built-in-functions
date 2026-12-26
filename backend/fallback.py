def reference_fallback(references, reason):

    sections = [
        "**Reference mode**",
        "",
        reason
    ]

    sources = []

    # No matching records were found
    if not references:

        sections.extend([
            "",
            "I couldn't find a relevant function "
            "in the local Python knowledge base.",
            "",
            "Try asking about a specific function, "
            "such as len(), print(), or range()."
        ])

        return {
            "reply": "\n".join(sections),
            "sources": [],
            "mode": "reference"
        }

    sections.extend([
        "",
        "Here are the relevant Python references:"
    ])

    # Format retrieved records
    for record in references:

        sections.extend([
            "",
            f"### {record['name']}",
            "",
            record["description"],
            "",
            f"**Signature:** `{record['signature']}`",
            "",
            f"**Input:** {record['input']}",
            "",
            f"**Output:** {record['output']}",
            "",
            "**Example:**",
            "```python",
            record["example"],
            "```",
            "---"
        ])

        sources.append({
            "name": record["name"],
            "url": record["source"]
        })

    return {
        "reply": "\n".join(sections),
        "sources": sources,
        "mode": "reference"
    }