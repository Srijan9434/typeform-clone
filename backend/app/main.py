import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app import models  # noqa: F401  (importing this registers the tables)
from app.database import Base, engine

# Creates any table that does not exist yet.
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Typeform Clone API")

# Websites that are allowed to call this API from a browser.
allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}
