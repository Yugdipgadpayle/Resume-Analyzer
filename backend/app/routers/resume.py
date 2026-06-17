from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.config import get_settings
from app.database import get_db
from app.models import JobDescription, Resume, User
from app.schemas import ATSReportOut, AnalyzeRequest, ResumeOut
from app.services.ai_service import generate_recommendations
from app.services.ats_service import calculate_ats_score
from app.services.parser_service import extract_resume_data, extract_text_from_file

router = APIRouter(prefix="/resume", tags=["Resumes"])
settings = get_settings()


@router.post("/upload", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Resume:
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in {".pdf", ".docx", ".txt"}:
        raise HTTPException(status_code=400, detail="Only PDF, DOCX, or TXT files are supported")

    contents = file.file.read()
    if len(contents) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File size must be below {settings.max_upload_mb}MB")

    filename = f"{uuid4().hex}{suffix}"
    destination = settings.upload_dir / filename
    destination.write_bytes(contents)

    parsed_text = extract_text_from_file(destination)
    resume = Resume(
        user_id=current_user.id,
        file_url=str(destination),
        original_filename=file.filename or filename,
        parsed_text=parsed_text,
        extracted_data=extract_resume_data(parsed_text),
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("", response_model=list[ResumeOut])
def list_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Resume]:
    return db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.uploaded_at.desc()).all()


@router.post("/analyze", response_model=ATSReportOut)
def analyze_resume(
    payload: AnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from app.models import ATSReport

    resume = db.query(Resume).filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id).first()
    jd = db.query(JobDescription).filter(JobDescription.id == payload.jd_id, JobDescription.user_id == current_user.id).first()
    if not resume or not jd:
        raise HTTPException(status_code=404, detail="Resume or job description not found")

    score = calculate_ats_score(resume.parsed_text, resume.extracted_data, jd.extracted_keywords, jd.description)
    report = ATSReport(
        resume_id=resume.id,
        jd_id=jd.id,
        recommendations=generate_recommendations(score, resume, jd),
        **{key: score[key] for key in [
            "ats_score", "skills_score", "keyword_score", "experience_score", "education_score",
            "missing_keywords", "matched_skills", "strength_areas", "weak_areas",
        ]},
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
