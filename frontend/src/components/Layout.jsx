import { Outlet, NavLink, Link } from "react-router-dom";
import { useState } from "react";
import { Truck, Menu, X, Phone, Mail, MapPin } from "lucide-react";
import { COMPANY_PHONE, COMPANY_EMAIL, COMPANY_ADDRESS } from "@/lib/wa";

const navItems = [
  { to: "/", label: "Home", hi: "होम" },
  { to: "/register-truck", label: "Register Truck", hi: "ट्रक रजिस्टर" },
  { to: "/post-load", label: "Post Load", hi: "माल दें" },
  { to: "/listings", label: "Listings", hi: "लिस्टिंग" },
  { to: "/rate-calculator", label: "Rate", hi: "भाड़ा" },
  { to: "/contact", label: "Contact", hi: "संपर्क" },
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 shadow-md" style={{ backgroundColor: "#0F6E6E" }} data-testid="site-header">
      <div className="st-container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 text-white" data-testid="brand-link">
          <div className="w-9 h-9 rounded-md flex items-center justify-center" style={{ backgroundColor: "#F5A623" }}>
            <Truck size={20} className="text-white" />
          </div>
          <div className="leading-tight">
            <div className="heading text-xl font-extrabold tracking-wider uppercase">SIYARAM</div>
            <div className="text-[10px] tracking-widest opacity-90 uppercase">Transport • Jabalpur</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              data-testid={`nav-${n.to.replace("/", "") || "home"}`}
              className={({ isActive }) =>
                `px-4 h-10 rounded-md flex items-center text-sm font-semibold uppercase tracking-wide transition-colors ${
                  isActive ? "bg-[#F5A623] text-white" : "text-white/90 hover:bg-white/10"
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <a
            href={`tel:${COMPANY_PHONE}`}
            data-testid="header-call-btn"
            className="ml-2 inline-flex items-center gap-2 h-10 px-4 rounded-md font-bold text-sm uppercase"
            style={{ backgroundColor: "#F5A623", color: "white" }}
          >
            <Phone size={16} /> {COMPANY_PHONE}
          </a>
        </nav>

        <button
          className="md:hidden text-white p-2"
          onClick={() => setOpen((v) => !v)}
          data-testid="mobile-menu-toggle"
          aria-label="menu"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 pb-3" data-testid="mobile-menu">
          <div className="st-container flex flex-col gap-1 py-2">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                onClick={() => setOpen(false)}
                data-testid={`mobile-nav-${n.to.replace("/", "") || "home"}`}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-md text-base font-semibold ${
                    isActive ? "bg-[#F5A623] text-white" : "text-white/95 hover:bg-white/10"
                  }`
                }
              >
                <div className="flex flex-col leading-tight">
                  <span className="uppercase tracking-wide">{n.label}</span>
                  <span className="text-[11px] opacity-80">{n.hi}</span>
                </div>
              </NavLink>
            ))}
            <a
              href={`tel:${COMPANY_PHONE}`}
              className="mt-2 st-btn-primary"
              onClick={() => setOpen(false)}
              data-testid="mobile-header-call-btn"
            >
              <Phone size={18} /> Call {COMPANY_PHONE}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16" style={{ backgroundColor: "#0F6E6E" }}>
      <div className="st-container py-10 grid gap-8 md:grid-cols-3 text-white">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-md flex items-center justify-center" style={{ backgroundColor: "#F5A623" }}>
              <Truck size={20} />
            </div>
            <div>
              <div className="heading text-xl font-extrabold uppercase">Siyaram Transport</div>
              <div className="text-xs uppercase tracking-widest opacity-80">Trusted Trucking Partner</div>
            </div>
          </div>
          <p className="text-sm text-white/80 max-w-xs">Connecting truck owners and load providers across India — from the heart of Jabalpur.</p>
        </div>
        <div>
          <div className="heading text-sm uppercase tracking-widest mb-3 text-white/70">Reach Us</div>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> {COMPANY_ADDRESS}</li>
            <li className="flex items-center gap-2"><Phone size={16} /> <a href={`tel:${COMPANY_PHONE}`} className="hover:underline">{COMPANY_PHONE}</a></li>
            <li className="flex items-center gap-2"><Mail size={16} /> <a href={`mailto:${COMPANY_EMAIL}`} className="hover:underline break-all">{COMPANY_EMAIL}</a></li>
          </ul>
        </div>
        <div>
          <div className="heading text-sm uppercase tracking-widest mb-3 text-white/70">Quick Links</div>
          <ul className="space-y-2 text-sm">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:underline">{n.label} • <span className="text-white/60">{n.hi}</span></Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="st-container py-4 text-xs text-white/70 text-center">© {new Date().getFullYear()} Siyaram Transport. All rights reserved.</div>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "var(--st-bg)" }}>
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
