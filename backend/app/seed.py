"""Sample forms and responses, added only when the database has no forms."""

from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.models import Answer, Form, Option, Question, Response, utc_now

# title, slug, views, questions, responses
SAMPLES = [
    (
        "Customer feedback",
        "feedback",
        9,
        [
            ("short_text", "What's your name?", True, []),
            ("email", "What's your email address?", True, []),
            ("rating", "How would you rate your visit?", True, []),
            ("multiple_choice", "How did you hear about us?", False,
             ["A friend", "Online search", "Social media"]),
            ("yes_no", "Would you recommend us?", False, []),
            ("long_text", "Anything we could do better?", False, []),
        ],
        [
            ["Aarav", "aarav@example.com", "5", "A friend", "Yes", "Loved it."],
            ["Meera", "meera@example.com", "4", "Online search", "Yes", ""],
            ["Kabir", "kabir@example.com", "3", "Social media", "No", "Shorter queues."],
            ["Isha", "isha@example.com", "5", "A friend", "Yes", "Great staff."],
        ],
    ),
    (
        "Meetup registration",
        "meetup",
        5,
        [
            ("short_text", "Your full name?", True, []),
            ("dropdown", "Which city are you joining from?", True,
             ["Delhi", "Mumbai", "Bengaluru", "Pune"]),
            ("number", "How many years have you been coding?", False, []),
            ("yes_no", "Do you need a laptop charger point?", False, []),
        ],
        [
            ["Rohan", "Delhi", "2", "Yes"],
            ["Sana", "Pune", "4", "No"],
            ["Dev", "Delhi", "1", "Yes"],
        ],
    ),
]


def seed(db: Session) -> None:
    if db.scalar(select(Form.id)) is not None:
        return

    user = get_current_user(db)
    for title, slug, views, questions, responses in SAMPLES:
        form = Form(
            owner_id=user.id,
            title=title,
            slug=slug,
            status="published",
            view_count=views,
            thankyou_message="Your answers have been recorded.",
        )
        for position, (kind, text, required, choices) in enumerate(questions):
            form.questions.append(
                Question(
                    type=kind,
                    title=text,
                    required=required,
                    position=position,
                    settings={"max": 5} if kind == "rating" else {},
                    options=[Option(label=c, position=i) for i, c in enumerate(choices)],
                )
            )
        db.add(form)
        db.flush()  # gives the form and questions their ids

        for days_ago, values in enumerate(responses):
            submitted = utc_now() - timedelta(days=days_ago, hours=2)
            db.add(
                Response(
                    form_id=form.id,
                    started_at=submitted - timedelta(minutes=2),
                    submitted_at=submitted,
                    answers=[
                        Answer(question_id=q.id, value=v)
                        for q, v in zip(form.questions, values)
                        if v
                    ],
                )
            )
    db.commit()
