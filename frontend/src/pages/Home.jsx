import { Link } from "react-router-dom";
import { Truck, Search, Package, ShieldCheck, MapPin, Phone, MessageCircle, ArrowRight, Calculator } from "lucide-react";
import { COMPANY_ADDRESS, COMPANY_PHONE, COMPANY_WA_NUMBER, waLink, openWa } from "@/lib/wa";
import TestimonialsSection from "@/components/TestimonialsSection";
import GallerySection from "@/components/GallerySection";
import BranchesSection from "@/components/BranchesSection";

const HERO_IMG =
  "https://images.pexels.com/photos/5774277/pexels-photo-5774277.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

export default function Home() {
  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative overflow-hidden" data-testid="hero-section">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMG})` }}
          aria-hidden
        />
        <div className="absolute inset-0" style={{ backgroundColor: "rgba(12,68,124,0.88)" }} aria-hidden />
        <div className="relative st-container py-16 sm:py-24 text-white">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-5" style={{ backgroundColor: "#E85D25" }}>
              <ShieldCheck size={14} /> Verified Trucking Network
            </div>
            <h1 className="heading text-5xl sm:text-6xl font-extrabold uppercase leading-none">
              Siyaram <span style={{ color: "#E85D25" }}>Transport</span>
            </h1>
            <p className="mt-3 text-lg sm:text-xl font-medium opacity-95">
              <MapPin className="inline-block mr-1" size={18} /> {COMPANY_ADDRESS}
            </p>
            <p className="mt-4 text-base sm:text-lg text-white/90 max-w-xl">
              India ka bharosemand trucking partner — ट्रक रजिस्टर करें, माल भेजें, ya available trucks turant khojein.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3 max-w-3xl">
              <Link to="/register-truck" className="st-btn-primary" data-testid="cta-register-truck">
                <Truck size={20} />
                <span className="flex flex-col items-start leading-tight">
                  <span>Register Truck</span>
                  <span className="text-[11px] font-medium opacity-90 normal-case">ट्रक रजिस्टर करें</span>
                </span>
              </Link>
              <Link to="/listings" className="st-btn-secondary" data-testid="cta-find-trucks">
                <Search size={20} />
                <span className="flex flex-col items-start leading-tight">
                  <span>Find Available Trucks</span>
                  <span className="text-[11px] font-medium opacity-90 normal-case">ट्रक खोजें</span>
                </span>
              </Link>
              <Link to="/post-load" className="st-btn-outline bg-white/95" data-testid="cta-post-load">
                <Package size={20} />
                <span className="flex flex-col items-start leading-tight">
                  <span>Post Your Load</span>
                  <span className="text-[11px] font-medium opacity-70 normal-case">माल दें</span>
                </span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
              <a href={`tel:${COMPANY_PHONE}`} className="inline-flex items-center gap-2 h-11 px-4 rounded-md bg-white/10 hover:bg-white/20 border border-white/20" data-testid="hero-call-btn">
                <Phone size={16} /> Call {COMPANY_PHONE}
              </a>
              <a href={waLink(COMPANY_WA_NUMBER, "Hi Siyaram Transport, mujhe transport service ke baare mein baat karni hai.")} onClick={openWa(waLink(COMPANY_WA_NUMBER, "Hi Siyaram Transport, mujhe transport service ke baare mein baat karni hai."))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-4 rounded-md font-semibold text-white" style={{ backgroundColor: "#25D366" }} data-testid="hero-whatsapp-btn">
                <MessageCircle size={16} /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="st-container py-16" data-testid="how-it-works">
        <h2 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>
          How it works <span className="text-base font-medium normal-case opacity-60 ml-2">कैसे काम करता है</span>
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              key: "register-truck",
              icon: <Truck size={24} />,
              title: "Register Your Truck",
              hi: "अपना ट्रक जोड़ें",
              text: "Driver aur truck ki details bharein. Sab logistics companies aur load-givers aap tak pahunchenge.",
            },
            {
              key: "post-load",
              icon: <Package size={24} />,
              title: "Post a Load",
              hi: "माल पोस्ट करें",
              text: "Goods, pickup, drop aur date share karein. Verified trucks aap se turant contact karenge.",
            },
            {
              key: "whatsapp",
              icon: <MessageCircle size={24} />,
              title: "Connect on WhatsApp",
              hi: "व्हाट्सएप पर जुड़ें",
              text: "Har listing par direct call aur WhatsApp — no middleman, no delay.",
            },
          ].map((c) => (
            <div key={c.key} className="st-card" data-testid={`how-card-${c.key}`}>
              <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#E85D25" }}>{c.icon}</div>
              <div className="heading mt-4 text-xl font-bold uppercase" style={{ color: "#0C447C" }}>{c.title}</div>
              <div className="text-xs uppercase tracking-widest mt-1 opacity-70">{c.hi}</div>
              <p className="mt-3 text-[15px] text-gray-700">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RATE CALCULATOR TEASER */}
      <section className="st-container py-4">
        <Link to="/rate-calculator" className="st-card flex flex-col md:flex-row md:items-center gap-4 hover:shadow-md transition-shadow" data-testid="rate-teaser">
          <div className="w-12 h-12 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "#E85D25" }}>
            <Calculator size={22} />
          </div>
          <div className="flex-1">
            <div className="heading text-xl font-bold uppercase" style={{ color: "#0C447C" }}>Estimate your freight in 10 seconds</div>
            <div className="text-sm text-gray-600">Enter distance and weight — see typical rate range for Indian trucking market.</div>
          </div>
          <div className="inline-flex items-center gap-1 font-bold uppercase text-sm" style={{ color: "#E85D25" }}>Open Calculator <ArrowRight size={16} /></div>
        </Link>
      </section>

      {/* TESTIMONIALS */}
      <TestimonialsSection />

      {/* GALLERY */}
      <GallerySection />

      {/* BRANCHES */}
      <BranchesSection />

      {/* BOTTOM CTA */}
      <section className="st-container pb-16">
        <div className="rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6" style={{ backgroundColor: "#0C447C" }} data-testid="bottom-cta">
          <div className="text-white">
            <div className="heading text-2xl sm:text-3xl font-bold uppercase">Ready to move? Chaliye shuru karte hain.</div>
            <div className="text-white/80 mt-1">Register your truck or post a load in under 2 minutes.</div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/register-truck" className="st-btn-primary" data-testid="bottom-cta-register">
              <Truck size={20} /> Register Truck <ArrowRight size={18} />
            </Link>
            <Link to="/post-load" className="inline-flex items-center justify-center gap-2 h-14 px-6 rounded-lg font-bold text-lg bg-white" style={{ color: "#0C447C" }} data-testid="bottom-cta-post-load">
              <Package size={20} /> Post Load
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
