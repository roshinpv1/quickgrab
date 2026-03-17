"""
Seed script — populates QuickGrab with realistic merchants, geo-fenced campaigns,
customer preferences, and transactions for various demo use cases.

Use cases covered:
  1. Nearby coffee deal (geo-close, category match)
  2. Faraway electronics sale (geo-far, category mismatch)
  3. In-store restaurant promo (channel match)
  4. Online fitness offer (online channel)
  5. Evening entertainment deal (time-of-day match)
  6. Morning grocery run (time + category match)
  7. Multiple customers with different preference profiles
"""

import httpx, uuid, json
from datetime import datetime, timedelta, timezone

BASE = "http://127.0.0.1:8000"

def post(path, body):
    r = httpx.post(f"{BASE}{path}", json=body, timeout=30)
    r.raise_for_status()
    return r.json()

def get(path):
    r = httpx.get(f"{BASE}{path}", timeout=30)
    r.raise_for_status()
    return r.json()

now = datetime.now(timezone.utc)
start = now.isoformat()
end = (now + timedelta(days=30)).isoformat()

# ═══════════════════════════════════════════
# 1. MERCHANTS  (Bangalore-area coordinates)
# ═══════════════════════════════════════════
merchants_data = [
    {"business_name": "Brew Haven Café",          "mcc_code": "5812", "latitude": 12.9716, "longitude": 77.5946},   # MG Road, Central Bangalore
    {"business_name": "TechZone Electronics",     "mcc_code": "5732", "latitude": 12.9352, "longitude": 77.6244},   # Koramangala
    {"business_name": "Spice Garden Restaurant",  "mcc_code": "5812", "latitude": 12.9780, "longitude": 77.5730},   # Rajajinagar
    {"business_name": "FitLife Gym & Wellness",   "mcc_code": "7941", "latitude": 12.9698, "longitude": 77.7500},   # Whitefield (far east)
    {"business_name": "CineMax Entertainment",    "mcc_code": "7832", "latitude": 12.9900, "longitude": 77.5960},   # Cantonment area
    {"business_name": "FreshMart Groceries",      "mcc_code": "5411", "latitude": 12.9600, "longitude": 77.5850},   # Jayanagar
    {"business_name": "Urban Threads Apparel",    "mcc_code": "5651", "latitude": 13.0358, "longitude": 77.5970},   # Hebbal (north)
    {"business_name": "BookWorm Café & Books",    "mcc_code": "5812", "latitude": 12.9250, "longitude": 77.5600},   # Banashankari (south)
]

print("═══ Creating Merchants ═══")
merchant_ids = {}
for m in merchants_data:
    res = post("/merchants/", m)
    merchant_ids[m["business_name"]] = res["merchant_id"]
    print(f"  ✓ {m['business_name']} ({res['merchant_id'][:8]}…) @ ({m['latitude']}, {m['longitude']})")

