"""Results: the response list, one response, summary stats and CSV export."""

import csv
import io

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response as FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Form, Response
from app.routers.forms import get_owned_form
from app.services import stats

router = APIRouter(prefix="/api/forms/{form_id}", tags=["results"])


def load_responses(
    form: Form = Depends(get_owned_form), db: Session = Depends(get_db)
) -> list[Response]:
    query = (
        select(Response)
        .where(Response.form_id == form.id)
        # Fetch all answers in one extra query instead of one per response.
        .options(selectinload(Response.answers))
    )
    return stats.submitted(form, list(db.scalars(query)))


def to_row(response: Response) -> dict:
    return {
        "id": response.id,
        "submitted_at": response.submitted_at,
        "answers": {a.question_id: a.value for a in response.answers},
    }


def columns(form: Form, responses: list[Response]) -> list[dict]:
    return [
        {"id": q.id, "title": stats.title_of(q), "type": q.type}
        for q in stats.result_questions(form, responses)
    ]


@router.get("/responses")
def list_responses(
    form: Form = Depends(get_owned_form),
    responses: list[Response] = Depends(load_responses),
):
    return {
        "title": form.title,
        "questions": columns(form, responses),
        "responses": [to_row(r) for r in responses],
    }


def safe_cell(value: str) -> str:
    """Stop spreadsheet programs from running an answer as a formula."""
    return f"'{value}" if value.startswith(("=", "+", "-", "@")) else value


@router.get("/responses/export")
def export_csv(
    form: Form = Depends(get_owned_form),
    responses: list[Response] = Depends(load_responses),
):
    questions = columns(form, responses)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Submitted at (UTC)"] + [safe_cell(q["title"]) for q in questions])
    for response in responses:
        row = to_row(response)
        writer.writerow(
            [row["submitted_at"].strftime("%Y-%m-%d %H:%M:%S")]
            + [safe_cell(row["answers"].get(q["id"], "")) for q in questions]
        )
    return FileResponse(
        output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="form-{form.id}.csv"'},
    )


@router.get("/responses/{response_id}")
def get_response(response_id: str, responses: list[Response] = Depends(load_responses)):
    for response in responses:
        if response.id == response_id:
            return to_row(response)
    raise HTTPException(status_code=404, detail="Response not found")


@router.get("/summary")
def summary(
    form: Form = Depends(get_owned_form),
    responses: list[Response] = Depends(load_responses),
):
    total, views = len(responses), form.view_count
    return {
        "total": total,
        "views": views,
        "completion_rate": min(100, round(total / views * 100)) if views else 0,
        "questions": [
            stats.summarise(q, responses)
            for q in stats.result_questions(form, responses)
        ],
    }
