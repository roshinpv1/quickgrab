from pydantic import BaseModel

class CampaignUplift(BaseModel):
    campaign_id: str
    baseline_spend: float
    campaign_spend: float
    incremental_lift: float

class MerchantGrowthScoreResponse(BaseModel):
    merchant_id: str
    growth_score: float
    revenue_uplift_pct: float
    repeat_visit_increase_pct: float
    budget_efficiency_pct: float
    details: str
