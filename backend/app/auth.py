from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User


def get_current_user(db: Session = Depends(get_db)) -> User:
    """There is no login, so every request acts as one default creator."""
    user = db.scalar(select(User))
    if user is None:
        user = User(name="Demo Creator", email="creator@example.com")
        db.add(user)
        db.commit()
    return user