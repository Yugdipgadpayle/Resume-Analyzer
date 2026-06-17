import re
from pathlib import Path


COMMON_SKILLS = {
    "python", "java", "javascript", "typescript", "react", "node", "fastapi", "django",
    "flask", "sql", "postgresql", "mysql", "mongodb", "docker", "kubernetes", "aws",
    "azure", "git", "linux", "machine learning", "deep learning", "nlp", "pandas",
    "numpy", "tensorflow", "pytorch", "html", "css", "tailwind", "rest api", "graphql",
    "data structures", "algorithms", "power bi", "tableau", "excel", "ci/cd",
}

SECTION_HEADERS = {
    "education": ["education", "academic"],
    "projects": ["projects", "project work"],
    "experience": ["experience", "work experience", "employment"],
    "certifications": ["certifications", "certificates"],
}


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def extract_text_from_file(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        return _extract_pdf(path)
    if suffix == ".docx":
        return _extract_docx(path)
    if suffix == ".txt":
        return path.read_text(encoding="utf-8", errors="ignore")
    raise ValueError("Unsupported file type")


def _extract_pdf(path: Path) -> str:
    try:
        import fitz

        with fitz.open(path) as doc:
            return "\n".join(page.get_text() for page in doc)
    except Exception:
        try:
            import pdfplumber

            with pdfplumber.open(path) as pdf:
                return "\n".join(page.extract_text() or "" for page in pdf.pages)
        except Exception as exc:
            raise ValueError("Unable to parse PDF. Install PyMuPDF or pdfplumber.") from exc


def _extract_docx(path: Path) -> str:
    try:
        from docx import Document

        document = Document(path)
        return "\n".join(paragraph.text for paragraph in document.paragraphs)
    except Exception as exc:
        raise ValueError("Unable to parse DOCX. Install python-docx.") from exc


def extract_resume_data(text: str) -> dict:
    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", text)
    phone_match = re.search(r"(\+?\d[\d\s().-]{8,}\d)", text)
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    name = lines[0][:120] if lines else "Unknown Candidate"
    skills = extract_skills(text)

    return {
        "name": name,
        "email": email_match.group(0) if email_match else None,
        "phone": phone_match.group(0) if phone_match else None,
        "skills": skills,
        "education": _extract_section(text, "education"),
        "projects": _extract_section(text, "projects"),
        "experience": _extract_section(text, "experience"),
        "certifications": _extract_section(text, "certifications"),
    }


def extract_skills(text: str) -> list[str]:
    normalized = clean_text(text).lower()
    found = sorted(skill for skill in COMMON_SKILLS if re.search(rf"\b{re.escape(skill)}\b", normalized))
    return found


def extract_keywords(text: str, limit: int = 35) -> list[str]:
    words = re.findall(r"[a-zA-Z][a-zA-Z+#.-]{2,}", text.lower())
    stop_words = {
        "and", "the", "for", "with", "you", "our", "are", "will", "this", "that", "from",
        "have", "has", "your", "job", "role", "candidate", "work", "team", "using", "into",
    }
    freq: dict[str, int] = {}
    for word in words:
        if word not in stop_words:
            freq[word] = freq.get(word, 0) + 1
    return [word for word, _ in sorted(freq.items(), key=lambda item: item[1], reverse=True)[:limit]]


def analyze_job_description(description: str) -> dict:
    return {
        "skills": extract_skills(description),
        "keywords": extract_keywords(description),
    }


def _extract_section(text: str, section: str) -> str:
    headers = "|".join(re.escape(header) for header in SECTION_HEADERS[section])
    pattern = rf"(?is)({headers})\s*[:\n-]*(.*?)(education|projects|experience|certifications|skills|summary|$)"
    match = re.search(pattern, text)
    return clean_text(match.group(2))[:1200] if match else ""
