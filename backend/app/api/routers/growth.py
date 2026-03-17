from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.sqlite import get_db
from app.models.sqlite import Campaign
from app.schemas.growth import CampaignUplift, MerchantGrowthScoreResponse
from app.services.growth_engine import growth_engine

router = APIRouter(prefix="/growth", tags=["Growth Intelligence"])

@router.get("/merchant/{merchant_id}", response_model=MerchantGrowthScoreResponse)
def get_merchant_growth_score(merchant_id: str, db: Session = Depends(get_db)):
    """FR-G2: Growth Score Retrieval"""
    score_data = growth_engine.calculate_merchant_growth_score(db, merchant_id)
    
    return MerchantGrowthScoreResponse(
        merchant_id=merchant_id,
        **score_data
    )

@router.get("/campaign/{campaign_id}", response_model=CampaignUplift)
def get_campaign_uplift(campaign_id: str, db: Session = Depends(get_db)):
    """FR-G1: Incremental Uplift Calculation per Campaign"""
    campaign = db.query(Campaign).filter(Campaign.campaign_id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    metrics = growth_engine.calculate_campaign_uplift(db, campaign)
    
    return CampaignUplift(
        campaign_id=campaign_id,
        baseline_spend=metrics["baseline_avg_spend"],
        campaign_spend=metrics["campaign_total_spend"],
        incremental_lift=metrics["incremental_lift"]
    )
