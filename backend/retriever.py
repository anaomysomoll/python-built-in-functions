import json
import math
import re
from pathlib import Path
from collections import Counter


# Load the knowledge base
KNOWLEDGE_FILE = (
    Path(__file__).resolve().parent
    / "knowledge_base.json"
)

with KNOWLEDGE_FILE.open(encoding="utf-8") as file:
    knowledge_base = json.load(file)


# Ignore common words that have little search value
STOP_WORDS = {
    "a", "an", "the", "is", "are", "was",
    "what", "how", "why", "can", "could",
    "i", "me", "you", "your", "do", "does",
    "in", "of", "to", "and", "or", "for",
    "with", "it", "this", "that", "about",
    "python", "function", "functions",
    "explain", "example", "please"
}


# Convert text into searchable words
def tokenize(text):

    words = re.findall(
        r"[a-z_][a-z_0-9]*",
        text.lower()
    )

    return [
        word for word in words
        if word not in STOP_WORDS
    ]


# Convert each function record into searchable text
documents = []

for record in knowledge_base:

    text = " ".join([
        record["name"],
        record["category"],
        record["signature"],
        record["description"],
        record["example"]
    ])

    documents.append(tokenize(text))


# Calculate document frequency
document_frequency = Counter()

for document in documents:
    document_frequency.update(set(document))


# Calculate inverse document frequency
total_documents = len(documents)

idf = {
    word: math.log(
        (total_documents + 1) / (frequency + 1)
    ) + 1
    for word, frequency in document_frequency.items()
}


# Convert words into TF-IDF vectors
def create_vector(tokens):

    counts = Counter(tokens)

    vector = {
        word: (1 + math.log(count)) * idf[word]
        for word, count in counts.items()
        if word in idf
    }

    magnitude = math.sqrt(
        sum(value ** 2 for value in vector.values())
    )

    if magnitude == 0:
        return {}

    return {
        word: value / magnitude
        for word, value in vector.items()
    }


# Store all document vectors
document_vectors = [
    create_vector(document)
    for document in documents
]


# Calculate cosine similarity
def cosine_similarity(vector_a, vector_b):

    return sum(
        value * vector_b.get(word, 0)
        for word, value in vector_a.items()
    )


# Retrieve relevant Python functions
def retrieve(question, top_k=3):

    query_tokens = tokenize(question)
    query_vector = create_vector(query_tokens)

    explicit_functions = set(
        re.findall(
            r"\b([a-z_][a-z_0-9]*)\s*\(",
            question.lower()
        )
    )

      # Prefer exact function matches when available
    exact_matches = [
        record for record in knowledge_base
        if record["name"].removesuffix("()")
        in explicit_functions
    ]

    if exact_matches:
        return exact_matches[:top_k]

    results = []

    for record, vector in zip(
        knowledge_base,
        document_vectors
    ):

        score = cosine_similarity(
            query_vector,
            vector
        )

        function_name = record["name"].removesuffix("()")

        # Prioritize explicitly mentioned functions
        if function_name in explicit_functions:
            score += 2

        elif function_name in query_tokens:
            score += 0.75

        if score >= 0.12:
            results.append({
                "record": record,
                "score": score
            })

    # Sort from most relevant to least relevant
    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return [
        item["record"]
        for item in results[:top_k]
    ]


# Test retrieval without calling Gemini
if __name__ == "__main__":

    questions = [
        "What is the difference between list() and tuple()?",
        "Explain len()",
        "How does sorted() work?"
    ]

    for question in questions:

        print(f"\nQuestion: {question}")

        results = retrieve(question)

        for result in results:
            print("-", result["name"])