import json
import math
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.sqlite import get_db
from app.models.sqlite import Campaign, CustomerPreference, Transaction, Reward, Merchant
from app.schemas.offer import (
    PersonalizedOfferRequest, PersonalizedOfferResponse, CustomerEmbedRequest,
    ClaimOfferRequest, ClaimOfferResponse,
)
from app.services.embedding_service import embedding_service
from app.api.routers.campaigns import _update_campaign_status
from typing import List

router = APIRouter(prefix="/customers", tags=["Customer Intelligence"])


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance between two lat/lng points in km."""
    R = 6371.0  # Earth radius in kilometres
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


@router.post("/embed")
def embed_customer_profile(request: CustomerEmbedRequest):
    """FR-CUST1: Customer Embedding Generation (On-Demand for POC)"""
    embedding_service.store_customer_embedding(
        customer_id=request.customer_id,
        summary_text=request.summary_text,
        metadata_dict=request.metadata_dict,
    )
    return {"status": "success", "customer_id": request.customer_id}


@router.post("/offers/personalized", response_model=List[PersonalizedOfferResponse])
def get_personalized_offers(request: PersonalizedOfferRequest, db: Session = Depends(get_db)):
    """FR-CUST2: Hyper-Personalized Offer Retrieval with geo-fencing."""

    # 0. Load customer preferences (optional enhancement)
    customer_pref = (
        db.query(CustomerPreference)
        .filter(CustomerPreference.customer_id == request.customer_id)
        .first()
    )

    # Use request-level coords first, fall back to saved preferences
    cust_lat = request.latitude or (customer_pref.latitude if customer_pref else None)
    cust_lng = request.longitude or (customer_pref.longitude if customer_pref else None)
    cust_radius = customer_pref.geo_radius_km if customer_pref else 50.0  # generous default

    # Preference data for scoring
    pref_categories = set()
    pref_channel = "Omnichannel"
    pref_time = "All Day"
    if customer_pref:
        pref_categories = {c.strip().lower() for c in (customer_pref.preferred_categories or "").split(",") if c.strip()}
        pref_channel = customer_pref.preferred_channels or "Omnichannel"
        pref_time = customer_pref.preferred_time_of_day or "All Day"

    # 1. Retrieve customer vector
    customer_vector = embedding_service.get_customer_vector(request.customer_id)
    if not customer_vector:
        raise HTTPException(status_code=404, detail="Customer embedding not found. Please set your preferences first.")

    # 2. Get active campaigns from DB that match the payment method — refresh statuses
    all_campaigns = db.query(Campaign).all()
    for c in all_campaigns:
        old_status = c.status
        _update_campaign_status(c)
        if c.status != old_status:
            db.commit()

    active_campaigns = db.query(Campaign).filter(
        Campaign.status == "ACTIVE",
        Campaign.eligible_payment_methods.like(f"%{request.payment_method}%"),
    ).all()

    if not active_campaigns:
        return []

    valid_campaign_ids = {c.campaign_id: c for c in active_campaigns}

    # 3. Vector Search via LanceDB
    search_results = embedding_service.search_campaigns_by_customer_vector(customer_vector, limit=50)

    ranked_offers = []
    for hit in search_results:
        cid = hit["campaign_id"]
        if cid not in valid_campaign_ids:
            continue

        campaign = valid_campaign_ids[cid]

        # --- Geo-distance calculation ---
        distance_km = None
        is_within_geofence = None
        if cust_lat is not None and cust_lng is not None:
            camp_lat = campaign.latitude
            camp_lng = campaign.longitude
            if camp_lat is not None and camp_lng is not None:
                distance_km = round(_haversine_km(cust_lat, cust_lng, camp_lat, camp_lng), 2)
                fence_radius = min(cust_radius, campaign.geo_radius_km or 50.0)
                is_within_geofence = distance_km <= fence_radius

        # --- Preference matching bonuses ---
        category_bonus = 0.0
        if pref_categories and campaign.product_category:
            if campaign.product_category.strip().lower() in pref_categories:
                category_bonus = 0.20

        channel_bonus = 0.0
        if pref_channel != "Omnichannel" and campaign.channel:
            if campaign.channel == pref_channel or campaign.channel == "Omnichannel":
                channel_bonus = 0.05

        time_bonus = 0.0
        if pref_time != "All Day" and campaign.target_time_of_day:
            if campaign.target_time_of_day == pref_time or campaign.target_time_of_day == "All Day":
                time_bonus = 0.05

        # --- Geo-distance scoring (heavy weight) ---
        geo_score = 0.0
        if distance_km is not None:
            if is_within_geofence:
                # Closer = much higher score. Max 0.25 at 0 km, smooth decay to 0.05 at fence edge
                proximity_factor = 1.0 - (distance_km / max(cust_radius, 1.0))
                geo_score = 0.05 + 0.20 * max(0.0, proximity_factor)
            else:
                # Penalty for being outside geofence — pushes far offers down
                geo_score = -0.15

        # --- Core similarity scoring ---
        distance_score = hit.get("_distance", 1.0)
        similarity = 1.0 / (1.0 + distance_score)

        budget_weight = min(1.0, campaign.remaining_budget / (campaign.budget_limit or 1))

        # Weighted final score (distance is now a primary signal)
        final_score = (
            similarity * 0.30
            + budget_weight * 0.05
            + category_bonus
            + channel_bonus
            + time_bonus
            + geo_score
        )
        final_score = max(0.0, final_score)  # Floor at 0

        ranked_offers.append({
            "campaign": campaign,
            "score": final_score,
            "distance_km": distance_km,
            "is_within_geofence": is_within_geofence,
        })

    # Sort descending by score
    ranked_offers.sort(key=lambda x: x["score"], reverse=True)

    # Convert to response
    response = []
    for item in ranked_offers:
        c = item["campaign"]
        response.append(
            PersonalizedOfferResponse(
                campaign_id=c.campaign_id,
                campaign_name=c.campaign_name,
                score=round(item["score"], 4),
                description=c.description,
                discount_type=c.discount_type,
                discount_value=c.discount_value,
                distance_km=item["distance_km"],
                is_within_geofence=item["is_within_geofence"],
                campaign_lat=c.latitude,
                campaign_lng=c.longitude,
                product_category=c.product_category,
                channel=c.channel,
            )
        )

    return response


@router.post("/offers/claim", response_model=ClaimOfferResponse)
def claim_offer(req: ClaimOfferRequest, db: Session = Depends(get_db)):
    """Claim a personalized offer — creates a transaction + reward."""

    campaign = db.query(Campaign).filter(Campaign.campaign_id == req.campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    _update_campaign_status(campaign)
    if campaign.status != "ACTIVE":
        return ClaimOfferResponse(
            success=False,
            message=f"Campaign is no longer active (status: {campaign.status}).",
            campaign_name=campaign.campaign_name,
            discount_type=campaign.discount_type,
            discount_value=campaign.discount_value,
            discount_amount=0,
        )

    if campaign.remaining_budget <= 0:
        return ClaimOfferResponse(
            success=False,
            message="Campaign budget has been exhausted.",
            campaign_name=campaign.campaign_name,
            discount_type=campaign.discount_type,
            discount_value=campaign.discount_value,
            discount_amount=0,
        )

    # Calculate discount
    amount = req.amount
    if campaign.discount_type == "PERCENTAGE":
        raw_discount = amount * (campaign.discount_value / 100.0)
        discount = min(raw_discount, campaign.max_discount_per_txn)
    else:
        discount = min(campaign.discount_value, amount)

    actual_discount = round(min(discount, campaign.remaining_budget), 2)

    # Create transaction
    txn_id = str(uuid.uuid4())
    new_txn = Transaction(
        transaction_id=txn_id,
        customer_id=req.customer_id,
        merchant_id=campaign.merchant_id,
        amount=amount,
        payment_method=req.payment_method,
    )
    db.add(new_txn)

    # Create reward
    new_reward = Reward(
        transaction_id=txn_id,
        campaign_id=campaign.campaign_id,
        discount_amount=actual_discount,
    )
    db.add(new_reward)

    # Deduct budget
    campaign.remaining_budget -= actual_discount
    _update_campaign_status(campaign)

    db.commit()
    db.refresh(new_reward)

    # Get merchant name for the message
    merchant = db.query(Merchant).filter(Merchant.merchant_id == campaign.merchant_id).first()
    merchant_name = merchant.business_name if merchant else "the merchant"

    return ClaimOfferResponse(
        success=True,
        message=f"🎉 You saved ₹{actual_discount:.0f} at {merchant_name}!",
        campaign_name=campaign.campaign_name,
        discount_type=campaign.discount_type,
        discount_value=campaign.discount_value,
        discount_amount=actual_discount,
        reward_id=new_reward.reward_id,
        transaction_id=txn_id,
        remaining_budget=round(campaign.remaining_budget, 2),
    )
