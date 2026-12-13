# formly: a Typeform-style form builder

Build a form, publish it, collect answers one question at a time, and read the results.

## Tech stack

- Frontend: Next.js (App Router), React, TypeScript, Tailwind CSS, dnd-kit, Framer Motion
- Backend: Python, FastAPI, Pydantic, SQLAlchemy
- Database: SQLite

## Run it locally

Backend (Python 3.13):

    cd backend
    python -m venv venv
    .\venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload

Frontend (Node 20 or newer), in a second terminal:

    cd frontend
    npm install
    npm run dev

Open http://localhost:3000. API docs are at http://localhost:8000/docs.
Demo forms and responses are created when the backend starts.

| Variable | Used by | Default |
| --- | --- | --- |
| NEXT_PUBLIC_API_URL | frontend | http://localhost:8000 |
| CORS_ORIGINS | backend | http://localhost:3000 |
| DATABASE_PATH | backend | typeform.db |

## Architecture

    Browser (Next.js)  --JSON over HTTP-->  FastAPI  --SQLAlchemy-->  SQLite

- `frontend/app`: pages (dashboard, builder, results, public form at `/to/[slug]`)
- `frontend/components`: UI split by area (dashboard, builder, respondent, results)
- `frontend/lib`: API calls, types, validation, themes
- `backend/app/routers`: endpoints for creators, respondents and results
- `backend/app/services`: saving questions, checking answers, summary statistics

The builder updates the screen immediately and autosaves after a short pause.
Saves run in order, so an older save cannot overwrite a newer one.
Answers are checked in the browser for quick feedback and again on the server.

## Database schema

| Table | Main columns |
| --- | --- |
| users | id, name, email |
| forms | id, owner_id, title, slug, status, theme (JSON), thankyou_title, thankyou_message, view_count |
| questions | id, form_id, type, title, description, required, position, settings (JSON), deleted_at |
| options | id, question_id, label, position |
| responses | id, form_id, started_at, submitted_at |
| answers | id, response_id, question_id, value (unique per response and question) |

A user has many forms, a form has many questions and responses, and a response has many answers.
Deleted questions are only marked, so old answers keep their meaning.
Each answer is stored as text. Answers with several parts use one line per part.

## API overview

| Method and path | Purpose |
| --- | --- |
| GET, POST /api/forms | list and create forms |
| GET, PATCH, DELETE /api/forms/{id} | read, update and delete a form |
| POST /api/forms/{id}/duplicate, publish, unpublish | form actions |
| PUT /api/forms/{id}/questions | save the ordered question list |
| GET /api/public/forms/{slug} | open a published form |
| POST /api/public/forms/{slug}/responses | submit answers |
| GET /api/forms/{id}/responses and /responses/{response_id} | read responses |
| GET /api/forms/{id}/responses/export | download CSV |
| GET /api/forms/{id}/summary | statistics |

## Features

- Form list with status and response count; create, rename, duplicate, delete
- Builder with drag to reorder, inline editing, live preview, welcome and thank-you screens
- Question types: short and long text, multiple choice, dropdown, email, number, yes/no, rating,
  contact info, phone, address, website, picture choice, legal, checkbox, net promoter score,
  opinion scale, ranking, matrix, date, typed signature and statement
- Public link, one question at a time, keyboard navigation, progress bar
- Results table, single response view, per-question summary, CSV export, completion rate
- Colour themes

## Assumptions and limitations

- There is no login. One default creator owns every form, so anyone who can reach the
  creator pages can edit forms. Do not store real personal data.
- Basic protection only: request size limit and rate limit on public submissions.
- Payment, file upload, video questions, logic jumps and integrations are placeholders.
- Completion rate is submitted responses divided by form views.
- The design follows Typeform's layout but uses its own name and no Typeform assets.
