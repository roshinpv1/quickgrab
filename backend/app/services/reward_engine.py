from sqlalchemy.orm import Session
from app.models.sqlite import Campaign, Transaction, Reward
from fastapi import HTTPException
from app.api.routers.campaigns import _update_campaign_status

class RewardEngine:
    def process_transaction(self, db: Session, transaction_data: dict) -> tuple[Transaction, Reward | None]:
        # 1. Idempotency Check (FR-R3)
        existing_txn = db.query(Transaction).filter(Transaction.transaction_id == transaction_data["transaction_id"]).first()
        if existing_txn:
             existing_reward = db.query(Reward).filter(Reward.transaction_id == transaction_data["transaction_id"]).first()
             return existing_txn, existing_reward # Return early if already processed

        # Record transaction
        new_txn = Transaction(**transaction_data)
        db.add(new_txn)

        # 2. Find eligible active campaign for this merchant
        active_campaigns = db.query(Campaign).filter(
             Campaign.merchant_id == new_txn.merchant_id,
        ).all()

        eligible_campaign = None
        for camp in active_campaigns:
             _update_campaign_status(camp)
             
             # Match eligibility criteria
             if camp.status == "ACTIVE" and new_txn.payment_method in camp.eligible_payment_methods:
                 if camp.remaining_budget > 0:
                     eligible_campaign = camp
                     break # Pick first matching active campaign

        if not eligible_campaign:
             # Just commit transaction natively
             db.commit()
             db.refresh(new_txn)
             return new_txn, None

        # 3. Calculate Reward (FR-R1)
        discount = 0.0
        if eligible_campaign.discount_type == "PERCENTAGE":
             raw_discount = new_txn.amount * (eligible_campaign.discount_value / 100.0)
             discount = min(raw_discount, eligible_campaign.max_discount_per_txn)
        elif eligible_campaign.discount_type == "FIXED":
             discount = min(eligible_campaign.discount_value, new_txn.amount)

        # 4. Budget Deduction (FR-R2)
        # Prevent overdrawing the budget
        actual_discount = min(discount, eligible_campaign.remaining_budget)
        
        if actual_discount > 0:
             eligible_campaign.remaining_budget -= actual_discount
             # Re-evaluate status immediately after deduction
             _update_campaign_status(eligible_campaign)
             
             new_reward = Reward(
                 transaction_id=new_txn.transaction_id,
                 campaign_id=eligible_campaign.campaign_id,
                 discount_amount=actual_discount
             )
             db.add(new_reward)

             # Commit atomically
             db.commit()
             db.refresh(new_txn)
             db.refresh(new_reward)
             
             return new_txn, new_reward
        
        # Fallback commit mapping
        db.commit()
        db.refresh(new_txn)
        return new_txn, None

reward_engine = RewardEngine()
