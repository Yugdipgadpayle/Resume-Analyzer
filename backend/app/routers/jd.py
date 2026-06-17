from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import JobDescription, User
from app.schemas import JobDescriptionCreate, JobDescriptionOut
from app.services.parser_service import analyze_job_description

router = APIRouter(prefix="/jd", tags=["Job Descriptions"])


@router.post("/create", response_model=JobDescriptionOut)
def create_jd(
    payload: JobDescriptionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobDescription:
    jd = JobDescription(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
        extracted_keywords=analyze_job_description(payload.description),
    )
    db.add(jd)
    db.commit()
    db.refresh(jd)
    return jd


@router.post("/analyze")
def analyze_jd(payload: JobDescriptionCreate) -> dict:
    return analyze_job_description(payload.description)


@router.get("", response_model=list[JobDescriptionOut])
def list_jds(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[JobDescription]:
    return db.query(JobDescription).filter(JobDescription.user_id == current_user.id).order_by(JobDescription.created_at.desc()).all()
