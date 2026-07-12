import { useState } from "react";
import { Wrench, MapPin, Utensils, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { openExternal, truckRepairMapsUrl, mechanicMapsUrl, zomatoUrl, swiggyUrl } from "@/lib/external";

export default function BreakdownAssist({ location, compact = false, testIdPrefix = "assist" }) {
  const [open, setOpen] = useState(!compact);

  const mechanicUrl = mechanicMapsUrl(location);
  const repairUrl = truckRepairMapsUrl(location);
  const zUrl = zomatoUrl(location);
  const sUrl = swiggyUrl(location);

  return (
    <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: "#FBD5C6", backgroundColor: "#FFF7F2" }} data-testid={`${testIdPrefix}-widget`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
        data-testid={`${testIdPrefix}-toggle`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "#E85D25" }}>
            <AlertTriangle size={18} />
          </div>
          <div className="leading-tight">
            <div className="heading text-base font-bold uppercase" style={{ color: "#0C447C" }}>Need help? Truck broken down?</div>
            <div className="text-[11px] uppercase tracking-widest opacity-70">रास्ते में सहायता — Roadside assistance</div>
          </div>
        </div>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="px-4 pb-4 grid gap-3 sm:grid-cols-2" data-testid={`${testIdPrefix}-actions`}>
          <a
            href={mechanicUrl}
            onClick={openExternal(mechanicUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 rounded-lg font-bold text-white"
            style={{ backgroundColor: "#0C447C" }}
            data-testid={`${testIdPrefix}-find-mechanic`}
          >
            <MapPin size={18} /> Find Nearby Mechanic
          </a>
          <a
            href={repairUrl}
            onClick={openExternal(repairUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 rounded-lg font-bold"
            style={{ backgroundColor: "white", color: "#0C447C", border: "2px solid #0C447C" }}
            data-testid={`${testIdPrefix}-find-repair`}
          >
            <Wrench size={18} /> Truck Repair Shops
          </a>
          <a
            href={zUrl}
            onClick={openExternal(zUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 rounded-lg font-bold text-white"
            style={{ backgroundColor: "#E23744" }}
            data-testid={`${testIdPrefix}-order-zomato`}
          >
            <Utensils size={18} /> Order via Zomato
          </a>
          <a
            href={sUrl}
            onClick={openExternal(sUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 rounded-lg font-bold text-white"
            style={{ backgroundColor: "#FC8019" }}
            data-testid={`${testIdPrefix}-order-swiggy`}
          >
            <Utensils size={18} /> Order via Swiggy
          </a>
          {location && (
            <div className="sm:col-span-2 text-xs text-gray-600" data-testid={`${testIdPrefix}-location-note`}>
              Location used: <span className="font-semibold" style={{ color: "#0C447C" }}>{location}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
