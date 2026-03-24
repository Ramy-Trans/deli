import { useEffect, useState, useRef } from "react";
import { Link } from "wouter";
import { ChevronRight, Star, Clock, MapPin, Flame, Leaf, Fish, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface Category { id: number; name: string; icon: string; }
interface Product { id: number; name: string; description: string; price: string; imageUrl: string; isVegetarian: boolean; spiceLevel: number; preparationTime: number; isFeatured: boolean; }

const HERO_SLIDES = [
  { title: "Fresh From the Sea", subtitle: "Premium seafood delivered to your door", tag: "🦞 Signature Dishes", gradient: "linear-gradient(135deg, #0A1628 0%, #0D3A5C 60%, #1A6FA8 100%)" },
  { title: "Taste the Ocean", subtitle: "Authentic Egyptian coastal flavors", tag: "🐟 Chef's Specials", gradient: "linear-gradient(135deg, #0A1628 0%, #0F2437 60%, #1A4A6A 100%)" },
  { title: "Free Delivery Today", subtitle: "Use code FREEDEL on your first order", tag: "🚀 Limited Offer", gradient: "linear-gradient(135deg, #0A1628 0%, #1A2F1A 60%, #1A4A1A 100%)" },
];

const ICON_MAP: Record<string, string> = {
  fish: "🐟", shrimp: "🦐", lobster: "🦞", crab: "🦀", squid: "🦑", seafood: "🦞",
  salad: "🥗", appetizer: "🥙", soup: "🍜", grill: "🔥", mixed: "🍽️", dessert: "🍨",
  drinks: "🥤", rice: "🍚", pasta: "🍝",
};

function getIcon(name: string): string {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(ICON_MAP)) { if (lower.includes(k)) return v; }
  return "🍽️";
}

