import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Package, ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";

const TRUCK_TYPES = ["Open Body", "Container", "Trailer", "Tanker", "Any"];

const initial = {
  goods_type: "",
  weight_quantity: "",
  pickup_location: "",
  drop_location: "",
  pickup_date: "",
  truck_type_required: "",
  contact_number: "",
  rate: "",
  notes: "",
};

export default function PostLoad() {
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const required = [
      "goods_type",
      "weight_quantity",
      "pickup_location",
      "drop_location",
      "pickup_date",
      "truck_type_required",
      "contact_number",
    ];
    for (const f of required) {
      if (!String(form[f]).trim()) {
        toast.error(`Please fill: ${f.replace(/_/g, " ")}`);
        return false;
      }
    }
    if (!/^\+?\d{10,15}$/.test(form.contact_number.replace(/\s/g, ""))) {
      toast.error("Enter a valid contact number (10 digits)");
      return false;
    }
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/loads", form);
      toast.success("Load posted! Trucks will contact you shortly.");
      navigate("/confirmation", { state: { kind: "load", item: data } });
    } catch (err) {
      toast.error("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="st-container py-8 sm:py-12" data-testid="post-load-page">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold mb-4" style={{ color: "#0F6E6E" }} data-testid="back-btn">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#F5A623" }}>
          <Package size={22} />
        </div>
        <div>
          <h1 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0F6E6E" }}>Post Your Load</h1>
          <p className="text-sm uppercase tracking-widest opacity-70">अपना माल दें</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 grid gap-5 st-card" data-testid="load-form">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="st-label">Goods Type / माल का प्रकार</label>
            <input className="st-input" value={form.goods_type} onChange={set("goods_type")} data-testid="input-goods-type" placeholder="e.g. Cement bags, Steel rods" />
          </div>
          <div>
            <label className="st-label">Weight / Quantity</label>
            <input className="st-input" value={form.weight_quantity} onChange={set("weight_quantity")} data-testid="input-weight-quantity" placeholder="e.g. 20 tonnes / 500 bags" />
          </div>
          <div>
            <label className="st-label">Pickup Location / कहाँ से</label>
            <input className="st-input" value={form.pickup_location} onChange={set("pickup_location")} data-testid="input-pickup-location" placeholder="e.g. Jabalpur" />
          </div>
          <div>
            <label className="st-label">Drop Location / कहाँ तक</label>
            <input className="st-input" value={form.drop_location} onChange={set("drop_location")} data-testid="input-drop-location" placeholder="e.g. Nagpur" />
          </div>
          <div>
            <label className="st-label">Pickup Date / तारीख</label>
            <input type="date" className="st-input" value={form.pickup_date} onChange={set("pickup_date")} data-testid="input-pickup-date" />
          </div>
          <div>
            <label className="st-label">Truck Type Required</label>
            <select className="st-input" value={form.truck_type_required} onChange={set("truck_type_required")} data-testid="input-truck-type-required">
              <option value="">Select truck type</option>
              {TRUCK_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="st-label">Contact Number / संपर्क</label>
            <input className="st-input" value={form.contact_number} onChange={set("contact_number")} data-testid="input-contact-number" placeholder="10-digit number" inputMode="tel" />
          </div>
          <div>
            <label className="st-label">Rate (optional) / भाड़ा</label>
            <input className="st-input" value={form.rate} onChange={set("rate")} data-testid="input-rate" placeholder="e.g. ₹35,000 or negotiable" />
          </div>
        </div>
        <div>
          <label className="st-label">Additional Notes</label>
          <textarea rows={3} className="st-input" style={{ height: "auto", paddingTop: 12, paddingBottom: 12 }} value={form.notes} onChange={set("notes")} data-testid="input-notes" placeholder="e.g. Loading assistance available" />
        </div>

        <div className="pt-2">
          <button type="submit" disabled={submitting} className="st-btn-primary w-full disabled:opacity-70" data-testid="submit-load-btn">
            {submitting ? "Posting..." : "Post Load / माल पोस्ट करें"}
          </button>
        </div>
      </form>
    </div>
  );
}
