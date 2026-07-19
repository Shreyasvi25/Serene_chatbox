from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel
from database import get_db
from models import Message, Session, CrisisEvent
from services.claude_service import stream_claude_response, infer_mood_score
from services.crisis_detector import detect_crisis
from services.auth_utils import get_current_user_id
import uuid, json, asyncio

router = APIRouter(prefix="/chat", tags=["chat"])

class NewSession(BaseModel):
    title: str = "New session"

class MessagePayload(BaseModel):
    session_id: str
    content: str

@router.post("/session")
def create_session(
    payload: NewSession,
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    session = Session(id=str(uuid.uuid4()), user_id=user_id, title=payload.title)
    db.add(session)
    db.commit()
    db.refresh(session)
    return {"id": session.id, "title": session.title, "started_at": session.started_at}

@router.get("/sessions")
def list_sessions(
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    sessions = db.query(Session).filter(Session.user_id == user_id).order_by(Session.started_at.desc()).all()
    return [{"id": s.id, "title": s.title, "started_at": s.started_at} for s in sessions]

@router.get("/session/{session_id}/messages")
def get_messages(
    session_id: str,
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    session = db.query(Session).filter(Session.id == session_id, Session.user_id == user_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at).all()
    return [{"id": m.id, "role": m.role, "content": m.content, "created_at": m.created_at} for m in messages]

@router.post("/message")
async def send_message(
    payload: MessagePayload,
    db: DBSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    session = db.query(Session).filter(Session.id == payload.session_id, Session.user_id == user_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Save user message
    user_msg = Message(
        id=str(uuid.uuid4()),
        session_id=payload.session_id,
        role="user",
        content=payload.content
    )
    db.add(user_msg)
    db.commit()

    # Crisis detection
    crisis = await detect_crisis(payload.content)
    if crisis["is_crisis"]:
        event = CrisisEvent(
            id=str(uuid.uuid4()),
            user_id=user_id,
            message_id=user_msg.id,
            risk_level=crisis["risk_level"]
        )
        db.add(event)
        db.commit()

    # Mood score (async, non-blocking)
    mood_score = await infer_mood_score(payload.content)
    user_msg.mood_score = mood_score
    db.commit()

    # Build conversation history
    history_rows = db.query(Message).filter(
        Message.session_id == payload.session_id
    ).order_by(Message.created_at).all()
    history = [{"role": m.role, "content": m.content} for m in history_rows[:-1]]  # exclude current

    # Stream response
    assistant_msg_id = str(uuid.uuid4())

    async def generate():
        full_response = ""

        # If crisis detected, prepend crisis data as first SSE event
        if crisis["is_crisis"]:
            crisis_data = json.dumps({"type": "crisis", "data": crisis})
            yield f"data: {crisis_data}\n\n"

        # Stream Claude tokens
        async for chunk in stream_claude_response(payload.content, history):
            full_response += chunk
            token_data = json.dumps({"type": "token", "data": chunk})
            yield f"data: {token_data}\n\n"

        # Save assistant message to DB
        assistant_msg = Message(
            id=assistant_msg_id,
            session_id=payload.session_id,
            role="assistant",
            content=full_response
        )
        db.add(assistant_msg)
        db.commit()

        # Send done event
        done_data = json.dumps({"type": "done", "message_id": assistant_msg_id})
        yield f"data: {done_data}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
