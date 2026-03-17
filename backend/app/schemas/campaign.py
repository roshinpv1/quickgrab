from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class CampaignBase(BaseModel):
    merchant_id: str
    campaign_name: str
    discount_type: str  # PERCENTAGE / FIXED
    discount_value: float
    max_discount_per_txn: float
    budget_limit: float
    start_date: datetime
    end_date: datetime
    eligible_payment_methods: str
    description: str
    # --- Phase 4: Dynamic Targeting Attributes ---
    channel: Optional[str] = "Omnichannel"            # Online, In-Store, Omnichannel
    target_time_of_day: Optional[str] = "All Day"     # Morning, Afternoon, Evening, All Day
    target_days_of_week: Optional[str] = "All"        # Mon,Tue,... or All
    is_recurring: Optional[bool] = False
    recurrence_pattern: Optional[str] = None          # Daily, Weekly, Monthly
    product_category: Optional[str] = None            # e.g. Coffee, Apparel, Electronics
    min_transaction_amount: Optional[float] = 0.0
    # --- Geo-fencing ---
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    geo_radius_km: Optional[float] = 5.0

class CampaignCreate(CampaignBase):
    pass

class CampaignResponse(CampaignBase):
    campaign_id: str
    remaining_budget: float
    status: str

    model_config = ConfigDict(from_attributes=True)
