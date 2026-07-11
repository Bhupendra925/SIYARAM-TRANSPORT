from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Siyaram Transport API")
api_router = APIRouter(prefix="/api")


# --------------------- Models ---------------------
class TruckBase(BaseModel):
    driver_name: str
    mobile: str
    truck_number: str
    truck_type: str  # Open Body, Container, Trailer, Tanker, Other
    truck_length: str  # 14,17,19,20,22,32,Other (feet)
    weight_capacity: float  # tonnes
    current_location: str
    preferred_destination: str
    available_from: str  # ISO date string YYYY-MM-DD
    notes: Optional[str] = ""


class TruckCreate(TruckBase):
    pass


class Truck(TruckBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"  # pending, approved, rejected
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LoadBase(BaseModel):
    goods_type: str
    weight_quantity: str  # e.g., "20 tonnes" or "500 bags"
    pickup_location: str
    drop_location: str
    pickup_date: str  # YYYY-MM-DD
    truck_type_required: str
    contact_number: str
    rate: Optional[str] = ""  # optional freight rate
    notes: Optional[str] = ""


class LoadCreate(LoadBase):
    pass


class Load(LoadBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# --------------------- Helpers ---------------------
def _serialize(doc: dict) -> dict:
    if doc is None:
        return doc
    if isinstance(doc.get('created_at'), datetime):
        doc['created_at'] = doc['created_at'].isoformat()
    return doc


def _deserialize(doc: dict) -> dict:
    if doc is None:
        return doc
    if isinstance(doc.get('created_at'), str):
        try:
            doc['created_at'] = datetime.fromisoformat(doc['created_at'])
        except ValueError:
            pass
    return doc


# --------------------- Routes ---------------------
@api_router.get("/")
async def root():
    return {"message": "Siyaram Transport API", "status": "ok"}


# Trucks
@api_router.post("/trucks", response_model=Truck)
async def create_truck(payload: TruckCreate):
    truck = Truck(**payload.model_dump())
    doc = _serialize(truck.model_dump())
    await db.trucks.insert_one(doc)
    return truck


@api_router.get("/trucks", response_model=List[Truck])
async def list_trucks(
    location: Optional[str] = Query(None),
    destination: Optional[str] = Query(None),
    truck_type: Optional[str] = Query(None),
    min_capacity: Optional[float] = Query(None),
    status: Optional[str] = Query(None),
):
    query: dict = {}
    if location:
        query["current_location"] = {"$regex": location, "$options": "i"}
    if destination:
        query["preferred_destination"] = {"$regex": destination, "$options": "i"}
    if truck_type and truck_type.lower() != "all":
        query["truck_type"] = truck_type
    if min_capacity is not None:
        query["weight_capacity"] = {"$gte": min_capacity}
    if status:
        query["status"] = status
    # By default show all for phase 1 (no admin approval yet). Public sees everything.
    cursor = db.trucks.find(query, {"_id": 0}).sort("created_at", -1)
    docs = await cursor.to_list(500)
    return [Truck(**_deserialize(d)) for d in docs]


# Loads
@api_router.post("/loads", response_model=Load)
async def create_load(payload: LoadCreate):
    load = Load(**payload.model_dump())
    doc = _serialize(load.model_dump())
    await db.loads.insert_one(doc)
    return load


@api_router.get("/loads", response_model=List[Load])
async def list_loads(
    pickup: Optional[str] = Query(None),
    drop: Optional[str] = Query(None),
    truck_type: Optional[str] = Query(None),
    date: Optional[str] = Query(None),
):
    query: dict = {}
    if pickup:
        query["pickup_location"] = {"$regex": pickup, "$options": "i"}
    if drop:
        query["drop_location"] = {"$regex": drop, "$options": "i"}
    if truck_type and truck_type.lower() != "all":
        query["truck_type_required"] = truck_type
    if date:
        query["pickup_date"] = date
    cursor = db.loads.find(query, {"_id": 0}).sort("created_at", -1)
    docs = await cursor.to_list(500)
    return [Load(**_deserialize(d)) for d in docs]


@api_router.get("/stats")
async def stats():
    trucks_count = await db.trucks.count_documents({})
    loads_count = await db.loads.count_documents({})
    return {"trucks": trucks_count, "loads": loads_count}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
