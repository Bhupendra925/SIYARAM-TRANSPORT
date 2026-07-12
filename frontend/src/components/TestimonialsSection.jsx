import { Star, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    id: "ramesh-yadav",
    name: "Ramesh Yadav",
    role: "Truck Owner, Jabalpur",
    text: "Siyaram Transport ne mera 22-feet truck 2 dino mein book kara diya. Bahut hi bharosemand service hai. Dhanyawad!",
    stars: 5,
  },
  {
    id: "priya-logistics",
    name: "Priya Logistics",
    role: "Shipper, Nagpur",
    text: "We posted a cement load and within 30 minutes 3 drivers called back. Fast, honest and no middleman charges.",
    stars: 5,
  },
  {
    id: "suresh-kumar",
    name: "Suresh Kumar",
    role: "Container Driver",
    text: "6 trip complete karne ke baad free dress gift bhi mila. Aisa care aur kahaan milta hai? Jai Siyaram Transport!",
    stars: 5,
  },
  {
    id: "arun-steel",
    name: "Arun Steel Traders",
    role: "Regular Client",
    text: "Reliable trucks Jabalpur → Mumbai route par har hafte. Rates transparent hain, driver bhi verified.",
    stars: 4,
  },
];

function Stars({ n }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={14} fill={i <= n ? "#F5A623" : "none"} stroke="#F5A623" />
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section className="st-container py-16" data-testid="testimonials-section">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0F6E6E" }}>What Drivers &amp; Shippers Say</h2>
          <p className="text-sm uppercase tracking-widest opacity-70">भरोसे की आवाज़ — Real feedback from our network</p>
        </div>
        <div className="inline-flex items-center gap-2 text-sm">
          <Stars n={5} />
          <span className="font-bold" style={{ color: "#0F6E6E" }}>4.8 / 5</span>
          <span className="text-gray-500">• 200+ reviews</span>
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {TESTIMONIALS.map((t) => (
          <div key={t.id} className="st-card flex flex-col gap-3" data-testid={`testimonial-card-${t.id}`}>
            <div className="flex items-center justify-between">
              <Stars n={t.stars} />
              <Quote size={18} style={{ color: "#F5A623" }} />
            </div>
            <p className="text-[15px] text-gray-800 leading-relaxed">"{t.text}"</p>
            <div className="mt-auto pt-3 border-t border-gray-100">
              <div className="font-bold" style={{ color: "#0F6E6E" }}>{t.name}</div>
              <div className="text-xs uppercase tracking-widest opacity-70">{t.role}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
