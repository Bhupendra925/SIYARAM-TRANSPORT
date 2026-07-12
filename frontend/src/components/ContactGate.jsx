import { useState } from "react";
import { Phone, MessageCircle, IndianRupee, Lock, CheckCircle2, ShieldCheck, Copy } from "lucide-react";
import { toast } from "sonner";
import { openWa, waLink, COMPANY_PHONE, COMPANY_WA_NUMBER } from "@/lib/wa";

const UPI_ID = "vicky.sondhiya@ybl";
const UPI_PAYEE = "Siyaram Transport";

function buildUpiLink() {
  // amount intentionally omitted — admin/user decides at payment time
  const params = new URLSearchParams({ pa: UPI_ID, pn: UPI_PAYEE, cu: "INR" });
  return `upi://pay?${params.toString()}`;
}

/**
 * Gates the driver / shipper Call+WhatsApp behind a small commission-payment
 * step. Shows a bilingual note, the UPI ID, a "Pay Commission" deep-link,
 * and Siyaram Transport's own Call/WhatsApp so the user can confirm details
 * before or after paying. Once the user clicks "I've paid — show contact",
 * the underlying contact controls are revealed.
 */
export default function ContactGate({
  contactNumber,
  contactWhatsAppUrl,
  contactCallTestId,
  contactWhatsAppTestId,
  gatePrefix = "gate",
}) {
  const [revealed, setRevealed] = useState(false);

  const upiUrl = buildUpiLink();
  const helpMsg = `Hi Siyaram Transport, mujhe booking confirm karne mein help chahiye. UPI paid to ${UPI_ID}.`;
  const helpWa = waLink(COMPANY_WA_NUMBER, helpMsg);

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      toast.success("UPI ID copied");
    } catch {
      toast.info(UPI_ID);
    }
  };

  if (revealed) {
    return (
      <div className="grid grid-cols-2 gap-3 pt-1" data-testid={`${gatePrefix}-revealed`}>
        <a href={`tel:${contactNumber}`} className="st-btn-call" data-testid={contactCallTestId}>
          <Phone size={18} /> Call
        </a>
        <a
          href={contactWhatsAppUrl}
          onClick={openWa(contactWhatsAppUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="st-btn-whatsapp"
          data-testid={contactWhatsAppTestId}
        >
          <MessageCircle size={18} /> WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border p-4 flex flex-col gap-3"
      style={{ borderColor: "rgba(245,166,35,0.35)", backgroundColor: "#FFF8E8" }}
      data-testid={`${gatePrefix}-panel`}
    >
      <div className="flex items-start gap-2">
        <div className="w-8 h-8 rounded-md flex items-center justify-center shrink-0 text-slate-900" style={{ backgroundColor: "#F5A623" }}>
          <Lock size={16} />
        </div>
        <div className="text-[13px] leading-snug">
          <div className="font-semibold" style={{ color: "#0F6E6E" }} data-testid={`${gatePrefix}-msg-en`}>
            Pay commission to confirm booking
          </div>
          <div className="text-slate-700" data-testid={`${gatePrefix}-msg-hi`}>
            Booking confirm karne ke liye commission pay karein
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 bg-white rounded-lg px-3 py-2 border" style={{ borderColor: "rgba(15,110,110,0.15)" }}>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-slate-500">UPI ID</div>
          <div className="font-semibold truncate" style={{ color: "#0F6E6E" }} data-testid={`${gatePrefix}-upi-id`}>{UPI_ID}</div>
        </div>
        <button
          onClick={copyUpi}
          type="button"
          className="p-2 rounded-md hover:bg-slate-100 shrink-0"
          aria-label="Copy UPI ID"
          data-testid={`${gatePrefix}-copy-upi`}
        >
          <Copy size={14} className="text-slate-600" />
        </button>
      </div>

      <a
        href={upiUrl}
        onClick={openWa(upiUrl)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 h-12 rounded-lg font-semibold text-slate-900 transition-all duration-200 hover:scale-[1.02]"
        style={{ backgroundColor: "#F5A623", boxShadow: "0 4px 14px rgba(245,166,35,0.35)" }}
        data-testid={`${gatePrefix}-pay-btn`}
      >
        <IndianRupee size={18} /> Pay Commission
      </a>

      <div className="grid grid-cols-2 gap-2">
        <a
          href={`tel:${COMPANY_PHONE}`}
          className="inline-flex items-center justify-center gap-1.5 h-11 rounded-lg font-semibold text-sm bg-white transition-all duration-200 hover:scale-[1.02]"
          style={{ color: "#0F6E6E", border: "2px solid #0F6E6E" }}
          data-testid={`${gatePrefix}-siyaram-call`}
        >
          <Phone size={14} /> Siyaram {COMPANY_PHONE}
        </a>
        <a
          href={helpWa}
          onClick={openWa(helpWa)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 h-11 rounded-lg font-semibold text-sm text-white transition-all duration-200 hover:scale-[1.02]"
          style={{ backgroundColor: "#25D366" }}
          data-testid={`${gatePrefix}-siyaram-whatsapp`}
        >
          <MessageCircle size={14} /> Siyaram WA
        </a>
      </div>

      <button
        type="button"
        onClick={() => setRevealed(true)}
        className="inline-flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-[1.01]"
        style={{ backgroundColor: "#0F6E6E", color: "white" }}
        data-testid={`${gatePrefix}-reveal-btn`}
      >
        <CheckCircle2 size={14} /> I've paid — Show contact
      </button>

      <div className="flex items-start gap-1.5 text-[11px] text-slate-600">
        <ShieldCheck size={12} className="mt-0.5 shrink-0" style={{ color: "#0F6E6E" }} />
        <span>Verified transport network. Pay only through this UPI ID for a confirmed booking.</span>
      </div>
    </div>
  );
}
