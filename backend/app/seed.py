"""Demo forms and responses. Each one is added only if its link does not exist yet."""

from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.models import Answer, Form, Option, Question, Response, new_id, utc_now


def q(kind, title, answers=(), required=False, choices=(), settings=None):
    """One demo question, with the answers that demo respondents give."""
    return {
        "type": kind,
        "title": title,
        "answers": list(answers),
        "required": required,
        "choices": list(choices),
        "settings": settings or {},
    }


def picture(color):
    """A plain coloured square, so the demo needs no image files."""
    return (
        "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='90'>"
        f"<rect width='120' height='90' fill='{color.replace('#', '%23')}'/></svg>"
    )


def pairs(**fields):
    return "\n".join(f"{name.replace('_', ' ')}: {value}" for name, value in fields.items())


EVERYTHING = [
    q("statement", "Welcome! This demo uses every question type."),
    q("short_text", "What's your name?",
      ["Aarav", "Meera", "Kabir", "Isha", "Rohan"], required=True),
    q("contact_info", "How can we reach you?", [
        pairs(First_name="Aarav", Email="aarav@example.com"),
        pairs(First_name="Meera", Last_name="Iyer", Email="meera@example.com"),
        pairs(First_name="Kabir", Email="kabir@example.com", Company="Acme"),
    ]),
    q("email", "Your work email?", ["aarav@example.com", "meera@example.com"]),
    q("phone", "Your phone number?", ["+91 90000 00001", "+91 90000 00002"]),
    q("address", "Where should we send your kit?", [
        pairs(Address="12 Park Street", City="Delhi", Country="India"),
        pairs(Address="4 Lake Road", City="Pune", Country="India"),
    ]),
    q("website", "Share your portfolio", ["example.com", "https://example.org/me"]),
    q("multiple_choice", "How did you hear about us?",
      ["A friend", "Online search", "A friend", "Social media", "A friend"],
      choices=["A friend", "Online search", "Social media"]),
    q("checkbox", "Which topics interest you?",
      ["Web\nAI", "AI", "Web\nMobile", "AI\nMobile", "Web"],
      choices=["Web", "AI", "Mobile"]),
    q("dropdown", "Which city are you in?",
      ["Delhi", "Pune", "Delhi", "Mumbai", "Delhi"],
      choices=["Delhi", "Mumbai", "Pune"]),
    q("picture_choice", "Pick a colour for your badge",
      ["Blue", "Green", "Blue", "Orange", "Blue"],
      choices=["Blue", "Green", "Orange"]),
    q("yes_no", "Will you join in person?", ["Yes", "Yes", "No", "Yes", "Yes"]),
    q("legal", "I accept the event rules.", ["I accept"] * 5, required=True),
    q("rating", "Rate our last event", ["5", "4", "3", "5", "4"], settings={"max": 5}),
    q("opinion_scale", "How confident are you in Python?",
      ["7", "8", "4", "9", "6"], settings={"max": 10}),
    q("nps", "How likely are you to recommend us?", ["10", "9", "7", "10", "8"]),
    q("ranking", "Rank what matters most",
      ["Talks\nFood\nSwag", "Food\nTalks\nSwag", "Talks\nSwag\nFood"],
      choices=["Talks", "Food", "Swag"]),
    q("matrix", "How was each part?", [
        pairs(Venue="Good", Food="Okay"),
        pairs(Venue="Good", Food="Good"),
        pairs(Venue="Okay", Food="Poor"),
    ], choices=["Venue", "Food"], settings={"columns": ["Poor", "Okay", "Good"]}),
    q("number", "Years of coding experience?", ["1", "3", "2", "5", "2"]),
    q("date", "When can you start?", ["2027-01-05", "2027-01-12", "2027-02-01"]),
    q("long_text", "Anything else?", ["Looking forward to it.", "", "Please record talks."]),
    q("signature", "Sign to confirm", ["Aarav", "Meera", "Kabir"]),
]

FEEDBACK = [
    q("short_text", "What's your name?", ["Aarav", "Meera", "Kabir", "Isha"], required=True),
    q("email", "What's your email address?",
      ["aarav@example.com", "meera@example.com", "kabir@example.com", "isha@example.com"],
      required=True),
    q("rating", "How would you rate your visit?", ["5", "4", "3", "5"],
      required=True, settings={"max": 5}),
    q("yes_no", "Would you recommend us?", ["Yes", "Yes", "No", "Yes"]),
    q("long_text", "Anything we could do better?", ["Loved it.", "", "Shorter queues."]),
]

MEETUP = [
    q("short_text", "Your full name?", ["Rohan", "Sana", "Dev"], required=True),
    q("dropdown", "Which city are you joining from?", ["Delhi", "Pune", "Delhi"],
      required=True, choices=["Delhi", "Mumbai", "Bengaluru", "Pune"]),
    q("number", "How many years have you been coding?", ["2", "4", "1"]),
]

DRAFT = [q("short_text", "What problem should we solve next?")]

# slug, title, status, views, responses, theme, questions
SAMPLES = [
    ("demo", "Every question type (demo)", "published", 8, 5,
     {"welcome_title": "Hackathon sign-up", "welcome_message": "Takes about 3 minutes.",
      "welcome_button": "Start"}, EVERYTHING),
    ("feedback", "Customer feedback", "published", 9, 4, {}, FEEDBACK),
    ("meetup", "Meetup registration", "published", 5, 3, {}, MEETUP),
    ("research", "Product research", "draft", 0, 0, {}, DRAFT),
]

COLOURS = {"Blue": "#60a5fa", "Green": "#34d399", "Orange": "#fb923c"}


def build_question(position, data):
    options = [
        Option(id=new_id(), label=label, position=i)
        for i, label in enumerate(data["choices"])
    ]
    settings = dict(data["settings"])
    if data["type"] == "picture_choice":
        settings["images"] = {o.id: picture(COLOURS[o.label]) for o in options}
    return Question(
        type=data["type"],
        title=data["title"],
        required=data["required"],
        position=position,
        settings=settings,
        options=options,
    )


def seed(db: Session) -> None:
    user = get_current_user(db)
    for slug, title, status, views, count, theme, questions in SAMPLES:
        if db.scalar(select(Form.id).where(Form.slug == slug)) is not None:
            continue

        form = Form(
            owner_id=user.id,
            title=title,
            slug=slug,
            status=status,
            view_count=views,
            theme=theme,
            thankyou_message="Your answers have been recorded.",
        )
        form.questions = [build_question(i, data) for i, data in enumerate(questions)]
        db.add(form)
        db.flush()  # gives the form and questions their ids

        for number in range(count):
            submitted = utc_now() - timedelta(days=number, hours=2)
            answers = []
            for question, data in zip(form.questions, questions):
                if data["answers"]:
                    value = data["answers"][number % len(data["answers"])]
                    if value:
                        answers.append(Answer(question_id=question.id, value=value))
            db.add(
                Response(
                    form_id=form.id,
                    started_at=submitted - timedelta(minutes=2),
                    submitted_at=submitted,
                    answers=answers,
                )
            )
    db.commit()
