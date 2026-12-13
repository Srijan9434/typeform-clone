"""The shape of data going into and out of the API."""

from datetime import datetime
from typing import Annotated, Literal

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


# Ids of questions and options are created by the browser.
ClientId = Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9_-]{1,32}$")]

QuestionType = Literal[
    "short_text",
    "long_text",
    "multiple_choice",
    "dropdown",
    "email",
    "number",
    "yes_no",
    "rating",
    "contact_info",
    "phone",
    "address",
    "website",
    "picture_choice",
    "legal",
    "checkbox",
    "nps",
    "opinion_scale",
    "ranking",
    "matrix",
    "date",
    "signature",
    "statement",
]


class OptionIn(BaseModel):
    id: ClientId
    label: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] = ""


class QuestionIn(BaseModel):
    id: ClientId
    type: QuestionType
    title: str = ""
    description: str = ""
    required: bool = False
    settings: dict = {}
    options: list[OptionIn] = []
