from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class MerchantBase(BaseModel):
    business_name: str
    mcc_code: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class MerchantCreate(MerchantBase):
    pass

class MerchantResponse(MerchantBase):
    merchant_id: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
