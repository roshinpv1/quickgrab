from app.db.sqlite import engine, Base
from app.models.sqlite import Merchant, Campaign, Transaction, Reward, CustomerPreference  # Import models so they are registered

def init_db():
    # In a real system, you'd use Alembic. For POC, we create all tables directly.
    Base.metadata.create_all(bind=engine)
