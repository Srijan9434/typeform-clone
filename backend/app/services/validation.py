"""Checks answers before they are saved. The browser checks too, but it can be bypassed."""

import math
import re
from datetime import date

from app.models import Question

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_PATTERN = re.compile(r"^\+?[0-9 ()-]{7,20}$")
WEBSITE_PATTERN = re.compile(r"^(https?://)?[^\s/.]+(\.[^\s/.]+)+(/\S*)?$")

# Field name -> must it be filled when the question is required?
FIELDS = {
    "contact_info": {
        "First name": True,
        "Last name": False,
        "Email": True,
        "Phone number": False,
        "Company": False,
    },
    "address": {
        "Address": True,
        "Address line 2": False,
        "City": True,
        "State": False,
        "ZIP code": False,
        "Country": True,
    },
}

# Answers of these types can hold several lines, so they may be longer.
LONG_TYPES = ("long_text", "checkbox", "ranking", "matrix", "contact_info", "address")


def read_pairs(value: str, keys: list[str]) -> dict[str, str] | None:
    """Turn lines of "key: value" into a dictionary. None means badly formed."""
    found: dict[str, str] = {}
    for line in value.split("\n"):
        key = next((k for k in keys if line.startswith(f"{k}: ")), None)
        if key is None or key in found:
            return None
        found[key] = line[len(key) + 2 :].strip()
    return found


def check_answer(question: Question, value: str) -> str | None:
    """Return an error message, or None when the answer is fine."""
    kind = question.type

    if value == "":
        if kind == "statement":
            return None
        return "Please fill this in" if question.required else None

    limit = 5000 if kind in LONG_TYPES else 500
    if len(value) > limit:
        return f"Keep it under {limit} characters"

    labels = [option.label for option in question.options]
    lines = value.split("\n")

    if kind == "statement":
        return "This screen takes no answer"

    if kind == "email" and not EMAIL_PATTERN.match(value):
        return "That email doesn't look right"

    if kind == "phone" and not PHONE_PATTERN.match(value):
        return "That phone number doesn't look right"

    if kind == "website" and not WEBSITE_PATTERN.match(value):
        return "That web address doesn't look right"

    if kind == "date":
        try:
            date.fromisoformat(value)
        except ValueError:
            return "Pick a date"

    if kind == "number":
        try:
            if not math.isfinite(float(value)):
                return "Numbers only please"
        except ValueError:
            return "Numbers only please"

    if kind in ("multiple_choice", "dropdown", "picture_choice"):
        if value not in labels:
            return "Pick one of the choices"

    if kind in ("checkbox", "ranking"):
        if len(lines) != len(set(lines)) or not set(lines) <= set(labels):
            return "Pick from the choices"
        if kind == "ranking" and set(lines) != {x for x in labels if x}:
            return "Rank every choice"

    if kind == "yes_no" and value not in ("Yes", "No"):
        return "Answer Yes or No"

    if kind == "legal" and value not in ("I accept", "I don't accept"):
        return "Choose one option"

    if kind in ("rating", "opinion_scale", "nps"):
        lowest = 0 if kind == "nps" else 1
        highest = 10 if kind == "nps" else int(question.settings.get("max", 5))
        if value not in [str(n) for n in range(lowest, highest + 1)]:
            return "Pick a number on the scale"

    if kind == "matrix":
        rows = [x for x in labels if x]
        chosen = read_pairs(value, rows)
        columns = [c.strip() for c in question.settings.get("columns", [])]
        if chosen is None or any(c not in columns for c in chosen.values()):
            return "Pick from the columns"
        if question.required and len(chosen) < len(set(rows)):
            return "Answer every row"

    if kind in FIELDS:
        fields = FIELDS[kind]
        filled = read_pairs(value, list(fields))
        if filled is None:
            return "Check the fields"
        if question.required and any(
            needed and not filled.get(name) for name, needed in fields.items()
        ):
            return "Please fill in the required fields"
        if filled.get("Email") and not EMAIL_PATTERN.match(filled["Email"]):
            return "That email doesn't look right"
        phone = filled.get("Phone number")
        if phone and not PHONE_PATTERN.match(phone):
            return "That phone number doesn't look right"

    return None
