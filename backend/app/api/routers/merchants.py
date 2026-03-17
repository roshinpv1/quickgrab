from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.schemas.merchant import MerchantCreate, MerchantResponse
from app.models.sqlite import Merchant
from app.db.sqlite import get_db

router = APIRouter(prefix="/merchants", tags=["Merchants"])

@router.post("/", response_model=MerchantResponse, status_code=status.HTTP_201_CREATED)
def register_merchant(merchant_in: MerchantCreate, db: Session = Depends(get_db)):
    """FR-M1: Merchant Registration"""
    # Basic MCC validation (expecting 4 digits for POC)
    if not merchant_in.mcc_code.isdigit() or len(merchant_in.mcc_code) != 4:
        raise HTTPException(status_code=400, detail="Invalid MCC code format. Must be 4 digits.")

    db_merchant = Merchant(**merchant_in.model_dump())
    db.add(db_merchant)
    db.commit()
    db.refresh(db_merchant)
    return db_merchant

@router.get("/{merchant_id}", response_model=MerchantResponse)
def get_merchant(merchant_id: str, db: Session = Depends(get_db)):
    """FR-M2: Merchant Retrieval"""
    db_merchant = db.query(Merchant).filter(Merchant.merchant_id == merchant_id).first()
    if not db_merchant:
        raise HTTPException(status_code=404, detail="Merchant not found")
    return db_merchant
