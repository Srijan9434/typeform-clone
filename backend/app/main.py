import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (importing this registers the tables)
from app.database import Base, SessionLocal, engine
from app.routers import forms, public, responses
from app.seed import seed
from app.security import protect

# Creates any table that does not exist yet.
Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    seed(db)

app = FastAPI(title="Typeform Clone API")
app.middleware("http")(protect)

# Websites that are allowed to call this API from a browser.
allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(forms.router)
app.include_router(public.router)
app.include_router(responses.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
