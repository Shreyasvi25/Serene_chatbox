from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DBSession
from sqlalchemy import func
from pydantic import BaseModel
from typing import Optional
from database import get_db
from models import MoodLog, Message
from services.auth_utils import get_current_user_id
import uuid
from datetime import datetime, timedelta

router = APIRouter(prefix="/mood", tags=["mood"])

class MoodPayload(BaseModel):
    score: int          # 1–10
    note: Optional[str] = None

@router.post("/log")
def log_mood(
    payload: MoodPayload,
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    if not 1 <= payload.score <= 10:
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail="Score must be between 1 and 10")

    log = MoodLog(
        id=str(uuid.uuid4()),
        user_id=user_id,
        score=payload.score,
        note=payload.note
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {"id": log.id, "score": log.score, "logged_at": log.logged_at}

@router.get("/history")
def mood_history(
    days: int = 30,
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    since = datetime.utcnow() - timedelta(days=days)
    logs = db.query(MoodLog).filter(
        MoodLog.user_id == user_id,
        MoodLog.logged_at >= since
    ).order_by(MoodLog.logged_at).all()

    return [
        {
            "id": l.id,
            "score": l.score,
            "ai_score": l.ai_score,
            "note": l.note,
            "logged_at": l.logged_at
        }
        for l in logs
    ]

@router.get("/summary")
def mood_summary(
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    since = datetime.utcnow() - timedelta(days=7)
    logs = db.query(MoodLog).filter(
        MoodLog.user_id == user_id,
        MoodLog.logged_at >= since
    ).all()

    if not logs:
        return {"average": None, "trend": "no data", "count": 0}

    scores = [l.score for l in logs]
    avg = sum(scores) / len(scores)

    # Simple trend: compare first half vs second half
    mid = len(scores) // 2
    if mid > 0:
        first_half = sum(scores[:mid]) / mid
        second_half = sum(scores[mid:]) / (len(scores) - mid)
        trend = "improving" if second_half > first_half else "declining" if second_half < first_half else "stable"
    else:
        trend = "stable"

    return {"average": round(avg, 1), "trend": trend, "count": len(logs)}
