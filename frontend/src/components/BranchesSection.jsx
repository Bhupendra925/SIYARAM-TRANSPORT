import { useEffect, useState } from "react";
import { Building2, MapPin, Phone, Clock, Star } from "lucide-react";
import { api } from "@/lib/api";

export default function BranchesSection() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/branches");
        if (!cancelled) setBranches(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="st-container py-16" data-testid="branches-section">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#0F6E6E" }}>
          <Building2 size={20} />
        </div>
        <div>
          <h2 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0F6E6E" }}>Our Branches</h2>
          <p className="text-sm uppercase tracking-widest opacity-70">हमारे कार्यालय — Where to find us</p>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 text-gray-500" data-testid="branches-loading">Loading branches...</div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {branches.map((b) => (
            <div key={b.id} className="st-card flex flex-col gap-3" data-testid={`branch-card-${b.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="heading text-xl font-bold uppercase" style={{ color: "#0F6E6E" }}>{b.name}</div>
                {b.is_head_office && (
                  <span className="st-chip st-chip-orange"><Star size={12} /> Head Office</span>
                )}
              </div>
              <div className="text-sm text-gray-700 flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> {b.address}</div>
              <div className="text-sm text-gray-700 flex items-center gap-2"><Phone size={16} /> <a href={`tel:${b.phone}`} className="hover:underline" style={{ color: "#0F6E6E" }}>{b.phone}</a></div>
              <div className="text-sm text-gray-700 flex items-center gap-2"><Clock size={16} /> {b.hours}</div>
            </div>
          ))}
          <div className="st-card border-dashed flex flex-col items-center justify-center text-center gap-2 min-h-[180px]" style={{ borderStyle: "dashed" }} data-testid="branch-coming-soon">
            <Building2 size={28} style={{ color: "#0F6E6E" }} />
            <div className="heading text-lg font-bold uppercase" style={{ color: "#0F6E6E" }}>More Branches Coming Soon</div>
            <div className="text-xs uppercase tracking-widest opacity-70">Bhopal • Nagpur • Indore</div>
          </div>
        </div>
      )}
    </section>
  );
}
