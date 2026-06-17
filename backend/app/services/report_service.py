from io import BytesIO

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from app.models import ATSReport


def build_report_pdf(report: ATSReport) -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    y = height - 60

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(50, y, "AI Resume Analyzer - ATS Report")
    y -= 40
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, f"Overall ATS Score: {report.ats_score}/100")
    y -= 35
    pdf.setFont("Helvetica", 11)
    for label, value in [
        ("Skills Match", report.skills_score),
        ("Keyword Match", report.keyword_score),
        ("Experience Match", report.experience_score),
        ("Education Match", report.education_score),
    ]:
        pdf.drawString(50, y, f"{label}: {value}/100")
        y -= 20

    y -= 15
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(50, y, "Missing Keywords")
    y -= 20
    pdf.setFont("Helvetica", 10)
    pdf.drawString(50, y, ", ".join(report.missing_keywords or [])[:95])
    y -= 35

    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(50, y, "Recommendations")
    y -= 20
    pdf.setFont("Helvetica", 10)
    for line in _wrap(report.recommendations, 95):
        if y < 70:
            pdf.showPage()
            y = height - 60
            pdf.setFont("Helvetica", 10)
        pdf.drawString(50, y, line)
        y -= 16

    pdf.save()
    return buffer.getvalue()


def _wrap(text: str, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current: list[str] = []
    for word in words:
        if len(" ".join(current + [word])) > width:
            lines.append(" ".join(current))
            current = [word]
        else:
            current.append(word)
    if current:
        lines.append(" ".join(current))
    return lines
