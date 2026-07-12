"""
Backend tests for SIYARAM TRANSPORT after Phase 2 code-review fixes.
Covers: rate-estimate (incl. >32T default tier), branches, cookie-based auth
(login sets httponly cookie, /auth/me, /auth/logout clears cookie), Bearer
header fallback, admin trucks/loads, driver loyalty, auto-driver, stats.
"""
import os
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
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@siyaram.local")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD")
if not ADMIN_PASSWORD:
    # Fallback to backend/.env for local runs
    env_path = "/app/backend/.env"
    try:
        with open(env_path) as f:
            for line in f:
                if line.startswith("ADMIN_PASSWORD="):
                    ADMIN_PASSWORD = line.strip().split("=", 1)[1].strip().strip('"')
                    break
    except OSError:
        pass
if not ADMIN_PASSWORD:
    raise RuntimeError("ADMIN_PASSWORD env var required for backend tests")

COOKIE_NAME = "st_admin_token"


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_session():
    """Session with cookie set after login — subsequent requests are authenticated."""
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    assert COOKIE_NAME in s.cookies, f"cookie {COOKIE_NAME} not set on session"
    return s


@pytest.fixture(scope="session")
def bearer_token(auth_session):
    """Extract the JWT from the session cookie for Bearer header fallback tests."""
    tok = auth_session.cookies.get(COOKIE_NAME)
    assert tok, "no cookie token available"
    return tok


