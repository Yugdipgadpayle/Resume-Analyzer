# AI Resume Analyzer & ATS Checker

Production-style full-stack final-year engineering project built with React, Tailwind CSS, FastAPI, SQLAlchemy, PostgreSQL, JWT authentication, resume parsing, ATS scoring, dashboard analytics, report downloads, and cover letter generation.

## Features

- Register, login, JWT-protected profile and app routes
- Upload PDF, DOCX, or TXT resumes
- Extract contact details, skills, education, projects, experience, and certifications
- Create and analyze job descriptions
- Calculate weighted ATS score:
  - Skills match: 40%
  - Keywords match: 30%
  - Experience match: 20%
  - Education match: 10%
- Show missing keywords, matched skills, strengths, weak areas, and recommendations
- Generate tailored cover letters
- Dashboard with Recharts analytics
- View report history and download PDF reports
- Docker Compose setup with PostgreSQL

## Project Structure

```txt
resume-analyzer/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── auth.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── .env.example
├── sample-data/
└── docker-compose.yml
```

## Backend Setup

```bash
cd resume-analyzer/backend
python -m venv .venv
.venv/Scripts/activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Swagger docs:

```txt
http://localhost:8000/docs
```

The default SQLite config is convenient for local demos. For PostgreSQL, set:

```env
DATABASE_URL=postgresql+psycopg://resume_user:resume_password@localhost:5432/resume_analyzer
```

## Frontend Setup

```bash
cd resume-analyzer/frontend
npm install
copy .env.example .env
npm run dev
```

Frontend URL:

```txt
http://localhost:5173
```

## Docker Setup

```bash
cd resume-analyzer
docker compose up --build
```

This starts PostgreSQL and the FastAPI backend. Run the frontend separately with `npm run dev`, or deploy it to Vercel.

## Main API Endpoints

```txt
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/profile

POST /api/v1/resume/upload
GET  /api/v1/resume
POST /api/v1/resume/analyze

POST /api/v1/jd/create
POST /api/v1/jd/analyze
GET  /api/v1/jd

GET  /api/v1/ats/score/{report_id}
GET  /api/v1/ats/reports
GET  /api/v1/ats/reports/{report_id}/download

POST /api/v1/coverletter/generate
GET  /api/v1/dashboard/stats
```

## Deployment Notes

### Backend on Render

1. Push this `resume-analyzer` folder to GitHub.
2. Create or reuse a PostgreSQL database.
   - If Render says you cannot create another free database, use your existing Render database or create a free database on Neon/Supabase.
   - Copy the database connection string.
3. In Render, create a new Blueprint from the repository and select `render.yaml`.
4. When Render asks for `DATABASE_URL`, paste your PostgreSQL connection string.
5. Render will create the backend service `resume-analyzer-api`.
6. After deploy, open:

```txt
https://your-render-service.onrender.com/docs
```

Manual Render settings if you do not use the blueprint:

```txt
Root directory: backend
Runtime: Docker
Health check path: /health
Environment:
  DATABASE_URL=<PostgreSQL connection string>
  SECRET_KEY=<long random string>
  AI_PROVIDER=mock
  CORS_ORIGIN_REGEX=^https?://(localhost|127\.0\.0\.1)(:\d+)?$|^https://.*\.vercel\.app$
```

### Frontend on Vercel

1. Import the same GitHub repository in Vercel.
2. Set root directory to `frontend`.
3. Use these settings:

```txt
Framework: Vite
Build command: npm run build
Output directory: dist
Environment: VITE_API_URL=https://your-backend-url/api/v1
```

Example:

```txt
VITE_API_URL=https://resume-analyzer-api.onrender.com/api/v1
```

After Vercel deploys, register/login using the Vercel URL.

## Demo Flow

1. Register and login.
2. Upload `sample-data/sample_resume.txt`.
3. Create a JD using `sample-data/sample_job_description.txt`.
4. Run ATS analysis.
5. Open Dashboard and Reports.
6. Generate a cover letter.
