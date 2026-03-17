from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.schemas.campaign import CampaignCreate, CampaignResponse
from app.models.sqlite import Campaign, Merchant
from app.db.sqlite import get_db
from app.services.embedding_service import embedding_service
from datetime import datetime, timezone
from typing import List, Optional

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])

def _update_campaign_status(campaign: Campaign):
    """FR-C2: Campaign Status Management"""
    now = datetime.now(timezone.utc)
    if campaign.status == "DRAFT":
        return # keep as draft
    
    if now > campaign.end_date.replace(tzinfo=timezone.utc):
        campaign.status = "EXPIRED"
    elif campaign.remaining_budget <= 0:
        campaign.status = "BUDGET_EXHAUSTED"
    elif campaign.start_date.replace(tzinfo=timezone.utc) <= now <= campaign.end_date.replace(tzinfo=timezone.utc) and campaign.remaining_budget > 0:
         campaign.status = "ACTIVE"


@router.post("/", response_model=CampaignResponse, status_code=status.HTTP_201_CREATED)
def create_campaign(campaign_in: CampaignCreate, db: Session = Depends(get_db)):
    """FR-C1: Campaign Creation"""
    # Verify merchant exists
    merchant = db.query(Merchant).filter(Merchant.merchant_id == campaign_in.merchant_id).first()
    if not merchant:
        raise HTTPException(status_code=404, detail="Merchant not found")

    campaign_data = campaign_in.model_dump()
    # Initialize remaining budget
    campaign_data["remaining_budget"] = campaign_data["budget_limit"]
    campaign_data["status"] = "ACTIVE" # Defaulting to active if within dates for simplicity in POC

    db_campaign = Campaign(**campaign_data)
    
    # Run status check immediately
    _update_campaign_status(db_campaign)

    db.add(db_campaign)
    db.commit()
    db.refresh(db_campaign)

    # Embed and store in LanceDB
    metadata = {
        "merchant_id": db_campaign.merchant_id,
        "discount_type": db_campaign.discount_type,
        "eligible_payment_methods": db_campaign.eligible_payment_methods,
        "channel": db_campaign.channel or "Omnichannel",
        "target_time_of_day": db_campaign.target_time_of_day or "All Day",
        "target_days_of_week": db_campaign.target_days_of_week or "All",
        "is_recurring": str(db_campaign.is_recurring),
        "product_category": db_campaign.product_category or "",
    }
    # Enrich description text with targeting context for smarter vector matching
    rich_description = (
        f"{db_campaign.campaign_name}: {db_campaign.description}. "
        f"Channel: {metadata['channel']}. "
        f"Best time: {metadata['target_time_of_day']}. "
        f"Product category: {metadata['product_category']}."
    )
    embedding_service.store_campaign_embedding(
        campaign_id=db_campaign.campaign_id,
        description_text=rich_description,
        metadata_dict=metadata
    )

    return db_campaign

@router.get("/", response_model=List[CampaignResponse])
def get_campaigns(status: Optional[str] = None, payment_method: Optional[str] = None, db: Session = Depends(get_db)):
    """FR-C3: Campaign Retrieval"""
    query = db.query(Campaign)

    # Update statuses before returning to ensure correctness
    all_campaigns = query.all()
    for c in all_campaigns:
        old_status = c.status
        _update_campaign_status(c)
        if c.status != old_status:
            db.commit()

    if status:
        query = query.filter(Campaign.status == status)
    if payment_method:
        query = query.filter(Campaign.eligible_payment_methods.like(f"%{payment_method}%"))
        
    return query.all()

from pydantic import BaseModel
class GenerateCopyRequest(BaseModel):
    merchant_name: str
    discount_details: str
    target_audience: str
    campaign_goal: str
    tone: Optional[str] = "Professional"
    creative_angle: Optional[str] = "Standard"

from app.services.ai_copy_service import ai_copy_service

@router.post("/generate-copy")
async def generate_campaign_copy(request: GenerateCopyRequest):
    """FR-AI1: Generate Campaign Copy"""
    result = await ai_copy_service.generate_campaign_copy(
        merchant_name=request.merchant_name,
        discount_details=request.discount_details,
        target_audience=request.target_audience,
        campaign_goal=request.campaign_goal,
        tone=request.tone,
        creative_angle=request.creative_angle
    )
    if "error" in result:
        raise HTTPException(status_code=500, detail=result)
    return result