# ---------- Rate Calculator ----------
class TestRateEstimate:
    def test_rate_estimate_18t(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 550, "weight_tonnes": 18})
        assert r.status_code == 200
        d = r.json()
        assert d["currency"] == "INR"
        assert d["per_km_low"] == 28 and d["per_km_high"] == 38
        assert d["estimated_low"] == 550 * 28
        assert d["estimated_high"] == 550 * 38

    def test_rate_estimate_3t_lower_tier(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 100, "weight_tonnes": 3})
        assert r.status_code == 200
        d = r.json()
        # 3T -> tier 0-5: 18-24
        assert d["per_km_low"] == 18 and d["per_km_high"] == 24

    def test_rate_estimate_8t_tier(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 100, "weight_tonnes": 8})
        assert r.status_code == 200
        d = r.json()
        assert d["per_km_low"] == 22 and d["per_km_high"] == 30

    def test_rate_estimate_25t_tier(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 200, "weight_tonnes": 25})
        assert r.status_code == 200
        d = r.json()
        assert d["per_km_low"] == 34 and d["per_km_high"] == 46

    def test_rate_estimate_over_32t_default(self, http):
        # 45T should hit the default 40-55 branch (>32T)
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 100, "weight_tonnes": 45})
        assert r.status_code == 200
        d = r.json()
        assert d["per_km_low"] == 40 and d["per_km_high"] == 55
        assert d["estimated_low"] == 4000 and d["estimated_high"] == 5500

    def test_rate_estimate_invalid_distance(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 0, "weight_tonnes": 10})
        assert r.status_code == 400

    def test_rate_estimate_invalid_weight(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": 100, "weight_tonnes": 0})
        assert r.status_code == 400

    def test_rate_estimate_negative(self, http):
        r = http.get(f"{API}/rate-estimate", params={"distance_km": -5, "weight_tonnes": 10})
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


# ---------- Auth (cookie-based) ----------
class TestAuthCookie:
    def test_login_sets_httponly_cookie(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        body = r.json()
        # No access_token in body anymore
        assert "access_token" not in body
        assert body.get("email") == ADMIN_EMAIL
        assert "id" in body
        # Set-Cookie header must set st_admin_token httponly
        set_cookie = r.headers.get("set-cookie", "")
        assert COOKIE_NAME in set_cookie, f"Set-Cookie header missing token: {set_cookie}"
        assert "HttpOnly" in set_cookie, f"Cookie is not HttpOnly: {set_cookie}"
        # Session cookie jar should contain the cookie
        assert COOKIE_NAME in s.cookies

    def test_login_wrong_password(self, http):
        r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong-password-xyz"})
        assert r.status_code == 401
        # No cookie set on failure
        assert COOKIE_NAME not in r.cookies

    def test_me_with_cookie(self, auth_session):
        r = auth_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert "password_hash" not in d
        assert "_id" not in d

    def test_me_without_auth(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_bearer_fallback(self, http, bearer_token):
        r = http.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {bearer_token}"})
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL

    def test_logout_clears_cookie(self):
        s = requests.Session()
        # login
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        assert COOKIE_NAME in s.cookies
        # authenticated request succeeds
        assert s.get(f"{API}/auth/me").status_code == 200
        # logout
        r2 = s.post(f"{API}/auth/logout")
        assert r2.status_code == 200
        # Cookie jar should now be empty for the auth cookie
        assert s.cookies.get(COOKIE_NAME) in (None, "")
        # /auth/me should now fail
        r3 = s.get(f"{API}/auth/me")
        assert r3.status_code == 401


class TestChangePassword:
    def test_change_password_wrong_old(self, auth_session):
        r = auth_session.post(f"{API}/auth/change-password",
                              json={"old_password": "definitely-wrong", "new_password": "abcdef123"})
        assert r.status_code == 400

    def test_change_password_success_and_revert(self):
        NEW = "TempPass_Cookie1!"
        s = requests.Session()
        # login with original
        assert s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}).status_code == 200
        # change to new
        r = s.post(f"{API}/auth/change-password",
                   json={"old_password": ADMIN_PASSWORD, "new_password": NEW})
        assert r.status_code == 200, f"change to new failed: {r.text}"
        # re-login with new
        s2 = requests.Session()
        r2 = s2.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": NEW})
        assert r2.status_code == 200, f"login with new failed: {r2.text}"
        # revert
        r3 = s2.post(f"{API}/auth/change-password", json={"old_password": NEW, "new_password": ADMIN_PASSWORD})
        assert r3.status_code == 200, f"revert failed: {r3.text}"
        # verify original works again
        r4 = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r4.status_code == 200


# ---------- Admin Trucks ----------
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

    def test_admin_update_truck_no_auth(self, http):
        truck, _ = self._make_truck(http)
        r = requests.patch(f"{API}/admin/trucks/{truck['id']}", json={"status": "approved"})
        assert r.status_code == 401

    def test_admin_update_and_delete_truck_cookie(self, http, auth_session):
        truck, _ = self._make_truck(http)
        r = auth_session.patch(f"{API}/admin/trucks/{truck['id']}", json={"status": "approved"})
        assert r.status_code == 200
        assert r.json()["status"] == "approved"
        g = http.get(f"{API}/trucks", params={"status": "approved"})
        assert any(t["id"] == truck["id"] for t in g.json())
        d = auth_session.delete(f"{API}/admin/trucks/{truck['id']}")
        assert d.status_code == 200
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

    def test_admin_load_no_auth(self, http):
        load = self._make_load(http)
        r = requests.patch(f"{API}/admin/loads/{load['id']}", json={"status": "approved"})
        assert r.status_code == 401

    def test_admin_update_and_delete_load_cookie(self, http, auth_session):
        load = self._make_load(http)
        r = auth_session.patch(f"{API}/admin/loads/{load['id']}", json={"status": "approved"})
        assert r.status_code == 200 and r.json()["status"] == "approved"
        d = auth_session.delete(f"{API}/admin/loads/{load['id']}")
        assert d.status_code == 200


# ---------- Driver Loyalty ----------
class TestDriverLoyalty:
    """Loyalty flow split into focused steps to keep individual test complexity low."""

    @staticmethod
    def _new_mobile() -> str:
        return f"9{uuid.uuid4().int % 10**9:09d}"

    @staticmethod
    def _complete_trip(session, mobile, name="TEST LOYAL"):
        r = session.post(f"{API}/admin/trips/complete", json={"mobile": mobile, "driver_name": name})
        assert r.status_code == 200
        return r.json()

    def _register_six_trips(self, auth_session, mobile):
        last = None
        for i in range(1, 7):
            last = self._complete_trip(auth_session, mobile)
            assert last["trips_completed"] == i
        return last

    def test_six_trips_marks_driver_eligible(self, auth_session):
        mobile = self._new_mobile()
        last = self._register_six_trips(auth_session, mobile)
        assert last["eligible_for_gift"] == True  # noqa: E712 — explicit True check for API contract

    def test_driver_appears_in_lists(self, auth_session):
        mobile = self._new_mobile()
        self._register_six_trips(auth_session, mobile)

        all_drivers = auth_session.get(f"{API}/admin/drivers").json()["drivers"]
        driver = next((d for d in all_drivers if d["mobile"] == mobile), None)
        assert driver is not None and driver["trips_completed"] == 6

        eligible = auth_session.get(f"{API}/admin/drivers/eligible").json()["drivers"]
        assert any(d["mobile"] == mobile for d in eligible)

    def test_reset_clears_counter_and_records_gift(self, auth_session):
        mobile = self._new_mobile()
        self._register_six_trips(auth_session, mobile)

        r = auth_session.post(f"{API}/admin/drivers/{mobile}/reset")
        assert r.status_code == 200
        payload = r.json()
        assert payload["trips_completed"] == 0
        assert payload["gifts_given"] == 1

        eligible = auth_session.get(f"{API}/admin/drivers/eligible").json()["drivers"]
        assert not any(dd["mobile"] == mobile for dd in eligible)


# ---------- Auto-Driver on Truck POST ----------
class TestTrucksAutoDriver:
    def test_post_truck_creates_driver(self, http, auth_session):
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
        r2 = auth_session.get(f"{API}/admin/drivers")
        assert r2.status_code == 200
        drv = next((d for d in r2.json()["drivers"] if d["mobile"] == mobile), None)
        assert drv is not None, f"Driver {mobile} not created"
        assert drv["trips_completed"] == 0
        assert drv["gifts_given"] == 0
        auth_session.delete(f"{API}/admin/trucks/{truck_id}")


# ---------- Stats ----------
class TestStats:
    def test_stats_shape(self, http):
        r = http.get(f"{API}/stats")
        assert r.status_code == 200
        d = r.json()
        for k in ("trucks", "loads", "pending_trucks", "pending_loads", "pending_total"):
            assert k in d
        assert d["pending_total"] == d["pending_trucks"] + d["pending_loads"]
