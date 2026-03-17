import lancedb
import pyarrow as pa
from app.core.config import settings

# Initialize LanceDB connection
db = lancedb.connect(settings.LANCEDB_URI)

# Define schemas for embeddings
# Remote LMStudio (text-embedding-nomic-embed-text-v1.5) outputs 768 dimensions
EMBEDDING_DIM = 768

customer_schema = pa.schema([
    pa.field("customer_id", pa.string()),
    pa.field("vector", pa.list_(pa.float32(), EMBEDDING_DIM)),
    pa.field("metadata", pa.string()) # storing as json string
])

campaign_schema = pa.schema([
    pa.field("campaign_id", pa.string()),
    pa.field("vector", pa.list_(pa.float32(), EMBEDDING_DIM)),
    pa.field("metadata", pa.string()) # storing as json string
])

def init_lancedb():
    # Only create if it doesn't exist
    if "customer_embeddings" not in db.table_names():
        db.create_table("customer_embeddings", schema=customer_schema)
    if "campaign_embeddings" not in db.table_names():
        db.create_table("campaign_embeddings", schema=campaign_schema)

def get_table(table_name: str):
    return db.open_table(table_name)
