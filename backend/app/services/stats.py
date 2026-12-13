"""Numbers and lists shown on the results page."""

from collections import Counter

from app.models import Form, Question, Response

CHOICE_TYPES = (
    "multiple_choice",
    "dropdown",
    "picture_choice",
    "checkbox",
    "ranking",
    "matrix",
    "yes_no",
    "legal",
    "rating",
    "opinion_scale",
    "nps",
)


def submitted(form: Form, responses: list[Response]) -> list[Response]:
    done = [r for r in responses if r.submitted_at is not None]
    return sorted(done, key=lambda r: r.submitted_at, reverse=True)


def result_questions(form: Form, responses: list[Response]) -> list[Question]:
    """Current questions, plus deleted ones that still have answers."""
    answered = {a.question_id for r in responses for a in r.answers}
    return [
        q
        for q in form.questions
        if q.type != "statement" and (q.deleted_at is None or q.id in answered)
    ]


def title_of(question: Question) -> str:
    title = question.title or "Untitled question"
    return f"{title} (deleted)" if question.deleted_at else title


def expected_labels(question: Question) -> list[str]:
    if question.type == "yes_no":
        return ["Yes", "No"]
    if question.type == "legal":
        return ["I accept", "I don't accept"]
    if question.type in ("rating", "opinion_scale"):
        return [str(n) for n in range(1, int(question.settings.get("max", 5)) + 1)]
    if question.type == "nps":
        return [str(n) for n in range(11)]
    if question.type == "matrix":
        columns = [c.strip() for c in question.settings.get("columns", [])]
        return [f"{row.label}: {c}" for row in question.options for c in columns]
    return [option.label for option in question.options]


def summarise(question: Question, responses: list[Response]) -> dict:
    # `responses` is newest first, so `values` is too.
    values = [
        a.value for r in responses for a in r.answers if a.question_id == question.id
    ]
    summary = {
        "id": question.id,
        "title": title_of(question),
        "type": question.type,
        "answered": len(values),
        "counts": [],
        "average": None,
        "recent": [],
    }

    if question.type in CHOICE_TYPES:
        picks = values
        if question.type in ("checkbox", "matrix"):
            # One answer holds several picks, one per line.
            picks = [line for v in values for line in v.split("\n")]
        elif question.type == "ranking":
            # Count which choice people put first.
            picks = [v.split("\n")[0] for v in values]
            summary["title"] += " (ranked first)"
        counts = Counter(picks)
        # Show every choice, even with zero votes, and keep old renamed labels.
        labels = list(dict.fromkeys(expected_labels(question) + list(counts)))
        summary["counts"] = [{"label": x, "count": counts[x]} for x in labels]
    else:
        summary["recent"] = values[:5]

    if question.type in ("rating", "opinion_scale", "nps", "number") and values:
        summary["average"] = round(sum(float(v) for v in values) / len(values), 2)

    return summary
