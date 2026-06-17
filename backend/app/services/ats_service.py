from app.services.parser_service import extract_keywords


def calculate_ats_score(resume_text: str, resume_data: dict, jd_data: dict, jd_description: str) -> dict:
    resume_lower = resume_text.lower()
    resume_skills = set(resume_data.get("skills", []))
    jd_skills = set(jd_data.get("skills", []))
    jd_keywords = set(jd_data.get("keywords", extract_keywords(jd_description)))

    matched_skills = sorted(resume_skills & jd_skills)
    missing_skills = sorted(jd_skills - resume_skills)
    matched_keywords = sorted(keyword for keyword in jd_keywords if keyword.lower() in resume_lower)
    missing_keywords = sorted(jd_keywords - set(matched_keywords))

    skills_score = _percent(len(matched_skills), len(jd_skills))
    keyword_score = _percent(len(matched_keywords), len(jd_keywords))
    experience_score = _experience_score(resume_data, jd_description)
    education_score = _education_score(resume_data, jd_description)
    ats_score = round(
        skills_score * 0.40 + keyword_score * 0.30 + experience_score * 0.20 + education_score * 0.10,
        2,
    )

    strengths = []
    weak_areas = []
    if skills_score >= 70:
        strengths.append("Strong alignment with required technical skills")
    else:
        weak_areas.append("Add more job-specific technical skills")
    if keyword_score >= 70:
        strengths.append("Good keyword coverage for ATS screening")
    else:
        weak_areas.append("Improve keyword coverage from the job description")
    if experience_score >= 70:
        strengths.append("Relevant experience signals are present")
    else:
        weak_areas.append("Quantify experience and align project bullets to the role")
    if education_score >= 70:
        strengths.append("Education section supports the role requirements")
    else:
        weak_areas.append("Clarify degree, coursework, or certifications")

    return {
        "ats_score": ats_score,
        "skills_score": skills_score,
        "keyword_score": keyword_score,
        "experience_score": experience_score,
        "education_score": education_score,
        "missing_keywords": missing_keywords[:20],
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "strength_areas": strengths,
        "weak_areas": weak_areas,
    }


def _percent(matched: int, total: int) -> float:
    if total == 0:
        return 75.0
    return round((matched / total) * 100, 2)


def _experience_score(resume_data: dict, jd_description: str) -> float:
    experience = (resume_data.get("experience") or "") + " " + (resume_data.get("projects") or "")
    if not experience.strip():
        return 35.0
    score = 55.0
    if any(token in experience.lower() for token in ["intern", "developer", "engineer", "built", "implemented"]):
        score += 20
    if any(char.isdigit() for char in experience):
        score += 15
    if "year" in experience.lower() or "experience" in jd_description.lower():
        score += 10
    return min(score, 100.0)


def _education_score(resume_data: dict, jd_description: str) -> float:
    education = (resume_data.get("education") or "").lower()
    if not education:
        return 40.0
    score = 65.0
    for token in ["b.tech", "bachelor", "engineering", "computer", "master", "degree"]:
        if token in education:
            score += 10
    if "computer science" in jd_description.lower() and "computer" not in education:
        score -= 15
    return max(0.0, min(score, 100.0))
