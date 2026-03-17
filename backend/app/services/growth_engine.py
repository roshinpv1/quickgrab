from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.sqlite import Campaign, Transaction, Reward
from datetime import datetime, timezone

class GrowthEngine:
    def calculate_campaign_uplift(self, db: Session, campaign: Campaign):
        """FR-G1: Incremental Uplift Calculation"""
        # Baseline spend: Average spend of customers before campaign start
        
        # Simplified for POC: average transaction amount at the merchant BEFORE start date
        baseline_avg_result = db.query(func.avg(Transaction.amount)).filter(
            Transaction.merchant_id == campaign.merchant_id,
            Transaction.timestamp < campaign.start_date.replace(tzinfo=timezone.utc)
        ).scalar()
        
        baseline_avg = float(baseline_avg_result) if baseline_avg_result else 0.0

        # Campaign spend: Total spend connected to rewards during campaign
        campaign_txns = db.query(Transaction).join(Reward, Transaction.transaction_id == Reward.transaction_id)\
            .filter(Reward.campaign_id == campaign.campaign_id).all()
            
        campaign_spend = sum(t.amount for t in campaign_txns)
        count_txns = len(campaign_txns)
        
        campaign_avg = (campaign_spend / count_txns) if count_txns > 0 else 0.0
        
        incremental_lift = campaign_spend - (baseline_avg * count_txns)

        return {
            "baseline_avg_spend": baseline_avg,
            "campaign_total_spend": campaign_spend,
            "campaign_avg_spend": campaign_avg,
            "incremental_lift": max(0.0, incremental_lift) # avoid negative lift reporting for simplicity
        }

    def calculate_merchant_growth_score(self, db: Session, merchant_id: str):
        """FR-G2: Growth Score"""
        merchant_campaigns = db.query(Campaign).filter(Campaign.merchant_id == merchant_id).all()
        
        if not merchant_campaigns:
             return {
                 "growth_score": 0.0,
                 "revenue_uplift_pct": 0.0,
                 "repeat_visit_increase_pct": 0.0,
                 "budget_efficiency_pct": 0.0,
                 "details": "No campaigns found to calculate growth score."
             }

        total_budget = 0.0
        total_spent_budget = 0.0
        total_baseline = 0.0
        total_lift = 0.0
        
        for c in merchant_campaigns:
            metrics = self.calculate_campaign_uplift(db, c)
            total_budget += c.budget_limit
            total_spent_budget += (c.budget_limit - c.remaining_budget)
            
            # Using absolute lift vs baseline roughly translated to percent lift for revenue
            total_baseline += metrics["baseline_avg_spend"]
            total_lift += metrics["incremental_lift"]

        # Simplistic assumptions to fulfill the mathematical formulas in PRD:
        # 1. Revenue Uplift % 
        revenue_uplift_pct = min(100.0, (total_lift / total_baseline * 100) if total_baseline > 0 else (100.0 if total_lift > 0 else 0.0))
        
        # 2. Repeat visit % (Mocked dynamically for POC since we'd need deeper historical cohorts)
        repeat_visit_increase_pct = min(100.0, (total_spent_budget / (total_budget or 1)) * 30.0) # assume 30% jump if full budget spent

        # 3. Budget Efficiency %
        budget_efficiency_pct = min(100.0, (total_lift / total_spent_budget * 100) if total_spent_budget > 0 else 0.0)

        # Formula
        score = (0.4 * revenue_uplift_pct) + (0.3 * repeat_visit_increase_pct) + (0.3 * budget_efficiency_pct)
        
        return {
             "growth_score": round(min(100.0, score), 1),
             "revenue_uplift_pct": round(revenue_uplift_pct, 1),
             "repeat_visit_increase_pct": round(repeat_visit_increase_pct, 1),
             "budget_efficiency_pct": round(budget_efficiency_pct, 1),
             "details": "Calculated successfully."
        }

growth_engine = GrowthEngine()
