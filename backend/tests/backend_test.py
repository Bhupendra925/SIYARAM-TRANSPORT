"""
Backend tests for SIYARAM TRANSPORT Phase 2.
Covers: rate-estimate, branches, auth (login/me/change-password),
admin trucks/loads management, driver loyalty, auto-driver on truck POST.
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/') if os.environ.get('REACT_APP_BACKEND_URL') else None
# Fallback to frontend/.env manual read for reliability inside test runner
if not BASE_URL:
    env_path = "/app/frontend/.env"
    with open(env_path) as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.strip().split("=", 1)[1].strip().strip('"').rstrip('/')

API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@siyaram.local"
ADMIN_PASSWORD = "Siyaram@2026#JBP"


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(http):
    r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    return r.json()["access_token"]


@pytest.fixture(scope="session")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


# ---------- Rate Calculator ----------
class TestRateEstimate:
    def test_rate_estimate_18t(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 550, "weight_tonnes": 18})
        assert r.status_code == 200
        d = r.json()
        assert d["currency"] == "INR"
        assert isinstance(d["estimated_low"], int) and isinstance(d["estimated_high"], int)
        assert isinstance(d["per_km_low"], (int, float))
        assert isinstance(d["per_km_high"], (int, float))
        # 18T falls in 10-20 tier: rates 28-38
        assert d["per_km_low"] == 28 and d["per_km_high"] == 38
        assert d["estimated_low"] == 550 * 28
        assert d["estimated_high"] == 550 * 38

    def test_rate_estimate_3t_lower_tier(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 100, "weight_tonnes": 3})
        assert r.status_code == 200
        d = r.json()
        # 3T -> tier 0-5: 18-24
        assert d["per_km_low"] == 18 and d["per_km_high"] == 24

    def test_rate_estimate_25t_tier(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 200, "weight_tonnes": 25})
        assert r.status_code == 200
        d = r.json()
        # 25T -> tier 20-32: 34-46
        assert d["per_km_low"] == 34 and d["per_km_high"] == 46

    def test_rate_estimate_invalid_distance(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 0, "weight_tonnes": 10})
        assert r.status_code == 400

    def test_rate_estimate_invalid_weight(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 100, "weight_tonnes": 0})
        assert r.status_code == 400


# ---------- Branches ----------
class TestBranches:
    def test_branches_seeded_head_office(self, http):
        r = http.get(f"{API}/branches")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list) and len(data) >= 1
        head = next((b for b in data if b.get("is_head_office")), None)
        assert head is not None, "No head office branch found"
        assert "Jabalpur" in head["name"]
        assert "Katangi Bypass" in head["address"]


# ---------- Auth ----------
class TestAuth:
    def test_login_success(self, http):
        r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        d = r.json()
        assert "access_token" in d and isinstance(d["access_token"], str) and len(d["access_token"]) > 20
        assert d["email"] == ADMIN_EMAIL

    def test_login_wrong_password(self, http):
        r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong-password-xyz"})
        assert r.status_code == 401

    def test_me_with_token(self, http, auth_headers):
        r = http.get(f"{API}/auth/me", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert "password_hash" not in d
        assert "_id" not in d

    def test_me_without_token(self, http):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_change_password_wrong_old(self, http, auth_headers):
        r = http.post(f"{API}/auth/change-password",
                      headers=auth_headers,
                      json={"old_password": "definitely-wrong", "new_password": "abcdef123"})
        assert r.status_code == 400

    def test_change_password_success_and_revert(self, http, auth_headers):
        NEW = "TempPass_Phase2!"
        # change to new
        r = http.post(f"{API}/auth/change-password", headers=auth_headers,
                      json={"old_password": ADMIN_PASSWORD, "new_password": NEW})
        assert r.status_code == 200, f"change to new failed: {r.text}"
        # log in with new
        r2 = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": NEW})
        assert r2.status_code == 200, f"login with new failed: {r2.text}"
        new_token = r2.json()["access_token"]
        # revert
        r3 = http.post(f"{API}/auth/change-password",
                       headers={"Authorization": f"Bearer {new_token}", "Content-Type": "application/json"},
                       json={"old_password": NEW, "new_password": ADMIN_PASSWORD})
        assert r3.status_code == 200, f"revert failed: {r3.text}"
        # verify original works again
        r4 = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r4.status_code == 200


# ---------- Admin Trucks Management ----------
class TestAdminTrucks:
    def _make_truck(self, http, mobile=None):
        payload = {
            "driver_name": "TEST Driver",
            "mobile": mobile or f"9{uuid.uuid4().int % 10**9:09d}",
            "truck_number": f"TEST-{uuid.uuid4().hex[:6].upper()}",
            "truck_type": "Container",
            "truck_length": "22",
            "weight_capacity": 18.0,
            "current_location": "Jabalpur",
            "preferred_destination": "Mumbai",
            "available_from": "2026-02-01",
            "notes": "TEST truck",
        }
        r = http.post(f"{API}/trucks", json=payload)
        assert r.status_code == 200, r.text
        return r.json(), payload

    def test_admin_update_truck_no_token(self, http):
        truck, _ = self._make_truck(http)
        r = requests.patch(f"{API}/admin/trucks/{truck['id']}", json={"status": "approved"})
        assert r.status_code == 401
        # cleanup handled below

    def test_admin_update_and_delete_truck(self, http, auth_headers):
        truck, _ = self._make_truck(http)
        r = http.patch(f"{API}/admin/trucks/{truck['id']}", headers=auth_headers, json={"status": "approved"})
        assert r.status_code == 200
        assert r.json()["status"] == "approved"
        # verify persistence
        g = http.get(f"{API}/trucks", params={"status": "approved"})
        assert any(t["id"] == truck["id"] for t in g.json())
        # delete
        d = http.delete(f"{API}/admin/trucks/{truck['id']}", headers=auth_headers)
        assert d.status_code == 200
        # verify gone
        g2 = http.get(f"{API}/trucks")
        assert not any(t["id"] == truck["id"] for t in g2.json())


# ---------- Admin Loads ----------
class TestAdminLoads:
    def _make_load(self, http):
        payload = {
            "goods_type": "TEST Cement",
            "weight_quantity": "20 tonnes",
            "pickup_location": "Jabalpur",
            "drop_location": "Nagpur",
            "pickup_date": "2026-02-05",
            "truck_type_required": "Open Body",
            "contact_number": "9000000000",
            "rate": "",
            "notes": "TEST",
        }
        r = http.post(f"{API}/loads", json=payload)
        assert r.status_code == 200
        return r.json()

    def test_admin_load_no_token(self, http):
        load = self._make_load(http)
        r = requests.patch(f"{API}/admin/loads/{load['id']}", json={"status": "approved"})
        assert r.status_code == 401

    def test_admin_update_and_delete_load(self, http, auth_headers):
        load = self._make_load(http)
        r = http.patch(f"{API}/admin/loads/{load['id']}", headers=auth_headers, json={"status": "approved"})
        assert r.status_code == 200 and r.json()["status"] == "approved"
        d = http.delete(f"{API}/admin/loads/{load['id']}", headers=auth_headers)
        assert d.status_code == 200


# ---------- Driver Loyalty ----------
class TestDriverLoyalty:
    def test_loyalty_end_to_end(self, http, auth_headers):
        mobile = f"9{uuid.uuid4().int % 10**9:09d}"
        # 6 trips
        last = None
        for i in range(1, 7):
            r = http.post(f"{API}/admin/trips/complete", headers=auth_headers,
                          json={"mobile": mobile, "driver_name": "TEST LOYAL"})
            assert r.status_code == 200
            last = r.json()
            assert last["trips_completed"] == i
        assert last["eligible_for_gift"] is True
        # list drivers
        r = http.get(f"{API}/admin/drivers", headers=auth_headers)
        assert r.status_code == 200
        driver = next((d for d in r.json()["drivers"] if d["mobile"] == mobile), None)
        assert driver is not None and driver["trips_completed"] == 6
        # eligible list
        r = http.get(f"{API}/admin/drivers/eligible", headers=auth_headers)
        assert any(d["mobile"] == mobile for d in r.json()["drivers"])
        # reset
        r = http.post(f"{API}/admin/drivers/{mobile}/reset", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["trips_completed"] == 0 and d["gifts_given"] == 1
        # verify not in eligible anymore
        r = http.get(f"{API}/admin/drivers/eligible", headers=auth_headers)
        assert not any(dd["mobile"] == mobile for dd in r.json()["drivers"])


# ---------- Trucks Auto-Driver ----------
class TestTrucksAutoDriver:
    def test_post_truck_creates_driver(self, http, auth_headers):
        mobile = f"9{uuid.uuid4().int % 10**9:09d}"
        payload = {
            "driver_name": "TEST AutoDrv",
            "mobile": mobile,
            "truck_number": f"AUTO-{uuid.uuid4().hex[:6].upper()}",
            "truck_type": "Open Body",
            "truck_length": "20",
            "weight_capacity": 12.0,
            "current_location": "Jabalpur",
            "preferred_destination": "Indore",
            "available_from": "2026-02-01",
            "notes": "",
        }
        r = http.post(f"{API}/trucks", json=payload)
        assert r.status_code == 200
        truck_id = r.json()["id"]
        # driver row should exist with trips_completed=0
        r2 = http.get(f"{API}/admin/drivers", headers=auth_headers)
        assert r2.status_code == 200
        drv = next((d for d in r2.json()["drivers"] if d["mobile"] == mobile), None)
        assert drv is not None, f"Driver {mobile} not created"
        assert drv["trips_completed"] == 0
        assert drv["gifts_given"] == 0
        # cleanup
        http.delete(f"{API}/admin/trucks/{truck_id}", headers=auth_headers)


# ---------- Stats ----------
class TestStats:
    def test_stats_shape(self, http):
        r = http.get(f"{API}/stats")
        assert r.status_code == 200
        d = r.json()
        for k in ("trucks", "loads", "pending_trucks", "pending_loads", "pending_total"):
            assert k in d
        assert d["pending_total"] == d["pending_trucks"] + d["pending_loads"]
