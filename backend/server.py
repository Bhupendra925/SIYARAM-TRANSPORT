from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import logging
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt


# ------------------ MongoDB ------------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# ------------------ App ------------------
app = FastAPI(title="Siyaram Transport API")
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 24
COOKIE_NAME = "st_admin_token"
COOKIE_MAX_AGE = JWT_EXPIRY_HOURS * 3600
COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "true").lower() == "true"


def _set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="none",
        max_age=COOKIE_MAX_AGE,
        path="/",
    )


def _clear_auth_cookie(response: Response) -> None:
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        samesite="none",
        secure=COOKIE_SECURE,
    )


# ------------------ Utils ------------------
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False


def create_access_token(sub: str, email: str) -> str:
    payload = {
        "sub": sub,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
        "type": "access",
    }
    return jwt.encode(payload, os.environ['JWT_SECRET'], algorithm=JWT_ALGORITHM)


async def require_admin(request: Request) -> dict:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        auth = request.headers.get('Authorization', '')
        if auth.startswith('Bearer '):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, os.environ['JWT_SECRET'], algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.admins.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Admin not found")
    return user


def _ser(doc: dict) -> dict:
    if doc and isinstance(doc.get('created_at'), datetime):
        doc['created_at'] = doc['created_at'].isoformat()
    return doc


def _de(doc: dict) -> dict:
    if doc and isinstance(doc.get('created_at'), str):
        try:
            doc['created_at'] = datetime.fromisoformat(doc['created_at'])
        except ValueError:
            pass
    return doc


# ------------------ Models ------------------
class TruckBase(BaseModel):
    driver_name: str
    mobile: str
    truck_number: str
    truck_type: str
    truck_length: str
    weight_capacity: float
    current_location: str
    preferred_destination: str
    available_from: str
    notes: Optional[str] = ""


class TruckCreate(TruckBase):
    pass


class TruckUpdate(BaseModel):
    driver_name: Optional[str] = None
    mobile: Optional[str] = None
    truck_number: Optional[str] = None
    truck_type: Optional[str] = None
    truck_length: Optional[str] = None
    weight_capacity: Optional[float] = None
    current_location: Optional[str] = None
    preferred_destination: Optional[str] = None
    available_from: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None


