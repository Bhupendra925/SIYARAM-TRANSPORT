import { MapPin, Phone, Mail, MessageCircle, Clock } from "lucide-react";
import { COMPANY_ADDRESS, COMPANY_EMAIL, COMPANY_PHONE, COMPANY_WA_NUMBER, waLink, openWa } from "@/lib/wa";

export default function Contact() {
  const waMsg = "Hi Siyaram Transport, I want to know more about your services.";
  const wa = waLink(COMPANY_WA_NUMBER, waMsg);
  return (
    <div className="st-container py-8 sm:py-12" data-testid="contact-page">
      <h1 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0C447C" }}>Contact Us</h1>
      <p className="text-sm uppercase tracking-widest opacity-70">हमसे संपर्क करें</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="st-card space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "#0C447C" }}>
              <MapPin size={18} />
            </div>
            <div>
              <div className="heading uppercase text-sm tracking-widest opacity-70">Office Address</div>
              <div className="font-semibold text-lg" style={{ color: "#0C447C" }}>Siyaram Transport</div>
              <div className="text-gray-700" data-testid="contact-address">{COMPANY_ADDRESS}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "#E85D25" }}>
              <Phone size={18} />
            </div>
            <div>
              <div className="heading uppercase text-sm tracking-widest opacity-70">Phone</div>
              <a href={`tel:${COMPANY_PHONE}`} className="font-semibold text-lg hover:underline" style={{ color: "#0C447C" }} data-testid="contact-phone">{COMPANY_PHONE}</a>
              <div className="text-sm text-gray-600">Tap to call directly</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "#0C447C" }}>
              <Mail size={18} />
            </div>
            <div>
              <div className="heading uppercase text-sm tracking-widest opacity-70">Email</div>
              <a href={`mailto:${COMPANY_EMAIL}`} className="font-semibold text-lg hover:underline break-all" style={{ color: "#0C447C" }} data-testid="contact-email">{COMPANY_EMAIL}</a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: "#E85D25" }}>
              <Clock size={18} />
            </div>
            <div>
              <div className="heading uppercase text-sm tracking-widest opacity-70">Hours</div>
              <div className="font-semibold" style={{ color: "#0C447C" }}>Mon – Sun, 8 AM – 10 PM</div>
              <div className="text-sm text-gray-600">Emergency dispatch anytime on WhatsApp.</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <a href={`tel:${COMPANY_PHONE}`} className="st-btn-call" data-testid="contact-call-btn">
              <Phone size={18} /> Call
            </a>
            <a href={wa} target="_blank" rel="noreferrer" className="st-btn-whatsapp" data-testid="contact-whatsapp-btn">
              <MessageCircle size={18} /> WhatsApp
            </a>
          </div>
        </div>

        <div className="st-card overflow-hidden">
          <div className="heading uppercase text-sm tracking-widest opacity-70 mb-3">Find Us</div>
          <div className="rounded-lg overflow-hidden border" style={{ borderColor: "#EEF2F7" }}>
            <iframe
              title="Siyaram Transport Location"
              width="100%"
              height="320"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent("Katangi Bypass, Jabalpur")}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
              data-testid="contact-map"
            />
          </div>
          <p className="mt-3 text-sm text-gray-600">Landmark: Katangi Bypass Road, Jabalpur, Madhya Pradesh — accessible from NH-30.</p>
        </div>
      </div>
    </div>
  );
}
