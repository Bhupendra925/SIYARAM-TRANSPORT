import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, KeyRound, CheckCircle2, XCircle, Trash2, PackageCheck, Gift, RefreshCw, Truck as TruckIcon, Package, Bell, X, Users } from "lucide-react";
import { api } from "@/lib/api";

function StatCard({ label, value, testId, accent }) {
  return (
    <div className="st-card" data-testid={testId}>
      <div className="text-xs uppercase tracking-widest opacity-70">{label}</div>
      <div className="heading text-3xl font-extrabold mt-1" style={{ color: accent || "#0C447C" }}>{value}</div>
    </div>
  );
}

function ChangePasswordDialog({ open, onClose }) {
  const [oldPassword, setOld] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/change-password", { old_password: oldPassword, new_password: newPassword });
      toast.success("Password updated");
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Update failed");
    } finally { setLoading(false); }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose} data-testid="change-password-dialog">
      <div className="st-card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="heading text-lg font-bold uppercase" style={{ color: "#0C447C" }}>Change Password</div>
          <button onClick={onClose} data-testid="close-change-password"><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="mt-4 grid gap-3">
          <div>
            <label className="st-label">Old Password</label>
            <input type="password" className="st-input" value={oldPassword} onChange={(e) => setOld(e.target.value)} data-testid="input-old-password" />
          </div>
          <div>
            <label className="st-label">New Password</label>
            <input type="password" className="st-input" value={newPassword} onChange={(e) => setNew(e.target.value)} data-testid="input-new-password" />
          </div>
          <div>
            <label className="st-label">Confirm New Password</label>
            <input type="password" className="st-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} data-testid="input-confirm-password" />
          </div>
          <button disabled={loading} className="st-btn-primary" data-testid="submit-change-password">
            {loading ? "Saving..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Admin() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState("trucks");
  const [trucks, setTrucks] = useState([]);
  const [loads, setLoads] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [stats, setStats] = useState({});
  const [pwOpen, setPwOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [t, l, d, s] = await Promise.all([
        api.get("/trucks"),
        api.get("/loads"),
        api.get("/admin/drivers"),
        api.get("/stats"),
      ]);
      setTrucks(t.data);
      setLoads(l.data);
      setDrivers(d.data.drivers || []);
      setStats(s.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        if (cancelled) return;
        setMe(data);
        await refresh();
      } catch {
        if (!cancelled) navigate("/admin/login");
      }
    })();
    // If any /api/* call gets 401 later, api.js dispatches this event
    // so we can send the user back to the login page without stale UI.
    const onUnauth = () => navigate("/admin/login");
    window.addEventListener("st-admin-unauthorized", onUnauth);
    return () => {
      cancelled = true;
      window.removeEventListener("st-admin-unauthorized", onUnauth);
    };
  }, [navigate, refresh]);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("Logout call failed, clearing local state anyway", e);
    }
    localStorage.removeItem("st_admin_email");
    navigate("/admin/login");
  };

  const setTruckStatus = async (id, status) => {
    try {
      await api.patch(`/admin/trucks/${id}`, { status });
      toast.success(`Truck ${status}`);
      await refresh();
    } catch { toast.error("Update failed"); }
  };
  const deleteTruck = async (id) => {
    if (!window.confirm("Delete this truck listing?")) return;
    try {
      await api.delete(`/admin/trucks/${id}`);
      toast.success("Truck deleted");
      await refresh();
    } catch { toast.error("Delete failed"); }
  };
  const setLoadStatus = async (id, status) => {
    try {
      await api.patch(`/admin/loads/${id}`, { status });
      toast.success(`Load ${status}`);
      await refresh();
    } catch { toast.error("Update failed"); }
  };
  const deleteLoad = async (id) => {
    if (!window.confirm("Delete this load?")) return;
    try {
      await api.delete(`/admin/loads/${id}`);
      toast.success("Load deleted");
      await refresh();
    } catch { toast.error("Delete failed"); }
  };

  const markTrip = async (t) => {
    try {
      const { data } = await api.post("/admin/trips/complete", { mobile: t.mobile, driver_name: t.driver_name });
      toast.success(`Trip #${data.trips_completed} recorded for ${t.driver_name}`);
      if (data.eligible_for_gift) toast.info("🎁 Driver is now eligible for the free dress gift!");
      await refresh();
    } catch { toast.error("Failed to record trip"); }
  };

  const resetDriver = async (mobile) => {
    if (!window.confirm("Reset trip counter (mark gift given)?")) return;
    try {
      await api.post(`/admin/drivers/${mobile}/reset`);
      toast.success("Counter reset. Gift recorded.");
      await refresh();
    } catch { toast.error("Reset failed"); }
  };

  const driverByMobile = useMemo(() => {
    const map = {};
    for (const d of drivers) map[d.mobile] = d;
    return map;
  }, [drivers]);

  const eligibleDrivers = useMemo(() => drivers.filter((d) => (d.trips_completed || 0) >= 6), [drivers]);
  const pendingBadge = stats.pending_total || 0;

  if (!me) return <div className="st-container py-16 text-gray-500" data-testid="admin-loading">Loading admin...</div>;

  return (
    <div className="st-container py-6 sm:py-10" data-testid="admin-page">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>Admin Dashboard</h1>
          <p className="text-xs uppercase tracking-widest opacity-70">Signed in as {me.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button className="inline-flex items-center gap-2 h-11 px-4 rounded-md font-semibold bg-white" style={{ color: "#0C447C", border: "2px solid #0C447C" }} data-testid="notifications-btn">
              <Bell size={16} /> Alerts
              {pendingBadge > 0 && (
                <span className="ml-1 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-full text-white text-xs font-bold" style={{ backgroundColor: "#E85D25" }} data-testid="notification-badge">
                  {pendingBadge}
                </span>
              )}
            </button>
          </div>
          <button onClick={() => setPwOpen(true)} className="inline-flex items-center gap-2 h-11 px-4 rounded-md font-semibold bg-white" style={{ color: "#0C447C", border: "2px solid #0C447C" }} data-testid="change-password-btn">
            <KeyRound size={16} /> Change Password
          </button>
          <button onClick={logout} className="inline-flex items-center gap-2 h-11 px-4 rounded-md font-semibold text-white" style={{ backgroundColor: "#E85D25" }} data-testid="logout-btn">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-3 grid-cols-2 md:grid-cols-4">
        <StatCard label="Total Trucks" value={stats.trucks || 0} testId="stat-trucks" />
        <StatCard label="Total Loads" value={stats.loads || 0} testId="stat-loads" />
        <StatCard label="Pending Approvals" value={pendingBadge} testId="stat-pending" accent="#E85D25" />
        <StatCard label="Gift-Eligible Drivers" value={eligibleDrivers.length} testId="stat-eligible" accent="#16A34A" />
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2" data-testid="admin-tabs">
        {[
          { k: "trucks", label: "Trucks", icon: <TruckIcon size={14} /> },
          { k: "loads", label: "Loads", icon: <Package size={14} /> },
          { k: "loyalty", label: "Driver Loyalty", icon: <Users size={14} /> },
          { k: "gifts", label: `Gift-Eligible (${eligibleDrivers.length})`, icon: <Gift size={14} /> },
        ].map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} data-testid={`admin-tab-${t.k}`}
            className={`inline-flex items-center gap-2 h-10 px-4 rounded-md font-bold text-sm uppercase`}
            style={{ backgroundColor: tab === t.k ? "#0C447C" : "white", color: tab === t.k ? "white" : "#0C447C", border: "2px solid #0C447C" }}
          >
            {t.icon} {t.label}
          </button>
        ))}
        <button onClick={refresh} className="ml-auto inline-flex items-center gap-2 h-10 px-3 rounded-md text-sm font-semibold" style={{ color: "#0C447C" }} data-testid="refresh-btn">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Trucks */}
      {tab === "trucks" && (
        <div className="mt-4 grid gap-3" data-testid="admin-trucks-panel">
          {trucks.length === 0 ? (
            <div className="st-card text-center py-10 text-gray-500">No trucks registered yet.</div>
          ) : trucks.map((t) => {
            const d = driverByMobile[t.mobile];
            return (
              <div key={t.id} className="st-card flex flex-col md:flex-row md:items-center gap-4" data-testid={`admin-truck-row-${t.id}`}>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="heading text-lg font-bold uppercase" style={{ color: "#0C447C" }}>{t.truck_number}</span>
                    <span className="st-chip st-chip-orange">{t.truck_type}</span>
                    <span className={`st-chip ${t.status === 'approved' ? 'st-chip-green' : t.status === 'rejected' ? 'st-chip-orange' : 'st-chip-blue'}`}>{t.status}</span>
                    {d && d.trips_completed >= 6 && <span className="st-chip st-chip-green"><Gift size={12} /> Eligible</span>}
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    <span className="font-semibold">{t.driver_name}</span> • {t.mobile} • {t.truck_length}ft • {t.weight_capacity}T
                  </div>
                  <div className="text-sm text-gray-600">{t.current_location} → {t.preferred_destination} • Available {t.available_from}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Trips: <span className="font-semibold" style={{ color: "#0C447C" }}>{d ? d.trips_completed : 0}</span> / 6 • Gifts given: {d ? d.gifts_given : 0}
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-2 md:min-w-[280px]">
                  {t.status !== "approved" && (
                    <button onClick={() => setTruckStatus(t.id, "approved")} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#16A34A" }} data-testid={`approve-truck-${t.id}`}>
                      <CheckCircle2 size={14} /> Approve
                    </button>
                  )}
                  {t.status !== "rejected" && (
                    <button onClick={() => setTruckStatus(t.id, "rejected")} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold" style={{ color: "#E85D25", border: "2px solid #E85D25", backgroundColor: "white" }} data-testid={`reject-truck-${t.id}`}>
                      <XCircle size={14} /> Reject
                    </button>
                  )}
                  <button onClick={() => markTrip(t)} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#0C447C" }} data-testid={`mark-trip-${t.id}`}>
                    <PackageCheck size={14} /> Mark Trip
                  </button>
                  <button onClick={() => deleteTruck(t.id)} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold" style={{ color: "#E85D25", border: "2px solid #FBD5C6", backgroundColor: "white" }} data-testid={`delete-truck-${t.id}`}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Loads */}
      {tab === "loads" && (
        <div className="mt-4 grid gap-3" data-testid="admin-loads-panel">
          {loads.length === 0 ? (
            <div className="st-card text-center py-10 text-gray-500">No loads posted yet.</div>
          ) : loads.map((l) => (
            <div key={l.id} className="st-card flex flex-col md:flex-row md:items-center gap-4" data-testid={`admin-load-row-${l.id}`}>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="heading text-lg font-bold uppercase" style={{ color: "#0C447C" }}>{l.goods_type}</span>
                  <span className="st-chip st-chip-orange">{l.truck_type_required}</span>
                  <span className={`st-chip ${l.status === 'approved' ? 'st-chip-green' : l.status === 'rejected' ? 'st-chip-orange' : 'st-chip-blue'}`}>{l.status}</span>
                </div>
                <div className="text-sm text-gray-700 mt-1">{l.weight_quantity} • {l.pickup_location} → {l.drop_location} • Pickup {l.pickup_date}</div>
                <div className="text-xs text-gray-500 mt-1">Contact: {l.contact_number}{l.rate ? ` • Rate: ${l.rate}` : ""}</div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-1 lg:grid-cols-3 gap-2 md:min-w-[280px]">
                {l.status !== "approved" && (
                  <button onClick={() => setLoadStatus(l.id, "approved")} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#16A34A" }} data-testid={`approve-load-${l.id}`}>
                    <CheckCircle2 size={14} /> Approve
                  </button>
                )}
                {l.status !== "rejected" && (
                  <button onClick={() => setLoadStatus(l.id, "rejected")} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold" style={{ color: "#E85D25", border: "2px solid #E85D25", backgroundColor: "white" }} data-testid={`reject-load-${l.id}`}>
                    <XCircle size={14} /> Reject
                  </button>
                )}
                <button onClick={() => deleteLoad(l.id)} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold" style={{ color: "#E85D25", border: "2px solid #FBD5C6", backgroundColor: "white" }} data-testid={`delete-load-${l.id}`}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loyalty */}
      {tab === "loyalty" && (
        <div className="mt-4 st-card" data-testid="admin-loyalty-panel">
          <div className="heading text-lg font-bold uppercase mb-3" style={{ color: "#0C447C" }}>All Drivers</div>
          {drivers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No drivers yet.</div>
          ) : (
            <div className="grid gap-3">
              {drivers.map((d) => (
                <div key={d.mobile} className="flex flex-col sm:flex-row sm:items-center gap-3 py-3 border-b border-gray-100 last:border-0" data-testid={`driver-row-${d.mobile}`}>
                  <div className="flex-1">
                    <div className="font-bold" style={{ color: "#0C447C" }}>{d.name || "Unnamed"} <span className="text-xs opacity-70 font-normal">• {d.mobile}</span></div>
                    <div className="text-xs text-gray-600">Trips: <span className="font-semibold">{d.trips_completed}</span> / 6 • Gifts given: {d.gifts_given || 0}</div>
                    <div className="mt-1 w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-2" style={{ width: `${Math.min(100, ((d.trips_completed || 0) / 6) * 100)}%`, backgroundColor: (d.trips_completed || 0) >= 6 ? "#16A34A" : "#E85D25" }} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => markTrip({ mobile: d.mobile, driver_name: d.name })} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#0C447C" }} data-testid={`loyalty-mark-trip-${d.mobile}`}>
                      <PackageCheck size={14} /> +1 Trip
                    </button>
                    {(d.trips_completed || 0) >= 6 && (
                      <button onClick={() => resetDriver(d.mobile)} className="inline-flex items-center justify-center gap-1 h-10 px-3 rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#16A34A" }} data-testid={`loyalty-reset-${d.mobile}`}>
                        <Gift size={14} /> Gift Given · Reset
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Gift Eligible */}
      {tab === "gifts" && (
        <div className="mt-4 st-card" data-testid="admin-gifts-panel">
          <div className="heading text-lg font-bold uppercase mb-1" style={{ color: "#0C447C" }}>Eligible for Free Dress Gift 🎁</div>
          <div className="text-sm text-gray-600 mb-4">Drivers who have completed 6 or more trips. Give the gift, then click "Gift Given · Reset" to restart their counter.</div>
          {eligibleDrivers.length === 0 ? (
            <div className="text-center py-10 text-gray-500" data-testid="no-eligible">No drivers currently eligible. Encourage more trips!</div>
          ) : (
            <div className="grid gap-3">
              {eligibleDrivers.map((d) => (
                <div key={d.mobile} className="flex flex-col sm:flex-row sm:items-center gap-3 py-3 border-b border-gray-100 last:border-0" data-testid={`eligible-row-${d.mobile}`}>
                  <div className="flex-1">
                    <div className="font-bold" style={{ color: "#0C447C" }}>{d.name || "Unnamed"} <span className="text-xs opacity-70 font-normal">• {d.mobile}</span></div>
                    <div className="text-xs text-gray-600">Trips completed: <span className="font-bold" style={{ color: "#16A34A" }}>{d.trips_completed}</span></div>
                  </div>
                  <button onClick={() => resetDriver(d.mobile)} className="inline-flex items-center justify-center gap-1 h-10 px-4 rounded-md text-sm font-bold text-white" style={{ backgroundColor: "#16A34A" }} data-testid={`gift-reset-${d.mobile}`}>
                    <Gift size={14} /> Gift Given · Reset Counter
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ChangePasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  );
}
