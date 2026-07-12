import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, LogIn, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function AdminLogin() {
  const [email, setEmail] = useState("admin@siyaram.local");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/login", { email, password });
      // Auth token is now delivered as an httpOnly cookie by the backend.
      // We keep a lightweight non-sensitive flag so the app can tell UI-state
      // (e.g. show admin nav) without touching the token itself.
      localStorage.setItem("st_admin_email", email);
      toast.success("Welcome, Admin");
      navigate("/admin");
    } catch (err) {
      const msg = err?.response?.data?.detail || "Login failed";
      toast.error(typeof msg === "string" ? msg : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="st-container py-10 sm:py-16" data-testid="admin-login-page">
      <div className="max-w-md mx-auto st-card">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#0F6E6E" }}>
            <ShieldCheck size={22} />
          </div>
          <div>
            <h1 className="heading text-2xl sm:text-3xl font-bold uppercase" style={{ color: "#0F6E6E" }}>Admin Login</h1>
            <p className="text-xs uppercase tracking-widest opacity-70">Restricted access</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4" data-testid="admin-login-form">
          <div>
            <label className="st-label">Email</label>
            <input className="st-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid="input-admin-email" />
          </div>
          <div>
            <label className="st-label">Password</label>
            <input className="st-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" data-testid="input-admin-password" />
          </div>
          <button type="submit" disabled={loading} className="st-btn-primary disabled:opacity-60" data-testid="admin-login-btn">
            {loading ? "Signing in..." : (<><LogIn size={18} /> Sign In</>)}
          </button>
        </form>

        <div className="mt-4 text-xs text-gray-500 flex items-start gap-2">
          <Lock size={14} className="mt-0.5" /> Your session stays active for 24 hours.
        </div>
      </div>
    </div>
  );
}
