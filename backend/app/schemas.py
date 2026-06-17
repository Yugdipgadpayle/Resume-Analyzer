from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ResumeOut(BaseModel):
    id: int
    file_url: str
    original_filename: str
    extracted_data: dict
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class JobDescriptionCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    description: str = Field(min_length=30)


class JobDescriptionOut(BaseModel):
    id: int
    title: str
    description: str
    extracted_keywords: dict
    created_at: datetime

    model_config = {"from_attributes": True}


class AnalyzeRequest(BaseModel):
    resume_id: int
    jd_id: int


class ATSReportOut(BaseModel):
    id: int
    resume_id: int
    jd_id: int
    ats_score: float
    skills_score: float
    keyword_score: float
    experience_score: float
    education_score: float
    missing_keywords: list[str]
    matched_skills: list[str]
    strength_areas: list[str]
    weak_areas: list[str]
    recommendations: str
    created_at: datetime

    model_config = {"from_attributes": True}


class CoverLetterRequest(BaseModel):
    resume_id: int
    jd_id: int


class CoverLetterOut(BaseModel):
    id: int
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardStats(BaseModel):
    total_analyses: int
    total_resumes: int
    average_ats_score: float
    recent_reports: list[ATSReportOut]
    score_trend: list[dict]
    skill_trends: list[dict]
