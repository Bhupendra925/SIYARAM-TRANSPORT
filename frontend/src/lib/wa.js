// WhatsApp helpers for SIYARAM TRANSPORT
export const COMPANY_WA_NUMBER = "918959871787"; // international format, no +
export const COMPANY_PHONE = "8959871787";
export const COMPANY_EMAIL = "vickysondhiya075@gmail.com";
export const COMPANY_ADDRESS = "Katangi Bypass, Jabalpur";

export function waLink(number, text) {
  const num = String(number).replace(/[^0-9]/g, "");
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${num}?text=${encoded}`;
}

// Force-open a WhatsApp link in a real top-level tab so it doesn't get
// blocked when the app is rendered inside a preview iframe (api.whatsapp.com
// returns X-Frame-Options: DENY which prevents iframe navigation).
export function openWa(url) {
  return (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      const w = window.open(url, "_blank", "noopener,noreferrer");
      if (w) return;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("openWa: window.open failed", err);
    }
    // Fallback: break out of iframe to the top window
    try {
      if (window.top && window.top !== window) {
        window.top.location.href = url;
        return;
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("openWa: window.top navigation failed", err);
    }
    window.location.href = url;
  };
}

export function truckWaMessage(t) {
  return (
    `*SIYARAM TRANSPORT — New Truck Registration*\n\n` +
    `👤 Driver: ${t.driver_name}\n` +
    `📱 Mobile: ${t.mobile}\n` +
    `🚛 Truck No: ${t.truck_number}\n` +
    `🧱 Type: ${t.truck_type}\n` +
    `📏 Length: ${t.truck_length} ft\n` +
    `⚖️ Capacity: ${t.weight_capacity} tonnes\n` +
    `📍 From: ${t.current_location}\n` +
    `🎯 To: ${t.preferred_destination}\n` +
    `📅 Available From: ${t.available_from}\n` +
    (t.notes ? `📝 Notes: ${t.notes}\n` : "")
  );
}

export function loadWaMessage(l) {
  return (
    `*SIYARAM TRANSPORT — New Load Posted*\n\n` +
    `📦 Goods: ${l.goods_type}\n` +
    `⚖️ Weight/Qty: ${l.weight_quantity}\n` +
    `📍 Pickup: ${l.pickup_location}\n` +
    `🎯 Drop: ${l.drop_location}\n` +
    `📅 Pickup Date: ${l.pickup_date}\n` +
    `🚛 Truck Required: ${l.truck_type_required}\n` +
    `📱 Contact: ${l.contact_number}\n` +
    (l.rate ? `💰 Rate: ${l.rate}\n` : "") +
    (l.notes ? `📝 Notes: ${l.notes}\n` : "")
  );
}

export function truckInquiryMessage(t) {
  return (
    `Hi ${t.driver_name}, I saw your truck listing on SIYARAM TRANSPORT.\n\n` +
    `🚛 ${t.truck_number} (${t.truck_type}, ${t.truck_length}ft, ${t.weight_capacity}T)\n` +
    `📍 ${t.current_location} → ${t.preferred_destination}\n` +
    `📅 Available: ${t.available_from}\n\n` +
    `Is this truck still available?`
  );
}

export function loadInquiryMessage(l) {
  return (
    `Hi, I saw your load posting on SIYARAM TRANSPORT.\n\n` +
    `📦 ${l.goods_type} — ${l.weight_quantity}\n` +
    `📍 ${l.pickup_location} → ${l.drop_location}\n` +
    `📅 ${l.pickup_date}\n\n` +
    `Is this load still available?`
  );
}
