"""Saving the builder's question list."""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Form, Option, Question, utc_now
from app.schemas import OptionIn, QuestionIn


def save_questions(db: Session, form: Form, incoming: list[QuestionIn]) -> None:
    """Make the form's questions match the list sent by the builder."""
    question_ids = [q.id for q in incoming]
    option_ids = [o.id for q in incoming for o in q.options]
    if len(question_ids) != len(set(question_ids)) or len(option_ids) != len(
        set(option_ids)
    ):
        raise HTTPException(status_code=400, detail="Ids must be unique")

    existing = {q.id: q for q in form.questions}

    with db.no_autoflush:
        for position, data in enumerate(incoming):
            question = existing.get(data.id)
            is_new = question is None
            if is_new:
                if db.get(Question, data.id):
                    raise HTTPException(400, "Question id is already in use")
                question = Question(id=data.id)

            question.type = data.type
            question.title = data.title
            question.description = data.description
            question.required = data.required
            question.settings = data.settings
            question.position = position
            question.deleted_at = None
            question.options = build_options(db, question, data.options)

            if is_new:
                form.questions.append(question)

        # Anything no longer in the list is hidden, not erased.
        for question_id, question in existing.items():
            if question_id not in question_ids and question.deleted_at is None:
                question.deleted_at = utc_now()

    form.updated_at = utc_now()
    db.commit()


def build_options(
    db: Session, question: Question, incoming: list[OptionIn]
) -> list[Option]:
    current = {o.id: o for o in question.options}
    options = []
    for position, data in enumerate(incoming):
        option = current.get(data.id)
        if option is None:
            if db.get(Option, data.id):
                raise HTTPException(400, "Option id is already in use")
            option = Option(id=data.id)
        option.label = data.label
        option.position = position
        options.append(option)
    return options