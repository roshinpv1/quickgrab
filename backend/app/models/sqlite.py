import uuid
from sqlalchemy import Column, String, Float, DateTime, Boolean, Text
from app.db.sqlite import Base
from datetime import datetime, timezone

def generate_uuid():
    return str(uuid.uuid4())

class Merchant(Base):
    __tablename__ = "merchants"

    merchant_id = Column(String, primary_key=True, default=generate_uuid, index=True)
    business_name = Column(String, index=True)
    mcc_code = Column(String)
    status = Column(String, default="ACTIVE")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Campaign(Base):
    __tablename__ = "campaigns"

    campaign_id = Column(String, primary_key=True, default=generate_uuid, index=True)
    merchant_id = Column(String, index=True)
    campaign_name = Column(String)
    discount_type = Column(String) # PERCENTAGE / FIXED
    discount_value = Column(Float)
    max_discount_per_txn = Column(Float)
    budget_limit = Column(Float)
    remaining_budget = Column(Float)
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    status = Column(String, default="DRAFT") # DRAFT, ACTIVE, EXPIRED, BUDGET_EXHAUSTED
    description = Column(String)
    eligible_payment_methods = Column(String)  # e.g. CREDIT,DEBIT,ALL
    # --- Phase 4: Dynamic Targeting Attributes ---
    channel = Column(String, default="Omnichannel")  # Online, In-Store, Omnichannel
    target_time_of_day = Column(String, default="All Day")  # Morning, Afternoon, Evening, All Day
    target_days_of_week = Column(String, default="All")  # Mon,Tue,... or All
    is_recurring = Column(Boolean, default=False)
    recurrence_pattern = Column(String, nullable=True)  # Daily, Weekly, Monthly
    product_category = Column(String, nullable=True)  # e.g. Coffee, Apparel, Electronics
    min_transaction_amount = Column(Float, default=0.0)
    # --- Geo-fencing ---
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    geo_radius_km = Column(Float, default=5.0)  # Default 5km geofence radius

class Transaction(Base):
    __tablename__ = "transactions"

    transaction_id = Column(String, primary_key=True, default=generate_uuid, index=True)
    customer_id = Column(String, index=True)
    merchant_id = Column(String, index=True)
    amount = Column(Float)
    payment_method = Column(String)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Reward(Base):
    __tablename__ = "rewards"

    reward_id = Column(String, primary_key=True, default=generate_uuid, index=True)
    transaction_id = Column(String, unique=True, index=True)
    campaign_id = Column(String, index=True)
    discount_amount = Column(Float)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class CustomerPreference(Base):
    __tablename__ = "customer_preferences"

    customer_id = Column(String, primary_key=True, index=True)
    display_name = Column(String, nullable=True)
    preferred_categories = Column(String, default="")  # Comma-separated: Coffee,Apparel,Electronics
    preferred_channels = Column(String, default="Omnichannel")  # Online, In-Store, Omnichannel
    preferred_time_of_day = Column(String, default="All Day")  # Morning, Afternoon, Evening, All Day
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    geo_radius_km = Column(Float, default=10.0)  # How far customer is willing to travel
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
