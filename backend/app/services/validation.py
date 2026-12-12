"""Checks answers before they are saved. The browser checks too, but it can be bypassed."""

import math
import re

from app.models import Question

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def check_answer(question: Question, value: str) -> str | None:
    """Return an error message, or None when the answer is fine."""
    if value == "":
        return "Please fill this in" if question.required else None

    limit = 5000 if question.type == "long_text" else 500
    if len(value) > limit:
        return f"Keep it under {limit} characters"

    if question.type == "email" and not EMAIL_PATTERN.match(value):
        return "That email doesn't look right"

    if question.type == "number":
        try:
            if not math.isfinite(float(value)):
                return "Numbers only please"
        except ValueError:
            return "Numbers only please"

    if question.type in ("multiple_choice", "dropdown"):
        if value not in [option.label for option in question.options]:
            return "Pick one of the choices"

    if question.type == "yes_no" and value not in ("Yes", "No"):
        return "Answer Yes or No"

    if question.type == "rating":
        highest = int(question.settings.get("max", 5))
        if value not in [str(n) for n in range(1, highest + 1)]:
            return "Pick a rating"

    return None
