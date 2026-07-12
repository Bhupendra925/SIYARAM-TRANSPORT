import { useCallback, useEffect, useState } from "react";
import { Phone, MessageCircle, Truck as TruckIcon, Package, MapPin, Calendar, Ruler, Weight, Search, Filter, X, LifeBuoy } from "lucide-react";
import { api } from "@/lib/api";
import { waLink, openWa, truckInquiryMessage, loadInquiryMessage } from "@/lib/wa";
import BreakdownAssist from "@/components/BreakdownAssist";

const TRUCK_TYPES = ["All", "Open Body", "Container", "Trailer", "Tanker", "Other"];

function TruckCard({ t }) {
  const wa = waLink(t.mobile, truckInquiryMessage(t));
  const [assistOpen, setAssistOpen] = useState(false);
  return (
    <div className="st-card flex flex-col gap-3" data-testid={`truck-card-${t.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="heading text-xl font-bold uppercase" style={{ color: "#0C447C" }}>{t.truck_number}</div>
          <div className="text-xs uppercase tracking-widest opacity-70">{t.driver_name}</div>
        </div>
        <span className="st-chip st-chip-orange"><TruckIcon size={12} /> {t.truck_type}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-gray-700"><Ruler size={14} /> {t.truck_length} ft</div>
        <div className="flex items-center gap-2 text-gray-700"><Weight size={14} /> {t.weight_capacity} T</div>
        <div className="flex items-center gap-2 text-gray-700 col-span-2"><MapPin size={14} /> <span className="font-semibold" style={{ color: "#0C447C" }}>{t.current_location}</span> → <span className="font-semibold" style={{ color: "#E85D25" }}>{t.preferred_destination}</span></div>
        <div className="flex items-center gap-2 text-gray-700 col-span-2"><Calendar size={14} /> Available from {t.available_from}</div>
      </div>

      {t.notes && <div className="text-xs text-gray-600 bg-gray-50 rounded-md p-2 border border-gray-100">{t.notes}</div>}

      <div className="grid grid-cols-2 gap-3 pt-1">
        <a href={`tel:${t.mobile}`} className="st-btn-call" data-testid={`truck-call-${t.id}`}>
          <Phone size={18} /> Call
        </a>
        <a href={wa} onClick={openWa(wa)} target="_blank" rel="noopener noreferrer" className="st-btn-whatsapp" data-testid={`truck-whatsapp-${t.id}`}>
          <MessageCircle size={18} /> WhatsApp
        </a>
      </div>

      <button
        type="button"
        onClick={() => setAssistOpen((v) => !v)}
        className="inline-flex items-center justify-center gap-2 h-10 rounded-md text-xs font-bold uppercase tracking-wider"
        style={{ backgroundColor: "#FFF7F2", color: "#E85D25", border: "1px dashed #FBD5C6" }}
        data-testid={`truck-assist-toggle-${t.id}`}
      >
        <LifeBuoy size={14} /> {assistOpen ? "Hide" : "Need help? Roadside assistance"}
      </button>
      {assistOpen && (
        <BreakdownAssist location={t.current_location} testIdPrefix={`truck-assist-${t.id}`} />
      )}
    </div>
  );
}

function LoadCard({ l }) {
  const wa = waLink(l.contact_number, loadInquiryMessage(l));
  return (
    <div className="st-card flex flex-col gap-3" data-testid={`load-card-${l.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="heading text-xl font-bold uppercase" style={{ color: "#0C447C" }}>{l.goods_type}</div>
          <div className="text-xs uppercase tracking-widest opacity-70">{l.weight_quantity}</div>
        </div>
        <span className="st-chip st-chip-orange"><Package size={12} /> {l.truck_type_required}</span>
      </div>

      <div className="grid grid-cols-1 gap-2 text-sm">
        <div className="flex items-center gap-2 text-gray-700"><MapPin size={14} /> <span className="font-semibold" style={{ color: "#0C447C" }}>{l.pickup_location}</span> → <span className="font-semibold" style={{ color: "#E85D25" }}>{l.drop_location}</span></div>
        <div className="flex items-center gap-2 text-gray-700"><Calendar size={14} /> Pickup on {l.pickup_date}</div>
        {l.rate && <div className="text-sm"><span className="st-chip st-chip-green">Rate: {l.rate}</span></div>}
      </div>

      {l.notes && <div className="text-xs text-gray-600 bg-gray-50 rounded-md p-2 border border-gray-100">{l.notes}</div>}

      <div className="grid grid-cols-2 gap-3 pt-1">
        <a href={`tel:${l.contact_number}`} className="st-btn-call" data-testid={`load-call-${l.id}`}>
          <Phone size={18} /> Call
        </a>
        <a href={wa} onClick={openWa(wa)} target="_blank" rel="noopener noreferrer" className="st-btn-whatsapp" data-testid={`load-whatsapp-${l.id}`}>
          <MessageCircle size={18} /> WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function Listings() {
  const [tab, setTab] = useState("trucks");
  const [trucks, setTrucks] = useState([]);
  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [truckFilters, setTruckFilters] = useState({ location: "", destination: "", truck_type: "All", min_capacity: "" });
  const [loadFilters, setLoadFilters] = useState({ pickup: "", drop: "", truck_type: "All", date: "" });

  const loadTrucks = useCallback(async (overrideFilters) => {
    setLoading(true);
    try {
      const f = overrideFilters || truckFilters;
      const params = {};
      if (f.location) params.location = f.location;
      if (f.destination) params.destination = f.destination;
      if (f.truck_type && f.truck_type !== "All") params.truck_type = f.truck_type;
      if (f.min_capacity) params.min_capacity = parseFloat(f.min_capacity);
      const { data } = await api.get("/trucks", { params });
      setTrucks(data);
    } finally { setLoading(false); }
  }, [truckFilters]);

  const loadLoads = useCallback(async (overrideFilters) => {
    setLoading(true);
    try {
      const f = overrideFilters || loadFilters;
      const params = {};
      if (f.pickup) params.pickup = f.pickup;
      if (f.drop) params.drop = f.drop;
      if (f.truck_type && f.truck_type !== "All") params.truck_type = f.truck_type;
      if (f.date) params.date = f.date;
      const { data } = await api.get("/loads", { params });
      setLoads(data);
    } finally { setLoading(false); }
  }, [loadFilters]);

  // Only auto-fetch when the tab changes. Filters are text inputs that
  // require an explicit "Search" click, so we intentionally don't
  // re-fetch on every keystroke.
  useEffect(() => {
    if (tab === "trucks") loadTrucks();
    else loadLoads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const clearFilters = () => {
    if (tab === "trucks") setTruckFilters({ location: "", destination: "", truck_type: "All", min_capacity: "" });
    else setLoadFilters({ pickup: "", drop: "", truck_type: "All", date: "" });
  };

  const items = tab === "trucks" ? trucks : loads;

  return (
    <div className="st-container py-8 sm:py-12" data-testid="listings-page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>Live Listings</h1>
          <p className="text-sm uppercase tracking-widest opacity-70">ट्रक और माल की लाइव सूची</p>
        </div>
        <div className="inline-flex rounded-lg border-2 overflow-hidden" style={{ borderColor: "#0C447C" }} data-testid="listings-tabs">
          <button onClick={() => setTab("trucks")} className={`px-5 h-11 font-bold text-sm uppercase ${tab === "trucks" ? "text-white" : ""}`} style={{ backgroundColor: tab === "trucks" ? "#0C447C" : "white", color: tab === "trucks" ? "white" : "#0C447C" }} data-testid="tab-trucks">
            <TruckIcon size={16} className="inline mr-1.5 -mt-1" /> Trucks
          </button>
          <button onClick={() => setTab("loads")} className={`px-5 h-11 font-bold text-sm uppercase`} style={{ backgroundColor: tab === "loads" ? "#0C447C" : "white", color: tab === "loads" ? "white" : "#0C447C" }} data-testid="tab-loads">
            <Package size={16} className="inline mr-1.5 -mt-1" /> Loads
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 st-card" data-testid="filters-panel">
        <div className="flex items-center justify-between mb-3">
          <div className="inline-flex items-center gap-2 heading uppercase text-sm font-bold" style={{ color: "#0C447C" }}><Filter size={14} /> Filters</div>
          <button onClick={clearFilters} className="text-xs font-semibold inline-flex items-center gap-1" style={{ color: "#E85D25" }} data-testid="clear-filters-btn"><X size={12} /> Clear</button>
        </div>
        {tab === "trucks" ? (
          <div className="grid gap-3 sm:grid-cols-4">
            <input className="st-input" placeholder="From (location)" value={truckFilters.location} onChange={(e) => setTruckFilters({ ...truckFilters, location: e.target.value })} data-testid="filter-location" />
            <input className="st-input" placeholder="To (destination)" value={truckFilters.destination} onChange={(e) => setTruckFilters({ ...truckFilters, destination: e.target.value })} data-testid="filter-destination" />
            <select className="st-input" value={truckFilters.truck_type} onChange={(e) => setTruckFilters({ ...truckFilters, truck_type: e.target.value })} data-testid="filter-truck-type">
              {TRUCK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input className="st-input" placeholder="Min capacity (T)" value={truckFilters.min_capacity} onChange={(e) => setTruckFilters({ ...truckFilters, min_capacity: e.target.value })} data-testid="filter-min-capacity" />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-4">
            <input className="st-input" placeholder="Pickup city" value={loadFilters.pickup} onChange={(e) => setLoadFilters({ ...loadFilters, pickup: e.target.value })} data-testid="filter-pickup" />
            <input className="st-input" placeholder="Drop city" value={loadFilters.drop} onChange={(e) => setLoadFilters({ ...loadFilters, drop: e.target.value })} data-testid="filter-drop" />
            <select className="st-input" value={loadFilters.truck_type} onChange={(e) => setLoadFilters({ ...loadFilters, truck_type: e.target.value })} data-testid="filter-load-truck-type">
              {TRUCK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input className="st-input" type="date" value={loadFilters.date} onChange={(e) => setLoadFilters({ ...loadFilters, date: e.target.value })} data-testid="filter-date" />
          </div>
        )}
        <div className="mt-3">
          <button className="st-btn-primary" style={{ height: 46 }} onClick={tab === "trucks" ? loadTrucks : loadLoads} data-testid="apply-filters-btn">
            <Search size={18} /> Search
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="mt-6" data-testid="listings-results">
        {loading ? (
          <div className="text-center py-14 text-gray-500" data-testid="listings-loading">Loading...</div>
        ) : items.length === 0 ? (
          <div className="st-card text-center py-14" data-testid="listings-empty">
            <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: "#F1F5F9" }}>
              {tab === "trucks" ? <TruckIcon size={22} /> : <Package size={22} />}
            </div>
            <div className="heading mt-3 text-xl font-bold uppercase" style={{ color: "#0C447C" }}>No {tab === "trucks" ? "trucks" : "loads"} found</div>
            <div className="text-sm text-gray-600 mt-1">Try adjusting filters or check back later.</div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) =>
              tab === "trucks" ? <TruckCard key={it.id} t={it} /> : <LoadCard key={it.id} l={it} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
