import { useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { api } from "@/lib/api";

export default function ChangePasswordDialog({ open, onClose }) {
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
    } finally {
      setLoading(false);
    }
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
