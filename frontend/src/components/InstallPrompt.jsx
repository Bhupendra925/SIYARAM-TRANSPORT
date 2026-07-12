import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

/**
 * "Add to Home Screen" prompt — captures beforeinstallprompt and offers a
 * subtle bottom banner. Dismissal is remembered in localStorage for 7 days.
 */
const DISMISS_KEY = "st_pwa_dismissed_at";
const DISMISS_DAYS = 7;

function recentlyDismissed() {
  const at = parseInt(localStorage.getItem(DISMISS_KEY) || "0", 10);
  if (!at) return false;
  const days = (Date.now() - at) / (1000 * 60 * 60 * 24);
  return days < DISMISS_DAYS;
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      if (recentlyDismissed()) return;
      setDeferred(e);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (_) {}
    setDeferred(null);
    setVisible(false);
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <div className="fixed bottom-4 inset-x-4 z-50 max-w-md mx-auto st-card flex items-center gap-3 shadow-xl" data-testid="pwa-install-prompt">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: "#F5A623" }}>
        <Download size={18} className="text-slate-900" />
      </div>
      <div className="flex-1 leading-tight">
        <div className="font-semibold" style={{ color: "#0F6E6E" }}>Install Siyaram Transport</div>
        <div className="text-xs text-slate-600">Add to Home Screen for one-tap access.</div>
      </div>
      <button onClick={install} className="px-3 h-9 rounded-md font-semibold text-sm text-slate-900" style={{ backgroundColor: "#F5A623" }} data-testid="pwa-install-btn">Install</button>
      <button onClick={dismiss} aria-label="Dismiss" className="p-1 text-slate-500 hover:text-slate-800" data-testid="pwa-dismiss-btn"><X size={16} /></button>
    </div>
  );
}