export default function HomePage({ onAuthRequired }: { onAuthRequired: () => void }) {
  const { addItem } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);
  const [adding, setAdding] = useState<number | null>(null);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()).catch(() => []),
      fetch("/api/products?featured=true&limit=8").then((r) => r.json()).catch(() => []),
    ]).then(([cats, prods]) => {
      setCategories(Array.isArray(cats) ? cats : []);
      const p = Array.isArray(prods) ? prods : prods?.products ?? [];
      setFeatured(Array.isArray(p) ? p : []);
    }).finally(() => setLoading(false));

    intervalRef.current = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const addToCart = async (product: Product) => {
    setAdding(product.id);
    addItem({ productId: product.id, name: product.name, price: Number(product.price), quantity: 1, image: product.imageUrl });
    setTimeout(() => setAdding(null), 800);
  };

  const current = HERO_SLIDES[slide];

  return (
    <div>
      {/* Hero */}
      <div style={{ position: "relative", minHeight: 520, background: current.gradient, display: "flex", alignItems: "center", overflow: "hidden", transition: "background 0.8s ease" }}>
        <div style={{ position: "absolute", top: -60, right: -60, width: 300, height: 300, borderRadius: "50%", background: "rgba(212,175,55,0.06)" }} />
        <div style={{ position: "absolute", bottom: -80, left: -40, width: 250, height: 250, borderRadius: "50%", background: "rgba(15,188,212,0.06)" }} />
        <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto", padding: "80px 24px", width: "100%" }}>
          <div style={{ maxWidth: 560 }}>
            <span style={{ background: "rgba(212,175,55,0.15)", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.3)", borderRadius: 8, padding: "4px 12px", fontSize: 12, fontWeight: 700, display: "inline-block", marginBottom: 16 }}>
              {current.tag}
            </span>
            <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 900, color: "#fff", lineHeight: 1.1, marginBottom: 16 }}>{current.title}</h1>
            <p style={{ fontSize: 17, color: "rgba(255,255,255,0.65)", marginBottom: 32, lineHeight: 1.5 }}>{current.subtitle}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/menu" style={{ textDecoration: "none" }}>
                <button className="btn-gold" style={{ fontSize: 15, padding: "14px 28px" }}>
                  Order Now <ArrowRight size={16} />
                </button>
              </Link>
              <Link href="/menu" style={{ textDecoration: "none" }}>
                <button className="btn-outline" style={{ fontSize: 15, padding: "14px 28px" }}>View Menu</button>
              </Link>
            </div>
            <div style={{ display: "flex", gap: 24, marginTop: 32 }}>
              {[{ icon: <Star size={14} fill="#D4AF37" color="#D4AF37" />, text: "4.9 Rating" }, { icon: <Clock size={14} color="#0FBCD4" />, text: "25-40 min" }, { icon: <MapPin size={14} color="#22C55E" />, text: "3 Branches" }].map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {f.icon}
                  <span style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: 600 }}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 20, right: 24, display: "flex", gap: 6 }}>
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)} style={{ width: i === slide ? 24 : 8, height: 8, borderRadius: 4, background: i === slide ? "#D4AF37" : "rgba(255,255,255,0.3)", border: "none", cursor: "pointer", transition: "all 0.3s" }} />
          ))}
        </div>
      </div>

      {/* Categories */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 24px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>Browse Categories</h2>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, marginTop: 4 }}>Find exactly what you're craving</p>
          </div>
          <Link href="/menu" style={{ display: "flex", alignItems: "center", gap: 4, color: "#0FBCD4", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>See All <ChevronRight size={16} /></Link>
        </div>
        {loading ? (
          <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
            {[...Array(6)].map((_, i) => <div key={i} style={{ width: 120, height: 100, borderRadius: 16, background: "rgba(255,255,255,0.04)", flexShrink: 0 }} />)}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12 }}>
            {categories.map((cat) => (
              <Link key={cat.id} href={`/menu?category=${cat.id}`} style={{ textDecoration: "none" }}>
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "16px 8px", textAlign: "center", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(26,111,168,0.12)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(15,188,212,0.3)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)"; }}
                >
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{getIcon(cat.name)}</div>
                  <p style={{ color: "#fff", fontSize: 12, fontWeight: 600, lineHeight: 1.3 }}>{cat.name}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Featured */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>Chef's Picks</h2>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, marginTop: 4 }}>Handpicked favorites from our kitchen</p>
          </div>
          <Link href="/menu" style={{ display: "flex", alignItems: "center", gap: 4, color: "#0FBCD4", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>Full Menu <ChevronRight size={16} /></Link>
        </div>
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {[...Array(4)].map((_, i) => <div key={i} style={{ height: 300, borderRadius: 16, background: "rgba(255,255,255,0.04)" }} />)}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {featured.slice(0, 8).map((p) => (
              <div key={p.id} className="card" style={{ cursor: "pointer", transition: "transform 0.2s, border-color 0.2s" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)"; }}
              >
                <div style={{ position: "relative", height: 180 }}>
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#0D3A5C,#1A6FA8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Fish size={40} color="rgba(255,255,255,0.2)" />
                    </div>
                  )}
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,22,40,0.8) 0%, transparent 50%)" }} />
                  <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 4 }}>
                    {p.isVegetarian && <span className="tag tag-veg"><Leaf size={9} /> Veg</span>}
                    {p.spiceLevel > 0 && <span className="tag tag-spicy"><Flame size={9} /> Spicy</span>}
                  </div>
                </div>
                <div style={{ padding: 14 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: 4 }}>{p.name}</h3>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.4, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.description}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: 16, fontWeight: 800, color: "#D4AF37" }}>EGP {Number(p.price).toFixed(0)}</span>
                    </div>
                    <button
                      onClick={() => addToCart(p)}
                      style={{ background: adding === p.id ? "#22C55E" : "linear-gradient(135deg,#1A6FA8,#0FBCD4)", border: "none", borderRadius: 10, padding: "8px 16px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.3s" }}
                    >
                      {adding === p.id ? "✓ Added" : "+ Add"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Banner */}
      <div style={{ background: "linear-gradient(135deg, #0D3A5C, #1A6FA8)", padding: "48px 24px", textAlign: "center" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🦞</div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 12 }}>Ready to Order?</h2>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 16, marginBottom: 24 }}>Join thousands of seafood lovers and get fresh food delivered to your door.</p>
          <Link href="/menu" style={{ textDecoration: "none" }}>
            <button className="btn-gold" style={{ fontSize: 15, padding: "14px 32px" }}>Order Now</button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: "#060E1A", padding: "32px 24px", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12 }}>
          <Fish size={20} color="#D4AF37" />
          <span style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>Sea Gull Restaurant</span>
        </div>
        <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>© 2025 Sea Gull. Premium seafood experience.</p>
      </footer>
    </div>
  );
}
