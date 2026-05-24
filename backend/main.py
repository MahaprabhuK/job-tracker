from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import Base, engine, get_db, Job
from pydantic import BaseModel
from typing import Optional
from matcher import score_match
import datetime

Base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class JobCreate(BaseModel):
    company: str
    role: str
    jd_text: Optional[str] = ""
    source: Optional[str] = ""
    applied_on: Optional[str] = ""
    current_status: Optional[str] = "applied"
    effort_minutes: Optional[int] = 0

class JobUpdate(BaseModel):
    current_status: Optional[str] = None
    effort_minutes: Optional[int] = None
    match_score: Optional[float] = None

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/jobs")
def create_job(job: JobCreate, db: Session = Depends(get_db)):
    db_job = Job(**job.model_dump())
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

@app.get("/api/jobs")
def get_jobs(db: Session = Depends(get_db)):
    return db.query(Job).order_by(Job.created_at.desc()).all()

@app.patch("/api/jobs/{job_id}")
def update_job(job_id: str, update: JobUpdate, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    for field, value in update.model_dump(exclude_none=True).items():
        setattr(job, field, value)
    db.commit()
    db.refresh(job)
    return job

@app.delete("/api/jobs/{job_id}")
def delete_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"deleted": job_id}

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    jobs = db.query(Job).all()
    total = len(jobs)
    by_status = {}
    for job in jobs:
        by_status[job.current_status] = by_status.get(job.current_status, 0) + 1
    avg_effort = sum(j.effort_minutes for j in jobs) / total if total else 0
    avg_match = sum(j.match_score for j in jobs) / total if total else 0
    return {
        "total": total,
        "by_status": by_status,
        "avg_effort_minutes": round(avg_effort, 1),
        "avg_match_score": round(avg_match, 2)
    }

@app.post("/api/match")
def match_resume(payload: dict, db: Session = Depends(get_db)):
    resume_text = payload.get("resume_text", "")
    job_id = payload.get("job_id", "")
    
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    result = score_match(resume_text, job.jd_text or "")
    
    job.match_score = result["score"]
    db.commit()
    
    return result