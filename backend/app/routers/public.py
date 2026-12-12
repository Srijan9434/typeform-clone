"""Endpoints for people filling in a form. No login needed."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Answer, Form, Response, utc_now
from app.routers.forms import to_detail
from app.schemas import FormDetail
from app.services.validation import check_answer

router = APIRouter(prefix="/api/public/forms", tags=["public"])


class Submission(BaseModel):
    answers: dict[str, str]  # question id -> answer


def get_published_form(slug: str, db: Session = Depends(get_db)) -> Form:
    form = db.scalar(select(Form).where(Form.slug == slug))
    if form is None or form.status != "published":
        raise HTTPException(status_code=404, detail="This form is not available")
    return form


@router.get("/{slug}", response_model=FormDetail)
def view_form(form: Form = Depends(get_published_form), db: Session = Depends(get_db)):
    # Count the view. Setting updated_at to itself keeps the dashboard date unchanged.
    db.execute(
        update(Form)
        .where(Form.id == form.id)
        .values(view_count=Form.view_count + 1, updated_at=Form.updated_at)
    )
    db.commit()
    return to_detail(form)


@router.post("/{slug}/responses", status_code=201)
def submit(
    data: Submission,
    form: Form = Depends(get_published_form),
    db: Session = Depends(get_db),
):
    questions = [q for q in form.questions if q.deleted_at is None]
    answers = {q.id: data.answers.get(q.id, "").strip() for q in questions}

    errors = {}
    for question in questions:
        message = check_answer(question, answers[question.id])
        if message:
            errors[question.id] = message
    if errors:
        raise HTTPException(status_code=422, detail={"errors": errors})

    response = Response(
        form_id=form.id,
        submitted_at=utc_now(),
        answers=[
            Answer(question_id=question_id, value=value)
            for question_id, value in answers.items()
            if value
        ],
    )
    db.add(response)
    db.commit()
    return {"id": response.id}
