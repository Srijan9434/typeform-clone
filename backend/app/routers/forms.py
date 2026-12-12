from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Form, Option, Question, Response, User
from app.schemas import (
    FormCreate,
    FormDetail,
    FormSummary,
    FormUpdate,
    QuestionIn,
    QuestionOut,
)
from app.services.questions import save_questions

router = APIRouter(prefix="/api/forms", tags=["forms"])


def to_summary(form: Form, response_count: int) -> FormSummary:
    return FormSummary(
        id=form.id,
        title=form.title,
        slug=form.slug,
        status=form.status,
        updated_at=form.updated_at,
        response_count=response_count,
    )


@router.get("", response_model=list[FormSummary])
def list_forms(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    # Count only submitted responses. Forms with none still appear.
    query = (
        select(Form, func.count(Response.id))
        .outerjoin(
            Response,
            (Response.form_id == Form.id) & Response.submitted_at.is_not(None),
        )
        .where(Form.owner_id == user.id)
        .group_by(Form.id)
        .order_by(Form.updated_at.desc())
    )
    return [to_summary(form, count) for form, count in db.execute(query)]


@router.post("", response_model=FormSummary, status_code=201)
def create_form(
    data: FormCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    form = Form(title=data.title, owner_id=user.id)
    db.add(form)
    db.commit()
    return to_summary(form, 0)

def get_owned_form(
    form_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Form:
    """Find the form from the URL, or answer 404."""
    form = db.get(Form, form_id)
    if form is None or form.owner_id != user.id:
        raise HTTPException(status_code=404, detail="Form not found")
    return form


def to_detail(form: Form) -> FormDetail:
    return FormDetail(
        id=form.id,
        title=form.title,
        slug=form.slug,
        status=form.status,
        theme=form.theme,
        thankyou_title=form.thankyou_title,
        thankyou_message=form.thankyou_message,
        questions=[
            QuestionOut.model_validate(q)
            for q in form.questions
            if q.deleted_at is None
        ],
    )


@router.get("/{form_id}", response_model=FormDetail)
def get_form(form: Form = Depends(get_owned_form)):
    return to_detail(form)


@router.patch("/{form_id}", response_model=FormDetail)
def update_form(
    data: FormUpdate,
    form: Form = Depends(get_owned_form),
    db: Session = Depends(get_db),
):
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(form, field, value)
    db.commit()
    return to_detail(form)


@router.delete("/{form_id}", status_code=204)
def delete_form(form: Form = Depends(get_owned_form), db: Session = Depends(get_db)):
    db.delete(form)
    db.commit()


@router.post("/{form_id}/duplicate", response_model=FormDetail, status_code=201)
def duplicate_form(
    form: Form = Depends(get_owned_form), db: Session = Depends(get_db)
):
    copy = Form(
        owner_id=form.owner_id,
        title=f"{form.title} (copy)"[:200],
        theme=dict(form.theme),
        thankyou_title=form.thankyou_title,
        thankyou_message=form.thankyou_message,
    )
    for question in form.questions:
        if question.deleted_at is not None:
            continue
        copy.questions.append(
            Question(
                type=question.type,
                title=question.title,
                description=question.description,
                required=question.required,
                position=question.position,
                settings=dict(question.settings),
                options=[
                    Option(label=o.label, position=o.position)
                    for o in question.options
                ],
            )
        )
    db.add(copy)
    db.commit()
    return to_detail(copy)


@router.post("/{form_id}/publish", response_model=FormDetail)
def publish_form(form: Form = Depends(get_owned_form), db: Session = Depends(get_db)):
    if not any(q.deleted_at is None for q in form.questions):
        raise HTTPException(
            status_code=400, detail="Add at least one question before publishing"
        )
    form.status = "published"
    db.commit()
    return to_detail(form)


@router.post("/{form_id}/unpublish", response_model=FormDetail)
def unpublish_form(
    form: Form = Depends(get_owned_form), db: Session = Depends(get_db)
):
    form.status = "draft"
    db.commit()
    return to_detail(form)


@router.put("/{form_id}/questions", response_model=FormDetail)
def replace_questions(
    data: list[QuestionIn],
    form: Form = Depends(get_owned_form),
    db: Session = Depends(get_db),
):
    save_questions(db, form, data)
    return to_detail(form)
