"""The shape of data going into and out of the API."""

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, StringConstraints

Title = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]


class FormCreate(BaseModel):
    title: Title = "My new form"


class FormSummary(BaseModel):
    id: int
    title: str
    slug: str
    status: str
    updated_at: datetime
    response_count: int