# ═══════════════════════════════════════════════════
# 2. CAMPAIGNS  (various categories, channels, times, geo-fences)
# ═══════════════════════════════════════════════════
campaigns_data = [
    # ── Use Case 1: Nearby coffee deal ──
    {
        "merchant_id": merchant_ids["Brew Haven Café"],
        "campaign_name": "Morning Brew Bliss",
        "discount_type": "PERCENTAGE", "discount_value": 20.0,
        "max_discount_per_txn": 50.0, "budget_limit": 5000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "Start your day with 20% off artisan lattes and cold brews at Brew Haven. Freshly roasted beans, cozy ambiance.",
        "channel": "In-Store", "target_time_of_day": "Morning",
        "product_category": "Coffee",
        "latitude": 12.9716, "longitude": 77.5946, "geo_radius_km": 5.0,
    },
    # ── Use Case 2: Electronics sale (farther location) ──
    {
        "merchant_id": merchant_ids["TechZone Electronics"],
        "campaign_name": "Mega Tech Clearance",
        "discount_type": "PERCENTAGE", "discount_value": 15.0,
        "max_discount_per_txn": 500.0, "budget_limit": 20000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "Up to 15% off laptops, headphones, and smart gadgets. Limited stock clearance event.",
        "channel": "Omnichannel", "target_time_of_day": "All Day",
        "product_category": "Electronics",
        "latitude": 12.9352, "longitude": 77.6244, "geo_radius_km": 8.0,
    },
    # ── Use Case 3: In-store restaurant promo ──
    {
        "merchant_id": merchant_ids["Spice Garden Restaurant"],
        "campaign_name": "Lunch Hour Feast",
        "discount_type": "FIXED", "discount_value": 100.0,
        "max_discount_per_txn": 100.0, "budget_limit": 10000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "Flat ₹100 off your lunch bill above ₹500. Enjoy authentic North Indian thali and biryani.",
        "channel": "In-Store", "target_time_of_day": "Afternoon",
        "product_category": "Restaurants",
        "latitude": 12.9780, "longitude": 77.5730, "geo_radius_km": 4.0,
    },
    # ── Use Case 4: Online fitness subscription ──
    {
        "merchant_id": merchant_ids["FitLife Gym & Wellness"],
        "campaign_name": "New Year Fitness Revolution",
        "discount_type": "PERCENTAGE", "discount_value": 30.0,
        "max_discount_per_txn": 1000.0, "budget_limit": 15000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "30% off annual gym memberships! Includes personal training sessions and nutrition planning.",
        "channel": "Online", "target_time_of_day": "All Day",
        "product_category": "Health & Fitness",
        "latitude": 12.9698, "longitude": 77.7500, "geo_radius_km": 15.0,
    },
    # ── Use Case 5: Evening entertainment deal ──
    {
        "merchant_id": merchant_ids["CineMax Entertainment"],
        "campaign_name": "Blockbuster Nights",
        "discount_type": "FIXED", "discount_value": 150.0,
        "max_discount_per_txn": 150.0, "budget_limit": 8000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "₹150 off on evening movie tickets + free popcorn combo. Watch the latest releases in IMAX!",
        "channel": "In-Store", "target_time_of_day": "Evening",
        "product_category": "Entertainment",
        "latitude": 12.9900, "longitude": 77.5960, "geo_radius_km": 6.0,
    },
    # ── Use Case 6: Morning grocery run ──
    {
        "merchant_id": merchant_ids["FreshMart Groceries"],
        "campaign_name": "Early Bird Fresh Deals",
        "discount_type": "PERCENTAGE", "discount_value": 10.0,
        "max_discount_per_txn": 200.0, "budget_limit": 12000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "10% off on fresh produce, dairy and bakery items before noon. Farm-to-table goodness!",
        "channel": "In-Store", "target_time_of_day": "Morning",
        "product_category": "Groceries",
        "latitude": 12.9600, "longitude": 77.5850, "geo_radius_km": 3.0,
    },
    # ── Use Case 7: Apparel weekend deal ──
    {
        "merchant_id": merchant_ids["Urban Threads Apparel"],
        "campaign_name": "Weekend Style Drop",
        "discount_type": "PERCENTAGE", "discount_value": 25.0,
        "max_discount_per_txn": 750.0, "budget_limit": 18000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "25% off new spring collection. Trendy streetwear, formal wear, and accessories.",
        "channel": "Omnichannel", "target_time_of_day": "All Day",
        "product_category": "Apparel",
        "latitude": 13.0358, "longitude": 77.5970, "geo_radius_km": 10.0,
    },
    # ── Use Case 8: Bookstore café evening special ──
    {
        "merchant_id": merchant_ids["BookWorm Café & Books"],
        "campaign_name": "Read & Sip Evenings",
        "discount_type": "PERCENTAGE", "discount_value": 15.0,
        "max_discount_per_txn": 100.0, "budget_limit": 6000.0,
        "start_date": start, "end_date": end,
        "eligible_payment_methods": "ALL",
        "description": "15% off any book + coffee combo after 5 PM. Cozy corners, indie authors, specialty espressos.",
        "channel": "In-Store", "target_time_of_day": "Evening",
        "product_category": "Coffee",
        "latitude": 12.9250, "longitude": 77.5600, "geo_radius_km": 5.0,
    },
]

