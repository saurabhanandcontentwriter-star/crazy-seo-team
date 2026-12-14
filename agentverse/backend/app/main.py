import os
from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy import select
from jose import JWTError
from pydantic import BaseModel, EmailStr, Field
from .db import Base, engine, get_db
from .models import User, Task, Approval
from .security import hash_password, verify_password, issue_token, parse_token
from .agents import AGENTS, run_agent

Base.metadata.create_all(bind=engine)
app = FastAPI(title="AgentVerse AI API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=[os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")], allow_credentials=True, allow_methods=["GET","POST"], allow_headers=["Authorization","Content-Type"])
auth = HTTPBearer()

class Register(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)
class Login(BaseModel):
    email: EmailStr
    password: str
class TaskInput(BaseModel):
    agent_id: str
    prompt: str = Field(min_length=3, max_length=6000)
class ApprovalInput(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    proposed_change: str = Field(min_length=3, max_length=10000)
class ReviewInput(BaseModel):
    decision: str

def current_user(credentials: HTTPAuthorizationCredentials = Depends(auth), db: Session = Depends(get_db)):
    try:
        uid = parse_token(credentials.credentials)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    user = db.get(User, uid)
    if not user:
        raise HTTPException(status_code=401, detail="Account not found")
    return user

@app.get("/health")
def health():
    return {"status":"ok","service":"agentverse-api"}

@app.post("/api/auth/register")
def register(data: Register, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(name=data.name, email=email, password_hash=hash_password(data.password))
    db.add(user); db.commit(); db.refresh(user)
    return {"access_token":issue_token(user.id),"token_type":"bearer","user":{"id":user.id,"name":user.name,"email":user.email}}

@app.post("/api/auth/login")
def login(data: Login, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return {"access_token":issue_token(user.id),"token_type":"bearer","user":{"id":user.id,"name":user.name,"email":user.email}}

@app.get("/api/auth/me")
def me(user: User = Depends(current_user)):
    return {"id":user.id,"name":user.name,"email":user.email}

@app.get("/api/agents")
def agents(user: User = Depends(current_user)):
    return AGENTS

@app.post("/api/tasks")
def create_task(data: TaskInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    try:
        result, mode = run_agent(data.agent_id, data.prompt)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    task = Task(user_id=user.id, agent_id=data.agent_id, prompt=data.prompt, status="completed", result=result)
    db.add(task); db.commit(); db.refresh(task)
    return {"id":task.id,"agent_id":task.agent_id,"prompt":task.prompt,"status":task.status,"result":task.result,"mode":mode}

@app.get("/api/tasks")
def tasks(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Task).where(Task.user_id == user.id).order_by(Task.created_at.desc()).limit(100)).all()
    return [{"id":x.id,"agent_id":x.agent_id,"prompt":x.prompt,"status":x.status,"result":x.result} for x in rows]

@app.post("/api/approvals")
def add_approval(data: ApprovalInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = Approval(user_id=user.id, title=data.title, proposed_change=data.proposed_change)
    db.add(row); db.commit(); db.refresh(row)
    return {"id":row.id,"title":row.title,"proposed_change":row.proposed_change,"status":row.status}

@app.get("/api/approvals")
def approvals(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Approval).where(Approval.user_id == user.id).order_by(Approval.created_at.desc())).all()
    return [{"id":x.id,"title":x.title,"proposed_change":x.proposed_change,"status":x.status} for x in rows]

@app.post("/api/approvals/{approval_id}/review")
def review(approval_id: int, data: ReviewInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if data.decision not in ("approved","rejected"):
        raise HTTPException(status_code=400, detail="Decision must be approved or rejected")
    row = db.scalar(select(Approval).where(Approval.id == approval_id, Approval.user_id == user.id))
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    if row.status != "pending":
        raise HTTPException(status_code=409, detail="Approval already reviewed")
    row.status = data.decision
    db.commit()
    return {"id":row.id,"status":row.status}
