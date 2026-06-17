from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import ATSReport, Resume, User
from app.schemas import DashboardStats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    reports = (
        db.query(ATSReport)
        .join(ATSReport.resume)
        .filter(ATSReport.resume.has(user_id=current_user.id))
        .order_by(ATSReport.created_at.desc())
        .all()
    )
    total_resumes = db.query(func.count(Resume.id)).filter(Resume.user_id == current_user.id).scalar() or 0
    average = round(sum(report.ats_score for report in reports) / len(reports), 2) if reports else 0
    skill_counter = Counter(skill for report in reports for skill in (report.matched_skills or []))
    return {
        "total_analyses": len(reports),
        "total_resumes": total_resumes,
        "average_ats_score": average,
        "recent_reports": reports[:5],
        "score_trend": [
            {"name": report.created_at.strftime("%d %b"), "score": report.ats_score}
            for report in reversed(reports[:8])
        ],
        "skill_trends": [{"skill": skill, "count": count} for skill, count in skill_counter.most_common(8)],
    }
