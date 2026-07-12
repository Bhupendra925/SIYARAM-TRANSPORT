import { Camera } from "lucide-react";

const PHOTOS = [
  {
    id: "highway-fleet",
    url: "https://images.pexels.com/photos/5774277/pexels-photo-5774277.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    label: "Highway Fleet",
  },
  {
    id: "container-trucks",
    url: "https://images.unsplash.com/photo-1601158935942-52255782d322?auto=format&fit=crop&w=800&q=80",
    label: "Container Trucks",
  },
  {
    id: "long-haul-trailers",
    url: "https://images.unsplash.com/photo-1592805144716-feeccccef5ac?auto=format&fit=crop&w=800&q=80",
    label: "Long-haul Trailers",
  },
  {
    id: "loading-bay",
    url: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80",
    label: "Loading Bay",
  },
  {
    id: "night-dispatch",
    url: "https://images.pexels.com/photos/2199293/pexels-photo-2199293.jpeg?auto=compress&cs=tinysrgb&w=800",
    label: "Night Dispatch",
  },
  {
    id: "driver-at-work",
    url: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80",
    label: "Driver at Work",
  },
];

export default function GallerySection() {
  return (
    <section className="st-container py-16" data-testid="gallery-section">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-md flex items-center justify-center text-white" style={{ backgroundColor: "#F5A623" }}>
          <Camera size={20} />
        </div>
        <div>
          <h2 className="heading text-3xl sm:text-4xl font-bold uppercase" style={{ color: "#0F6E6E" }}>Our Fleet &amp; Team</h2>
          <p className="text-sm uppercase tracking-widest opacity-70">फोटो गैलरी — Photo gallery</p>
        </div>
      </div>

      <div className="mt-8 grid gap-3 grid-cols-2 md:grid-cols-3">
        {PHOTOS.map((p) => (
          <div
            key={p.id}
            className="relative overflow-hidden rounded-xl group aspect-[4/3]"
            data-testid={`gallery-photo-${p.id}`}
          >
            <img
              src={p.url}
              alt={p.label}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 p-3 text-white" style={{ background: "linear-gradient(0deg, rgba(15,110,110,0.85), transparent)" }}>
              <div className="heading text-sm font-bold uppercase tracking-wide">{p.label}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
