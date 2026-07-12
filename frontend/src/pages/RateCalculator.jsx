import { useMemo, useState } from "react";
import { Calculator, IndianRupee, ArrowLeft, Info } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function RateCalculator() {
  const [distance, setDistance] = useState("");
  const [weight, setWeight] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const canSubmit = useMemo(() => {
    const distanceNum = parseFloat(distance);
    const weightNum = parseFloat(weight);
    return (
      Number.isFinite(distanceNum) && distanceNum > 0 &&
      Number.isFinite(weightNum) && weightNum > 0
    );
  }, [distance, weight]);

  const onCalc = async (e) => {
    e.preventDefault();
    if (!canSubmit) {
      toast.error("Enter valid distance and weight");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.get("/rate-estimate", { params: { distance_km: parseFloat(distance), weight_tonnes: parseFloat(weight) } });
      setResult(data);
    } catch {
      toast.error("Could not calculate rate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="st-container py-8 sm:py-12" data-testid="rate-calculator-page">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold mb-4" style={{ color: "#0C447C" }} data-testid="back-btn">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#E85D25" }}>
          <Calculator size={22} />
        </div>
        <div>
          <h1 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>Freight Rate Calculator</h1>
          <p className="text-sm uppercase tracking-widest opacity-70">भाड़ा कैलकुलेटर — Estimate your trip cost</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={onCalc} className="st-card grid gap-5" data-testid="rate-form">
          <div>
            <label className="st-label">Distance (km) / दूरी</label>
            <input className="st-input" type="number" min="1" step="1" value={distance} onChange={(e) => setDistance(e.target.value)} placeholder="e.g. 550" data-testid="input-distance" />
          </div>
          <div>
            <label className="st-label">Weight (tonnes) / वज़न</label>
            <input className="st-input" type="number" min="0.5" step="0.5" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 18" data-testid="input-weight" />
          </div>
          <button type="submit" disabled={!canSubmit || loading} className="st-btn-primary disabled:opacity-60" data-testid="calculate-btn">
            {loading ? "Calculating..." : "Calculate Rate"}
          </button>
          <div className="flex items-start gap-2 text-xs text-gray-600">
            <Info size={14} className="mt-0.5 shrink-0" />
            Rates are indicative estimates based on typical Indian trucking market rates. Actual quotes depend on fuel, tolls, route, and truck availability.
          </div>
        </form>

        <div className="st-card" data-testid="rate-result">
          {!result ? (
            <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center text-gray-500 py-8">
              <IndianRupee size={40} style={{ color: "#E85D25" }} />
              <div className="mt-3 heading uppercase text-lg font-bold" style={{ color: "#0C447C" }}>Enter details to estimate</div>
              <div className="text-sm mt-1">Distance + weight → estimated freight range</div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest opacity-70">Estimated Freight</div>
                <div className="heading text-4xl sm:text-5xl font-extrabold" style={{ color: "#0C447C" }} data-testid="rate-range">
                  ₹{result.estimated_low.toLocaleString("en-IN")} – ₹{result.estimated_high.toLocaleString("en-IN")}
                </div>
                <div className="text-sm text-gray-600 mt-1">for {result.distance_km} km • {result.weight_tonnes} T</div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                <div>
                  <div className="text-xs uppercase tracking-widest opacity-70">Per-km (low)</div>
                  <div className="font-bold text-lg" style={{ color: "#0C447C" }}>₹{result.per_km_low}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest opacity-70">Per-km (high)</div>
                  <div className="font-bold text-lg" style={{ color: "#E85D25" }}>₹{result.per_km_high}</div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 pt-2">
                <Link to="/post-load" className="st-btn-primary" data-testid="rate-post-load-btn">Post this Load</Link>
                <Link to="/listings" className="st-btn-outline" data-testid="rate-find-trucks-btn">Find Trucks</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