class Truck(TruckBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LoadBase(BaseModel):
    goods_type: str
    weight_quantity: str
    pickup_location: str
    drop_location: str
    pickup_date: str
    truck_type_required: str
    contact_number: str
    rate: Optional[str] = ""
    notes: Optional[str] = ""


class LoadCreate(LoadBase):
    pass


class LoadUpdate(BaseModel):
    goods_type: Optional[str] = None
    weight_quantity: Optional[str] = None
    pickup_location: Optional[str] = None
    drop_location: Optional[str] = None
    pickup_date: Optional[str] = None
    truck_type_required: Optional[str] = None
    contact_number: Optional[str] = None
    rate: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None


class Load(LoadBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Branch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: str
    phone: str
    city: str
    is_head_office: bool = False
    hours: str = "Mon–Sun, 8 AM – 10 PM"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BranchCreate(BaseModel):
    name: str
    address: str
    phone: str
    city: str
    is_head_office: bool = False
    hours: Optional[str] = "Mon–Sun, 8 AM – 10 PM"


class LoginPayload(BaseModel):
    email: str
    password: str


class ChangePasswordPayload(BaseModel):
    old_password: str
    new_password: str


class TripCompletePayload(BaseModel):
    mobile: str
    driver_name: Optional[str] = None


# ------------------ Startup Seeding ------------------
@app.on_event("startup")
async def startup():
    # Seed admin
    admin_email = os.environ['ADMIN_EMAIL']
    admin_password = os.environ['ADMIN_PASSWORD']
    existing = await db.admins.find_one({"email": admin_email})
    if existing is None:
        doc = {
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.admins.insert_one(doc)
    else:
        # Re-sync hash if .env password changed
        if not verify_password(admin_password, existing['password_hash']):
            await db.admins.update_one(
                {"email": admin_email},
                {"$set": {"password_hash": hash_password(admin_password)}}
            )

    # Seed default branch (head office) if none exists
    if await db.branches.count_documents({}) == 0:
        head = Branch(
            name="Head Office — Jabalpur",
            address="Katangi Bypass, Jabalpur, Madhya Pradesh",
            phone="8959871787",
            city="Jabalpur",
            is_head_office=True,
        )
        d = head.model_dump()
        d['created_at'] = d['created_at'].isoformat()
        await db.branches.insert_one(d)


# ------------------ Public Endpoints ------------------
@api_router.get("/")
async def root():
    return {"message": "Siyaram Transport API", "status": "ok"}


# Trucks
@api_router.post("/trucks", response_model=Truck)
async def create_truck(payload: TruckCreate):
    truck = Truck(**payload.model_dump())
    doc = _ser(truck.model_dump())
    await db.trucks.insert_one(doc)
    # Ensure driver record exists in loyalty program
    await db.drivers.update_one(
        {"mobile": truck.mobile},
        {"$setOnInsert": {
            "id": str(uuid.uuid4()),
            "mobile": truck.mobile,
            "trips_completed": 0,
            "gifts_given": 0,
            "last_reset_at": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }, "$set": {"name": truck.driver_name}},
        upsert=True,
    )
    return truck


@api_router.get("/trucks", response_model=List[Truck])
async def list_trucks(
    location: Optional[str] = None,
    destination: Optional[str] = None,
    truck_type: Optional[str] = None,
    min_capacity: Optional[float] = None,
    status: Optional[str] = None,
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
    cursor = db.trucks.find(query, {"_id": 0}).sort("created_at", -1)
    docs = await cursor.to_list(500)
    return [Truck(**_de(d)) for d in docs]


# Loads
@api_router.post("/loads", response_model=Load)
async def create_load(payload: LoadCreate):
    load = Load(**payload.model_dump())
    doc = _ser(load.model_dump())
    await db.loads.insert_one(doc)
    return load


@api_router.get("/loads", response_model=List[Load])
async def list_loads(
    pickup: Optional[str] = None,
    drop: Optional[str] = None,
    truck_type: Optional[str] = None,
    date: Optional[str] = None,
    status: Optional[str] = None,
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
    if status:
        query["status"] = status
    cursor = db.loads.find(query, {"_id": 0}).sort("created_at", -1)
    docs = await cursor.to_list(500)
    return [Load(**_de(d)) for d in docs]


@api_router.get("/stats")
async def stats():
    trucks_count = await db.trucks.count_documents({})
    loads_count = await db.loads.count_documents({})
    pending_trucks = await db.trucks.count_documents({"status": "pending"})
    pending_loads = await db.loads.count_documents({"status": "pending"})
    return {
        "trucks": trucks_count,
        "loads": loads_count,
        "pending_trucks": pending_trucks,
        "pending_loads": pending_loads,
        "pending_total": pending_trucks + pending_loads,
    }


# Branches (public read)
@api_router.get("/branches", response_model=List[Branch])
async def list_branches():
    docs = await db.branches.find({}, {"_id": 0}).sort("is_head_office", -1).to_list(100)
    return [Branch(**_de(d)) for d in docs]


# Rate calculator (server-side, deterministic)
class RateEstimateResponse(BaseModel):
    distance_km: float
    weight_tonnes: float
    estimated_low: int
    estimated_high: int
    per_km_low: float
    per_km_high: float
    currency: str = "INR"


@api_router.get("/rate-estimate", response_model=RateEstimateResponse)
async def rate_estimate(distance_km: float, weight_tonnes: float):
    if distance_km <= 0 or weight_tonnes <= 0:
        raise HTTPException(status_code=400, detail="distance_km and weight_tonnes must be > 0")
    # Simple industry-inspired formula for Indian trucking (INR)
    # Base rate per km scales with weight tier. Defaults ensure variables are
    # always initialized before use even if the tier branches change.
    low_rate = 40
    high_rate = 55
    if weight_tonnes <= 5:
        low_rate, high_rate = 18, 24
    elif weight_tonnes <= 10:
        low_rate, high_rate = 22, 30
    elif weight_tonnes <= 20:
        low_rate, high_rate = 28, 38
    elif weight_tonnes <= 32:
        low_rate, high_rate = 34, 46
    low_total = int(round(distance_km * low_rate))
    high_total = int(round(distance_km * high_rate))
    return RateEstimateResponse(
        distance_km=distance_km,
        weight_tonnes=weight_tonnes,
        estimated_low=low_total,
        estimated_high=high_total,
        per_km_low=low_rate,
        per_km_high=high_rate,
    )


# ------------------ Auth ------------------
@api_router.post("/auth/login")
async def login(payload: LoginPayload, response: Response):
    email = payload.email.strip().lower()
    admin = await db.admins.find_one({"email": email})
    if not admin or not verify_password(payload.password, admin['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(admin['id'], admin['email'])
    _set_auth_cookie(response, token)
    return {"email": admin['email'], "id": admin['id']}


@api_router.post("/auth/logout")
async def logout(response: Response):
    _clear_auth_cookie(response)
    return {"success": True}


@api_router.get("/auth/me")
async def me(admin: dict = Depends(require_admin)):
    return admin


@api_router.post("/auth/change-password")
async def change_password(payload: ChangePasswordPayload, admin: dict = Depends(require_admin)):
    admin_doc = await db.admins.find_one({"id": admin['id']})
    if not admin_doc or not verify_password(payload.old_password, admin_doc['password_hash']):
        raise HTTPException(status_code=400, detail="Old password is incorrect")
    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
    await db.admins.update_one(
        {"id": admin['id']},
        {"$set": {"password_hash": hash_password(payload.new_password)}},
    )
    return {"success": True}


# ------------------ Admin: Trucks/Loads Management ------------------
@api_router.patch("/admin/trucks/{truck_id}", response_model=Truck)
async def admin_update_truck(truck_id: str, payload: TruckUpdate, admin: dict = Depends(require_admin)):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Nothing to update")
    r = await db.trucks.update_one({"id": truck_id}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Truck not found")
    doc = await db.trucks.find_one({"id": truck_id}, {"_id": 0})
    return Truck(**_de(doc))


@api_router.delete("/admin/trucks/{truck_id}")
async def admin_delete_truck(truck_id: str, admin: dict = Depends(require_admin)):
    r = await db.trucks.delete_one({"id": truck_id})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Truck not found")
    return {"success": True}


@api_router.patch("/admin/loads/{load_id}", response_model=Load)
async def admin_update_load(load_id: str, payload: LoadUpdate, admin: dict = Depends(require_admin)):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Nothing to update")
    r = await db.loads.update_one({"id": load_id}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Load not found")
    doc = await db.loads.find_one({"id": load_id}, {"_id": 0})
    return Load(**_de(doc))


@api_router.delete("/admin/loads/{load_id}")
async def admin_delete_load(load_id: str, admin: dict = Depends(require_admin)):
    r = await db.loads.delete_one({"id": load_id})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Load not found")
    return {"success": True}


# ------------------ Admin: Driver Loyalty ------------------
@api_router.get("/admin/drivers")
async def list_drivers(admin: dict = Depends(require_admin)):
    docs = await db.drivers.find({}, {"_id": 0}).sort("trips_completed", -1).to_list(500)
    return {"drivers": docs}


@api_router.post("/admin/trips/complete")
async def mark_trip_completed(payload: TripCompletePayload, admin: dict = Depends(require_admin)):
    mobile = payload.mobile.strip()
    existing = await db.drivers.find_one({"mobile": mobile})
    if not existing:
        # If no truck yet registered, still create driver record
        new_doc = {
            "id": str(uuid.uuid4()),
            "mobile": mobile,
            "name": payload.driver_name or "Unknown Driver",
            "trips_completed": 1,
            "gifts_given": 0,
            "last_reset_at": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.drivers.insert_one(new_doc)
        return {"mobile": mobile, "trips_completed": 1, "eligible_for_gift": False}
    new_count = int(existing.get('trips_completed', 0)) + 1
    await db.drivers.update_one({"mobile": mobile}, {"$set": {"trips_completed": new_count}})
    return {"mobile": mobile, "trips_completed": new_count, "eligible_for_gift": new_count >= 6}


@api_router.post("/admin/drivers/{mobile}/reset")
async def reset_driver(mobile: str, admin: dict = Depends(require_admin)):
    existing = await db.drivers.find_one({"mobile": mobile})
    if not existing:
        raise HTTPException(status_code=404, detail="Driver not found")
    gifts = int(existing.get('gifts_given', 0)) + 1
    await db.drivers.update_one(
        {"mobile": mobile},
        {"$set": {
            "trips_completed": 0,
            "gifts_given": gifts,
            "last_reset_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    return {"mobile": mobile, "trips_completed": 0, "gifts_given": gifts}


@api_router.get("/admin/drivers/eligible")
async def eligible_drivers(admin: dict = Depends(require_admin)):
    docs = await db.drivers.find({"trips_completed": {"$gte": 6}}, {"_id": 0}).sort("trips_completed", -1).to_list(500)
    return {"drivers": docs}


# ------------------ Admin: Branches Management ------------------
@api_router.post("/admin/branches", response_model=Branch)
async def create_branch(payload: BranchCreate, admin: dict = Depends(require_admin)):
    b = Branch(**payload.model_dump())
    d = b.model_dump()
    d['created_at'] = d['created_at'].isoformat()
    await db.branches.insert_one(d)
    return b


@api_router.delete("/admin/branches/{branch_id}")
async def delete_branch(branch_id: str, admin: dict = Depends(require_admin)):
    r = await db.branches.delete_one({"id": branch_id, "is_head_office": {"$ne": True}})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Branch not found or is head office")
    return {"success": True}


# ------------------ Mount ------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
