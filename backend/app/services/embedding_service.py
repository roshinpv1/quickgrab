import json
import httpx
from app.db.lancedb_client import get_table
from app.core.config import settings

class EmbeddingService:
    def __init__(self):
        self.embedding_url = f"{settings.LMSTUDIO_BASE_URL}/embeddings"
        self.model_name = "text-embedding-nomic-embed-text-v1.5" # Standard config for LMStudio
        
    def generate_embedding(self, text: str) -> list[float]:
        """Generates a list of floats representing the text embedding via LMStudio API."""
        payload = {
            "input": text,
            "model": self.model_name
        }
        
        # Determine whether to use sync or async internally based on LanceDB's needs, 
        # but since this isn't async right now we'll do synchronous httpx
        try:
             with httpx.Client(timeout=30.0) as client:
                 response = client.post(self.embedding_url, json=payload)
                 response.raise_for_status()
                 data = response.json()
                 # Expected: {"data": [{"embedding": [...]}]}
                 return data["data"][0]["embedding"]
        except Exception as e:
             raise RuntimeError(f"Failed to generate embedding from local API: {str(e)}")

    def store_customer_embedding(self, customer_id: str, summary_text: str, metadata_dict: dict):
        vector = self.generate_embedding(summary_text)
        table = get_table("customer_embeddings")
        table.add([{
            "customer_id": customer_id,
            "vector": vector,
            "metadata": json.dumps(metadata_dict)
        }])

    def store_campaign_embedding(self, campaign_id: str, description_text: str, metadata_dict: dict):
        vector = self.generate_embedding(description_text)
        table = get_table("campaign_embeddings")
        table.add([{
            "campaign_id": campaign_id,
            "vector": vector,
            "metadata": json.dumps(metadata_dict)
        }])
        
    def search_campaigns(self, query_text: str, limit: int = 10, filter_str: str = None):
        """Searches campaign embeddings using the provided query."""
        query_vector = self.generate_embedding(query_text)
        table = get_table("campaign_embeddings")
        
        search = table.search(query_vector).limit(limit)
        if filter_str:
            search = search.where(filter_str)
            
        return search.to_list()

    def search_campaigns_by_customer_vector(self, customer_vector: list[float], limit: int = 10):
         """Searches campaign embeddings using a pre-calculated customer vector."""
         table = get_table("campaign_embeddings")
         search = table.search(customer_vector).limit(limit)
         return search.to_list()

    def get_customer_vector(self, customer_id: str) -> list[float] | None:
        """Retrieves a specific customer's vector."""
        table = get_table("customer_embeddings")
        results = table.search().where(f"customer_id = '{customer_id}'").limit(1).to_list()
        if results:
            return results[0]["vector"]
        return None

# Singleton instance to avoid reloading the model
embedding_service = EmbeddingService()
