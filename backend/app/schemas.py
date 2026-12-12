"""The shape of data going into and out of the API."""

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints

Title = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]


class FormCreate(BaseModel):
    title: Title = "My new form"


class FormUpdate(BaseModel):
    """Every field is optional: only the ones sent get changed."""

    title: Title | None = None
    theme: dict | None = None
    thankyou_title: str | None = None
    thankyou_message: str | None = None


class FormSummary(BaseModel):
    id: int
    title: str
    slug: str
    status: str
    updated_at: datetime
    response_count: int


class OptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    label: str


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    type: str
    title: str
    description: str
    required: bool
    settings: dict
    options: list[OptionOut]


class FormDetail(BaseModel):
    id: int
    title: str
    slug: str
    status: str
    theme: dict
    thankyou_title: str
    thankyou_message: str
    questions: list[QuestionOut]