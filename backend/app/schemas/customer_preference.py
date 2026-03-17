from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class CustomerPreferenceBase(BaseModel):
    customer_id: str
    display_name: Optional[str] = None
    preferred_categories: Optional[str] = ""  # Comma-separated
    preferred_channels: Optional[str] = "Omnichannel"
    preferred_time_of_day: Optional[str] = "All Day"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    geo_radius_km: Optional[float] = 10.0


class CustomerPreferenceCreate(CustomerPreferenceBase):
    pass


class CustomerPreferenceUpdate(BaseModel):
    display_name: Optional[str] = None
    preferred_categories: Optional[str] = None
    preferred_channels: Optional[str] = None
    preferred_time_of_day: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    geo_radius_km: Optional[float] = None


class CustomerPreferenceResponse(CustomerPreferenceBase):
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
