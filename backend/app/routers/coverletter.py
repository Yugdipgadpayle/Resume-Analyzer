from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import CoverLetter, JobDescription, Resume, User
from app.schemas import CoverLetterOut, CoverLetterRequest
from app.services.ai_service import generate_cover_letter

router = APIRouter(prefix="/coverletter", tags=["Cover Letters"])


@router.post("/generate", response_model=CoverLetterOut)
def generate(
    payload: CoverLetterRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CoverLetter:
    resume = db.query(Resume).filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id).first()
    jd = db.query(JobDescription).filter(JobDescription.id == payload.jd_id, JobDescription.user_id == current_user.id).first()
    if not resume or not jd:
        raise HTTPException(status_code=404, detail="Resume or job description not found")
    letter = CoverLetter(
        user_id=current_user.id,
        resume_id=resume.id,
        jd_id=jd.id,
        content=generate_cover_letter(resume, jd),
    )
    db.add(letter)
    db.commit()
    db.refresh(letter)
    return letter
