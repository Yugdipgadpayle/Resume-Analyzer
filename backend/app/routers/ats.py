from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import ATSReport, User
from app.schemas import ATSReportOut
from app.services.report_service import build_report_pdf

router = APIRouter(prefix="/ats", tags=["ATS Reports"])


@router.get("/score/{report_id}", response_model=ATSReportOut)
def get_score(report_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> ATSReport:
    report = (
        db.query(ATSReport)
        .join(ATSReport.resume)
        .filter(ATSReport.id == report_id, ATSReport.resume.has(user_id=current_user.id))
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@router.get("/reports", response_model=list[ATSReportOut])
def list_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[ATSReport]:
    return (
        db.query(ATSReport)
        .join(ATSReport.resume)
        .filter(ATSReport.resume.has(user_id=current_user.id))
        .order_by(ATSReport.created_at.desc())
        .all()
    )


@router.get("/reports/{report_id}/download")
def download_report(report_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Response:
    report = (
        db.query(ATSReport)
        .join(ATSReport.resume)
        .filter(ATSReport.id == report_id, ATSReport.resume.has(user_id=current_user.id))
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return Response(
        build_report_pdf(report),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="ats-report-{report.id}.pdf"'},
    )