print("\n═══ Creating Campaigns ═══")
for c in campaigns_data:
    res = post("/campaigns/", c)
    print(f"  ✓ {c['campaign_name']}  [{c['product_category']}]  geo=({c['latitude']},{c['longitude']}) r={c['geo_radius_km']}km")

# ═══════════════════════════════════════════════════════
# 3. CUSTOMER PREFERENCES  (diverse profiles)
# ═══════════════════════════════════════════════════════
customers_data = [
    # Customer A: Coffee lover near MG Road
    {
        "customer_id": "cust_mobile_1",
        "display_name": "Aisha Patel",
        "preferred_categories": "Coffee,Restaurants,Groceries",
        "preferred_channels": "In-Store",
        "preferred_time_of_day": "Morning",
        "latitude": 12.9720,  # Very close to Brew Haven
        "longitude": 77.5940,
        "geo_radius_km": 8.0,
    },
    # Customer B: Tech enthusiast in Koramangala
    {
        "customer_id": "cust_mobile_2",
        "display_name": "Rahul Sharma",
        "preferred_categories": "Electronics,Entertainment",
        "preferred_channels": "Omnichannel",
        "preferred_time_of_day": "Evening",
        "latitude": 12.9340,
        "longitude": 77.6250,
        "geo_radius_km": 12.0,
    },
    # Customer C: Health-conscious online shopper in Whitefield
    {
        "customer_id": "cust_mobile_3",
        "display_name": "Neha Gupta",
        "preferred_categories": "Health & Fitness,Groceries",
        "preferred_channels": "Online",
        "preferred_time_of_day": "All Day",
        "latitude": 12.9700,
        "longitude": 77.7490,
        "geo_radius_km": 20.0,
    },
    # Customer D: Fashion & entertainment, central Bangalore
    {
        "customer_id": "cust_mobile_4",
        "display_name": "Vikram Reddy",
        "preferred_categories": "Apparel,Entertainment,Coffee",
        "preferred_channels": "In-Store",
        "preferred_time_of_day": "Evening",
        "latitude": 12.9850,
        "longitude": 77.5955,
        "geo_radius_km": 10.0,
    },
    # Customer E: Budget family shopper in Jayanagar
    {
        "customer_id": "cust_mobile_5",
        "display_name": "Meera Krishnan",
        "preferred_categories": "Groceries,Restaurants,Coffee",
        "preferred_channels": "In-Store",
        "preferred_time_of_day": "Morning",
        "latitude": 12.9610,
        "longitude": 77.5845,
        "geo_radius_km": 5.0,
    },
]

print("\n═══ Creating Customer Preferences ═══")
for cp in customers_data:
    post("/preferences/", cp)
    cats = cp["preferred_categories"].split(",")
    print(f"  ✓ {cp['display_name']} — {', '.join(cats)} — {cp['preferred_channels']} — {cp['preferred_time_of_day']} — geo=({cp['latitude']},{cp['longitude']}) r={cp['geo_radius_km']}km")

# ═══════════════════════════════════════════════════════
# 4. CUSTOMER EMBEDDINGS  (Generate vector profiles for each customer)
# ═══════════════════════════════════════════════════════
embeddings_data = [
    {
        "customer_id": "cust_mobile_1",
        "summary_text": "Loves artisan coffee shops, bakeries, and local farm-to-table restaurants. Frequents morning cafes for espressos and pastries. Shops at farmers markets on weekends. Prefers in-store experiences and values freshly prepared food.",
    },
    {
        "customer_id": "cust_mobile_2",
        "summary_text": "Tech enthusiast who loves gadgets, gaming, and the latest electronics. Enjoys evening entertainment, movies, and nightlife. Shops online and offline for the best tech deals. Interested in smart home devices and headphones.",
    },
    {
        "customer_id": "cust_mobile_3",
        "summary_text": "Health-conscious professional focused on fitness, nutrition, and organic groceries. Prefers online shopping and subscription services. Interested in gym memberships, yoga classes, meal prep kits, and wellness products.",
    },
    {
        "customer_id": "cust_mobile_4",
        "summary_text": "Fashion-forward individual who loves trendy apparel, streetwear, and designer accessories. Enjoys evening outings, movies, live events, and specialty coffee culture. Prefers in-store shopping for the experience.",
    },
    {
        "customer_id": "cust_mobile_5",
        "summary_text": "Family-oriented shopper who prioritizes groceries, household essentials, and budget-friendly restaurant deals. Morning shopper at nearby stores. Looks for discounts on daily staples, fresh produce, and family meal deals.",
    },
]

