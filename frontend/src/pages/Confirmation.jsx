import { useLocation, Link, Navigate } from "react-router-dom";
import { CheckCircle2, MessageCircle, Home, ListChecks } from "lucide-react";
import { COMPANY_WA_NUMBER, waLink, openWa, truckWaMessage, loadWaMessage } from "@/lib/wa";
import BreakdownAssist from "@/components/BreakdownAssist";

export default function Confirmation() {
  const { state } = useLocation();
  if (!state?.item) return <Navigate to="/" replace />;

  const isTruck = state.kind === "truck";
  const item = state.item;
  const message = isTruck ? truckWaMessage(item) : loadWaMessage(item);
  const wa = waLink(COMPANY_WA_NUMBER, message);

  return (
    <div className="st-container py-10 sm:py-16" data-testid="confirmation-page">
      <div className="max-w-2xl mx-auto st-card text-center">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto" style={{ backgroundColor: "#DCFCE7" }}>
          <CheckCircle2 size={40} style={{ color: "#16A34A" }} />
        </div>
        <h1 className="heading mt-4 text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>
          {isTruck ? "Truck Registered!" : "Load Posted!"}
        </h1>
        <p className="text-sm uppercase tracking-widest opacity-70 mt-1">
          {isTruck ? "आपका ट्रक रजिस्टर हो गया है" : "आपका माल पोस्ट हो गया है"}
        </p>

        <p className="mt-5 text-gray-700">
          Send your details to <strong>SIYARAM TRANSPORT</strong> on WhatsApp so we can confirm and connect you faster.
        </p>

        <div className="mt-6 text-left bg-gray-50 border border-gray-100 rounded-lg p-4 text-sm" data-testid="confirmation-summary">
          <pre className="whitespace-pre-wrap font-[Hind] text-[13px] text-gray-800">{message}</pre>
        </div>

        <a
          href={wa}
          onClick={openWa(wa)}
          target="_blank"
          rel="noopener noreferrer"
          className="st-btn-whatsapp mt-6"
          data-testid="send-whatsapp-btn"
        >
          <MessageCircle size={22} /> Send via WhatsApp (+91 89598 71787)
        </a>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link to="/" className="st-btn-outline" data-testid="back-home-btn">
            <Home size={18} /> Back to Home
          </Link>
          <Link to="/listings" className="st-btn-secondary" data-testid="view-listings-btn">
            <ListChecks size={18} /> View Listings
          </Link>
        </div>
      </div>

      {/* Breakdown / Roadside Assistance */}
      <div className="max-w-2xl mx-auto mt-6" data-testid="confirmation-assist">
        <BreakdownAssist location={isTruck ? item.current_location : item.pickup_location} testIdPrefix="confirm-assist" />
      </div>
    </div>
  );
}
