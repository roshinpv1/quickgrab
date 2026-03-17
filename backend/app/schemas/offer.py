from pydantic import BaseModel
from typing import List, Optional

class PersonalizedOfferRequest(BaseModel):
    customer_id: str
    payment_method: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class PersonalizedOfferResponse(BaseModel):
    campaign_id: str
    campaign_name: str
    score: float
    description: str
    discount_type: str
    discount_value: float
    distance_km: Optional[float] = None
    is_within_geofence: Optional[bool] = None
    campaign_lat: Optional[float] = None
    campaign_lng: Optional[float] = None
    product_category: Optional[str] = None
    channel: Optional[str] = None

class CustomerEmbedRequest(BaseModel):
    customer_id: str
    summary_text: str
    metadata_dict: dict = {}


class ClaimOfferRequest(BaseModel):
    customer_id: str
    campaign_id: str
    amount: float = 500.0  # default simulated purchase amount
    payment_method: str = "ALL"

class ClaimOfferResponse(BaseModel):
    success: bool
    message: str
    campaign_name: str
    discount_type: str
    discount_value: float
    discount_amount: float
    reward_id: Optional[str] = None
    transaction_id: Optional[str] = None
    remaining_budget: Optional[float] = None

