from backend.retriever import retrieve


# Evaluation dataset
TEST_CASES = [

    # Exact function questions
    ("What does len() do?", {"len()"}),

    ("Explain sorted()", {"sorted()"}),

    ("How does abs() work?", {"abs()"}),

    ("Explain enumerate()", {"enumerate()"}),

    ("What is isinstance()?", {"isinstance()"}),

    # Function comparison questions
    (
        "Difference between list() and tuple()?",
        {"list()", "tuple()"}
    ),

    (
        "Compare int() and float()",
        {"int()", "float()"}
    ),

    (
        "Difference between all() and any()?",
        {"all()", "any()"}
    ),

    (
        "Explain map() and filter()",
        {"map()", "filter()"}
    ),

    # Natural language questions without function names
    (
        "How many items are in a collection?",
        {"len()"}
    ),

    (
        "How do I find the largest item?",
        {"max()"}
    ),

    (
        "How do I convert a string into an integer?",
        {"int()"}
    ),

    (
        "How do I add up all the numbers in an iterable?",
        {"sum()"}
    ),

    (
        "How do I produce a sequence of numbers?",
        {"range()"}
    ),

    # Unrelated questions
    ("What is the capital of France?", set()),

    ("What is the weather tomorrow?", set())
]


def evaluate_retriever():

    total_questions = len(TEST_CASES)

    total_retrieved = 0
    total_relevant_retrieved = 0

    answerable_questions = 0
    successful_hits = 0
    complete_matches = 0

    recall_scores = []

    unrelated_questions = 0
    correctly_rejected = 0

    print("=" * 55)
    print("PYTHON RAG RETRIEVAL EVALUATION")
    print("=" * 55)

    for index, (question, expected) in enumerate(
        TEST_CASES,
        start=1
    ):

        results = retrieve(question, top_k=3)

        retrieved = {
            record["name"]
            for record in results
        }

        correct = expected & retrieved

        total_retrieved += len(retrieved)
        total_relevant_retrieved += len(correct)

        if expected:

            answerable_questions += 1

            recall = len(correct) / len(expected)
            recall_scores.append(recall)

            if correct:
                successful_hits += 1

            if expected.issubset(retrieved):
                complete_matches += 1
                status = "PASS"
            else:
                status = "MISS"

        else:

            unrelated_questions += 1

            if not retrieved:
                correctly_rejected += 1
                status = "PASS"
            else:
                status = "FALSE POSITIVE"

        print(f"\nTest {index}: {status}")
        print("Question:", question)
        print("Expected:", sorted(expected))
        print(
            "Retrieved:",
            [record["name"] for record in results]
        )

    precision = (
        total_relevant_retrieved / total_retrieved
        if total_retrieved else 0
    )

    average_recall = (
        sum(recall_scores) / len(recall_scores)
        if recall_scores else 0
    )

    hit_rate = successful_hits / answerable_questions

    coverage = complete_matches / answerable_questions

    rejection_rate = (
        correctly_rejected / unrelated_questions
        if unrelated_questions else 0
    )

    print("\n" + "=" * 55)
    print("EVALUATION RESULTS")
    print("=" * 55)

    print(f"Total questions: {total_questions}")
    print(f"Retrieval precision: {precision:.2%}")
    print(f"Average Recall@3: {average_recall:.2%}")
    print(f"Hit Rate@3: {hit_rate:.2%}")
    print(f"Complete coverage: {coverage:.2%}")
    print(f"Unrelated query rejection: {rejection_rate:.2%}")
    passed = complete_matches + correctly_rejected
    failed = total_questions - passed

    print(f"Tests passed: {passed}/{total_questions}")
    print(f"Tests failed: {failed}")

    if failed > 0:
        return 1

    return 0

if __name__ == "__main__":
    raise SystemExit(evaluate_retriever())