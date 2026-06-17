from app.models import JobDescription, Resume


def generate_recommendations(score: dict, resume: Resume, jd: JobDescription) -> str:
    missing = ", ".join(score.get("missing_keywords", [])[:8]) or "role-specific keywords"
    skills = ", ".join(score.get("missing_skills", [])[:6]) or "targeted technical skills"
    return (
        "Improve the resume by adding measurable impact to project and experience bullets. "
        f"Include missing ATS keywords such as {missing}. "
        f"Strengthen the skills section with {skills}. "
        "Rewrite bullets using action verbs, tools used, and outcomes such as accuracy, latency, cost, or user impact. "
        "Keep formatting simple with clear headings so ATS parsers can read each section reliably."
    )


def generate_cover_letter(resume: Resume, jd: JobDescription) -> str:
    data = resume.extracted_data or {}
    candidate = data.get("name") or "Candidate"
    skills = ", ".join((data.get("skills") or [])[:6]) or "relevant technical skills"
    return f"""Dear Hiring Manager,

I am excited to apply for the {jd.title} role. My background includes hands-on work with {skills}, and I have built projects that show practical problem solving, clean implementation, and a strong interest in delivering useful software.

Your job description emphasizes responsibilities that align closely with my experience. I would bring a learning-focused mindset, attention to detail, and the ability to translate requirements into reliable applications. I am especially interested in contributing to a team where engineering quality and user impact both matter.

Thank you for considering my application. I would welcome the opportunity to discuss how my skills and projects can contribute to your team.

Sincerely,
{candidate}
"""
