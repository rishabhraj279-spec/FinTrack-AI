
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from pydantic import BaseModel
from typing import Generator

# Database configuration
DATABASE_URL = "sqlite:///./fintrack.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


# Database transaction table
class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    date = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    type = Column(String, nullable=False)
# Database savings goals table
class SavingsGoal(Base):
    __tablename__ = "savings_goals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    target_amount = Column(Float, nullable=False)
    saved_amount = Column(Float, nullable=False, default=0)
    deadline = Column(String, nullable=False)

# Create database tables
Base.metadata.create_all(bind=engine)


# API input format
class TransactionCreate(BaseModel):
    name: str
    category: str
    date: str
    amount: float
    type: str
    
class SavingsGoalCreate(BaseModel):
    name: str
    target_amount: float
    saved_amount: float = 0
    deadline: str


# Create FastAPI application
app = FastAPI(
    title="FinTrack AI API",
    description="Smart Personal Finance Manager",
    version="1.0.0"
)


# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "https://fintrack-ai-pink.vercel.app",
    "https://fintrack-ai-pink-git-main-rishabhraj279-spec.vercel.app",
    "https://localhost",
    "capacitor://localhost"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database session
def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def home():
    return {
        "message": "Welcome to FinTrack AI Backend!",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "FinTrack AI"
    }


# Get all transactions
@app.get("/transactions")
def get_transactions(db: Session = Depends(get_db)):
    return db.query(Transaction).order_by(Transaction.id.desc()).all()


# Add a new transaction
@app.post("/transactions")
def add_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    if transaction.amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Amount must be greater than zero"
        )

    if transaction.type not in ["income", "expense"]:
        raise HTTPException(
            status_code=400,
            detail="Type must be income or expense"
        )

    new_transaction = Transaction(**transaction.model_dump())

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction


# Delete a transaction
@app.delete("/transactions/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    db.delete(transaction)
    db.commit()

    return {"message": "Transaction deleted successfully"}

# Update a transaction
@app.put("/transactions/{transaction_id}")
def update_transaction(
    transaction_id: int,
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    existing_transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if not existing_transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    if transaction.amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Amount must be greater than zero"
        )

    if transaction.type not in ["income", "expense"]:
        raise HTTPException(
            status_code=400,
            detail="Type must be income or expense"
        )

    existing_transaction.name = transaction.name
    existing_transaction.category = transaction.category
    existing_transaction.amount = transaction.amount
    existing_transaction.date = transaction.date
    existing_transaction.type = transaction.type

    db.commit()
    db.refresh(existing_transaction)

    return existing_transaction
# Get all savings goals
@app.get("/savings-goals")
def get_savings_goals(db: Session = Depends(get_db)):
    return db.query(SavingsGoal).all()


# Add a new savings goal
@app.post("/savings-goals")
def add_savings_goal(
    goal: SavingsGoalCreate,
    db: Session = Depends(get_db)
):
    if goal.target_amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Target amount must be greater than zero"
        )

    new_goal = SavingsGoal(**goal.model_dump())
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    return new_goal


# Delete a savings goal
@app.delete("/savings-goals/{goal_id}")
def delete_savings_goal(
    goal_id: int,
    db: Session = Depends(get_db)
):
    goal = db.query(SavingsGoal).filter(
        SavingsGoal.id == goal_id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found"
        )

    db.delete(goal)
    db.commit()

    return {"message": "Savings goal deleted successfully"}

# Update a savings goal
@app.put("/savings-goals/{goal_id}")
def update_savings_goal(
    goal_id: int,
    goal: SavingsGoalCreate,
    db: Session = Depends(get_db)
):
    existing_goal = db.query(SavingsGoal).filter(
        SavingsGoal.id == goal_id
    ).first()

    if not existing_goal:
        raise HTTPException(
            status_code=404,
            detail="Savings goal not found"
        )

    if goal.target_amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Target amount must be greater than zero"
        )

    if goal.saved_amount < 0 or goal.saved_amount > goal.target_amount:
        raise HTTPException(
            status_code=400,
            detail="Saved amount must be between zero and target amount"
        )

    existing_goal.name = goal.name
    existing_goal.target_amount = goal.target_amount
    existing_goal.saved_amount = goal.saved_amount
    existing_goal.deadline = goal.deadline

    db.commit()
    db.refresh(existing_goal)

    return existing_goal
