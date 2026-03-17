from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TransactionBase(BaseModel):
    transaction_id: str
    customer_id: str
    merchant_id: str
    amount: float
    payment_method: str

class TransactionCreate(TransactionBase):
    pass

class RewardResponse(BaseModel):
    reward_id: str
    transaction_id: str
    campaign_id: str
    discount_amount: float
    message: str

class TransactionProcessResponse(BaseModel):
    transaction_id: str
    status: str
    reward: Optional[RewardResponse] = None
