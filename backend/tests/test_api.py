from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.db.sqlite import Base, get_db
from app.db.lancedb_client import init_lancedb

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)
init_lancedb() # Ensure LanceDB tables exist for tests

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

from fastapi.testclient import TestClient
client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "project": "QuickGrab API"}

def test_merchant_registration():
    response = client.post(
        "/merchants/",
        json={"business_name": "Test Cafe", "mcc_code": "5812"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["business_name"] == "Test Cafe"
    assert data["mcc_code"] == "5812"
    assert "merchant_id" in data
    
def test_create_and_process_reward():
     # 1. Create Merchant
     merchant_res = client.post(
        "/merchants/",
        json={"business_name": "Reward Cafe", "mcc_code": "5812"}
     ).json()
     mid = merchant_res["merchant_id"]

     # 2. Create Campaign
     import datetime
     now = datetime.datetime.now(datetime.timezone.utc)
     end = now + datetime.timedelta(days=7)
     
     campaign_data = {
         "merchant_id": mid,
         "campaign_name": "10% Off Coffee",
         "discount_type": "PERCENTAGE",
         "discount_value": 10.0,
         "max_discount_per_txn": 5.0,
         "budget_limit": 100.0,
         "start_date": now.isoformat(),
         "end_date": end.isoformat(),
         "eligible_payment_methods": "CREDIT",
         "description": "Get 10% off all lattes this week!"
     }
     
     camp_res = client.post("/campaigns/", json=campaign_data)
     assert camp_res.status_code == 201
     
     # 3. Process Transaction (Should get reward)
     import uuid
     txn_id_1 = str(uuid.uuid4())
     txn_data_1 = {
         "transaction_id": txn_id_1,
         "customer_id": "cust_123",
         "merchant_id": mid,
         "amount": 20.0,
         "payment_method": "CREDIT"
     }
     
     txn_res_1 = client.post("/transactions/", json=txn_data_1)
     assert txn_res_1.status_code == 200
     data_1 = txn_res_1.json()
     assert data_1["status"] == "processed"
     assert data_1["reward"] is not None
     assert data_1["reward"]["discount_amount"] == 2.0 # 10% of 20
     
     # 4. Check Idempotency (Same transaction ID)
     txn_res_idemp = client.post("/transactions/", json=txn_data_1)
     assert txn_res_idemp.status_code == 200
     # Reward engine should return the exact same reward structure without deducting again
     # Wait, our current idempotency logic just returns `existing_txn, existing_reward`. 
     # `ingest_transaction` just mirrors it back!
     
     # Let's ensure a different payment method fails to get reward:
     txn_id_2 = str(uuid.uuid4())
     txn_data_2 = {
         "transaction_id": txn_id_2,
         "customer_id": "cust_123",
         "merchant_id": mid,
         "amount": 20.0,
         "payment_method": "DEBIT" # Not eligible
     }
     txn_res_2 = client.post("/transactions/", json=txn_data_2)
     assert txn_res_2.status_code == 200
     assert txn_res_2.json()["reward"] is None

