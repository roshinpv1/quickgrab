from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.init_db import init_db
from app.db.lancedb_client import init_lancedb

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    init_lancedb()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-Powered Small Business Growth Network",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.routers import merchants, campaigns, customers, transactions, growth, preferences

app.include_router(merchants.router)
app.include_router(campaigns.router)
app.include_router(customers.router)
app.include_router(transactions.router)
app.include_router(growth.router)
app.include_router(preferences.router)

@app.get("/health")
def health_check():
    return {"status": "ok", "project": settings.PROJECT_NAME}
