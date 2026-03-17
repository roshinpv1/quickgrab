from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.sqlite import get_db
from app.schemas.transaction import TransactionCreate, TransactionProcessResponse, RewardResponse
from app.services.reward_engine import reward_engine
import time

router = APIRouter(prefix="/transactions", tags=["Transactions & Rewards"])

@router.post("/", response_model=TransactionProcessResponse)
def ingest_transaction(transaction_in: TransactionCreate, db: Session = Depends(get_db)):
    """FR-T1 & FR-R1: Transaction Ingestion and Reward Calculation"""
    
    start_time = time.time()
    
    txn, reward = reward_engine.process_transaction(db, transaction_in.model_dump())
    
    process_time_ms = (time.time() - start_time) * 1000.0

    response = TransactionProcessResponse(
        transaction_id=txn.transaction_id,
        status="processed"
    )

    if reward:
         response.reward = RewardResponse(
             reward_id=reward.reward_id,
             transaction_id=reward.transaction_id,
             campaign_id=reward.campaign_id,
             discount_amount=reward.discount_amount,
             message=f"Reward calculated in {process_time_ms:.2f}ms"
         )
         
    # Check NFR for reward calculation < 200ms
    # print(f"Calculation took {process_time_ms:.2f} ms")

    return response