print("\n═══ Creating Customer Embeddings ═══")
for emb in embeddings_data:
    try:
        post("/customers/embed", emb)
        print(f"  ✓ Embedded profile for {emb['customer_id']}")
    except Exception as e:
        print(f"  ✗ Failed embedding for {emb['customer_id']}: {e}")

# ═══════════════════════════════════════════════════════
# 5. SAMPLE TRANSACTIONS  (create some history)
# ═══════════════════════════════════════════════════════
transactions_data = [
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_1", "merchant_id": merchant_ids["Brew Haven Café"],          "amount": 350.0,  "payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_1", "merchant_id": merchant_ids["FreshMart Groceries"],      "amount": 1200.0, "payment_method": "DEBIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_1", "merchant_id": merchant_ids["Spice Garden Restaurant"],  "amount": 800.0,  "payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_2", "merchant_id": merchant_ids["TechZone Electronics"],     "amount": 15000.0,"payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_2", "merchant_id": merchant_ids["CineMax Entertainment"],    "amount": 600.0,  "payment_method": "DEBIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_3", "merchant_id": merchant_ids["FitLife Gym & Wellness"],   "amount": 5000.0, "payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_3", "merchant_id": merchant_ids["FreshMart Groceries"],      "amount": 2500.0, "payment_method": "DEBIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_4", "merchant_id": merchant_ids["Urban Threads Apparel"],    "amount": 3500.0, "payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_4", "merchant_id": merchant_ids["CineMax Entertainment"],    "amount": 450.0,  "payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_4", "merchant_id": merchant_ids["Brew Haven Café"],          "amount": 280.0,  "payment_method": "DEBIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_5", "merchant_id": merchant_ids["FreshMart Groceries"],      "amount": 1800.0, "payment_method": "DEBIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_5", "merchant_id": merchant_ids["Spice Garden Restaurant"],  "amount": 950.0,  "payment_method": "CREDIT"},
    {"transaction_id": str(uuid.uuid4()), "customer_id": "cust_mobile_5", "merchant_id": merchant_ids["Brew Haven Café"],          "amount": 200.0,  "payment_method": "DEBIT"},
]

print("\n═══ Processing Transactions ═══")
for t in transactions_data:
    res = post("/transactions/", t)
    reward_info = ""
    if res.get("reward"):
        reward_info = f" → Reward: ₹{res['reward']['discount_amount']}"
    print(f"  ✓ {t['customer_id']} @ ₹{t['amount']}{reward_info}")

# ═══════════════════════════════════════════════════════
# 6. TEST PERSONALIZED OFFERS
# ═══════════════════════════════════════════════════════
print("\n═══ Testing Personalized Offers ═══")
for cp in customers_data:
    cid = cp["customer_id"]
    try:
        offers = post("/customers/offers/personalized", {
            "customer_id": cid,
            "payment_method": "ALL",
            "latitude": cp["latitude"],
            "longitude": cp["longitude"],
        })
        print(f"\n  {cp['display_name']} ({cid}):")
        for i, o in enumerate(offers[:5], 1):
            dist = f"{o['distance_km']} km" if o.get('distance_km') is not None else "N/A"
            zone = "✓ In Zone" if o.get("is_within_geofence") else ""
            print(f"    {i}. {o['campaign_name']}  Score={o['score']:.4f}  Dist={dist}  {zone}")
    except Exception as e:
        print(f"  ✗ {cid}: {e}")

print("\n\n✅ Seed data complete!")
print(f"   • {len(merchants_data)} merchants")
print(f"   • {len(campaigns_data)} campaigns with geo-fences")
print(f"   • {len(customers_data)} customer profiles with preferences")
print(f"   • {len(transactions_data)} transactions processed")
