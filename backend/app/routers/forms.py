from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Form, Response, User
from app.schemas import FormCreate, FormSummary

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