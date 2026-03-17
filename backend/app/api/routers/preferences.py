from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.sqlite import get_db
from app.models.sqlite import CustomerPreference
from app.schemas.customer_preference import (
    CustomerPreferenceCreate,
    CustomerPreferenceUpdate,
    CustomerPreferenceResponse,
)

router = APIRouter(prefix="/preferences", tags=["Customer Preferences"])


@router.post("/", response_model=CustomerPreferenceResponse)
def upsert_preference(pref_in: CustomerPreferenceCreate, db: Session = Depends(get_db)):
    """Create or update customer preferences (upsert by customer_id)."""
    existing = (
        db.query(CustomerPreference)
        .filter(CustomerPreference.customer_id == pref_in.customer_id)
        .first()
    )

    if existing:
        update_data = pref_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(existing, key, value)
        db.commit()
        db.refresh(existing)
        return existing

    new_pref = CustomerPreference(**pref_in.model_dump())
    db.add(new_pref)
    db.commit()
    db.refresh(new_pref)
    return new_pref


@router.get("/{customer_id}", response_model=CustomerPreferenceResponse)
def get_preference(customer_id: str, db: Session = Depends(get_db)):
    """Retrieve customer preferences by customer_id."""
    pref = (
        db.query(CustomerPreference)
        .filter(CustomerPreference.customer_id == customer_id)
        .first()
    )
    if not pref:
        raise HTTPException(status_code=404, detail="Customer preferences not found")
    return pref
