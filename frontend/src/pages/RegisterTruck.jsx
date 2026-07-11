import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Truck, ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";

const TRUCK_TYPES = ["Open Body", "Container", "Trailer", "Tanker", "Other"];
const TRUCK_LENGTHS = ["14", "17", "19", "20", "22", "32", "Other"];

const initial = {
  driver_name: "",
  mobile: "",
  truck_number: "",
  truck_type: "",
  truck_length: "",
  weight_capacity: "",
  current_location: "",
  preferred_destination: "",
  available_from: "",
  notes: "",
};

export default function RegisterTruck() {
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const required = [
      "driver_name",
      "mobile",
      "truck_number",
      "truck_type",
      "truck_length",
      "weight_capacity",
      "current_location",
      "preferred_destination",
      "available_from",
    ];
    for (const f of required) {
      if (!String(form[f]).trim()) {
        toast.error(`Please fill: ${f.replace(/_/g, " ")}`);
        return false;
      }
    }
    if (!/^\+?\d{10,15}$/.test(form.mobile.replace(/\s/g, ""))) {
      toast.error("Enter a valid mobile number (10 digits)");
      return false;
    }
    if (isNaN(parseFloat(form.weight_capacity)) || parseFloat(form.weight_capacity) <= 0) {
      toast.error("Weight capacity must be a positive number");
      return false;
    }
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = { ...form, weight_capacity: parseFloat(form.weight_capacity) };
      const { data } = await api.post("/trucks", payload);
      toast.success("Truck registered! खोजा जा रहा है सही load.");
      navigate("/confirmation", { state: { kind: "truck", item: data } });
    } catch (err) {
      toast.error("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="st-container py-8 sm:py-12" data-testid="register-truck-page">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold mb-4" style={{ color: "#0C447C" }} data-testid="back-btn">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#E85D25" }}>
          <Truck size={22} />
        </div>
        <div>
          <h1 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>Register Your Truck</h1>
          <p className="text-sm uppercase tracking-widest opacity-70">अपना ट्रक रजिस्टर करें</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 grid gap-5 st-card" data-testid="truck-form">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="st-label">Driver Name / ड्राइवर का नाम</label>
            <input className="st-input" value={form.driver_name} onChange={set("driver_name")} data-testid="input-driver-name" placeholder="e.g. Ramesh Kumar" />
          </div>
          <div>
            <label className="st-label">Mobile Number / मोबाइल</label>
            <input className="st-input" value={form.mobile} onChange={set("mobile")} data-testid="input-mobile" placeholder="10-digit number" inputMode="tel" />
          </div>
          <div>
            <label className="st-label">Truck Number / ट्रक नंबर</label>
            <input className="st-input" value={form.truck_number} onChange={set("truck_number")} data-testid="input-truck-number" placeholder="MP20AB1234" />
          </div>
          <div>
            <label className="st-label">Truck Type / प्रकार</label>
            <select className="st-input" value={form.truck_type} onChange={set("truck_type")} data-testid="input-truck-type">
              <option value="">Select type</option>
              {TRUCK_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="st-label">Truck Length (feet)</label>
            <select className="st-input" value={form.truck_length} onChange={set("truck_length")} data-testid="input-truck-length">
              <option value="">Select length</option>
              {TRUCK_LENGTHS.map((t) => (
                <option key={t} value={t}>{t} ft</option>
              ))}
            </select>
          </div>
          <div>
            <label className="st-label">Weight Capacity (tonnes)</label>
            <input className="st-input" value={form.weight_capacity} onChange={set("weight_capacity")} data-testid="input-weight-capacity" placeholder="e.g. 20" inputMode="decimal" />
          </div>
          <div>
            <label className="st-label">Current Location / अभी कहाँ</label>
            <input className="st-input" value={form.current_location} onChange={set("current_location")} data-testid="input-current-location" placeholder="e.g. Jabalpur" />
          </div>
          <div>
            <label className="st-label">Preferred Destination / जाना कहाँ है</label>
            <input className="st-input" value={form.preferred_destination} onChange={set("preferred_destination")} data-testid="input-destination" placeholder="e.g. Mumbai" />
          </div>
          <div>
            <label className="st-label">Available From / कब से उपलब्ध</label>
            <input type="date" className="st-input" value={form.available_from} onChange={set("available_from")} data-testid="input-available-from" />
          </div>
        </div>
        <div>
          <label className="st-label">Additional Notes (optional)</label>
          <textarea rows={3} className="st-input" style={{ height: "auto", paddingTop: 12, paddingBottom: 12 }} value={form.notes} onChange={set("notes")} data-testid="input-notes" placeholder="e.g. GPS enabled, night driving available" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="submit" disabled={submitting} className="st-btn-primary flex-1 disabled:opacity-70" data-testid="submit-truck-btn">
            {submitting ? "Submitting..." : "Register Truck / रजिस्टर करें"}
          </button>
        </div>
      </form>
    </div>
  );
}
