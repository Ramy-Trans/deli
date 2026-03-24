import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { Search, SlidersHorizontal, Flame, Leaf, Fish, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface Category { id: number; name: string; }
interface Product { id: number; name: string; description: string; price: string; imageUrl: string; categoryId: number; isVegetarian: boolean; spiceLevel: number; preparationTime: number; isFeatured: boolean; }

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

export default function MenuPage() {
  const [searchParams] = [new URLSearchParams(window.location.search)];
  const { addItem } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<number | null>(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    return c ? Number(c) : null;
  });
  const [vegOnly, setVegOnly] = useState(false);
  const [adding, setAdding] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    let url = "/api/products?limit=100";
    if (selectedCat) url += `&categoryId=${selectedCat}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    try {
      const data = await fetch(url).then((r) => r.json());
      setProducts(Array.isArray(data) ? data : data?.products ?? []);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  }, [selectedCat, search]);

  useEffect(() => {
    const t = setTimeout(loadProducts, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const filtered = vegOnly ? products.filter((p) => p.isVegetarian) : products;

  const addToCart = (p: Product) => {
    setAdding(p.id);
    addItem({ productId: p.id, name: p.name, price: Number(p.price), quantity: 1, image: p.imageUrl });
    setTimeout(() => setAdding(null), 800);
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 24px 60px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 4 }}>Our Menu</h1>
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 14 }}>Fresh from the sea, prepared with love</p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dishes..." style={{ paddingLeft: 36, paddingRight: search ? 36 : 12 }} />
          {search && (
            <button onClick={() => setSearch("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.35)" }}><X size={14} /></button>
          )}
        </div>
        <button
          onClick={() => setVegOnly((p) => !p)}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${vegOnly ? "#4ade80" : "rgba(255,255,255,0.12)"}`, background: vegOnly ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.05)", color: vegOnly ? "#4ade80" : "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
        >
          <Leaf size={14} /> Vegetarian
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 24 }}>
        <button
          onClick={() => setSelectedCat(null)}
          style={{ flexShrink: 0, padding: "8px 16px", borderRadius: 10, border: `1.5px solid ${!selectedCat ? "#0FBCD4" : "rgba(255,255,255,0.12)"}`, background: !selectedCat ? "rgba(15,188,212,0.15)" : "rgba(255,255,255,0.04)", color: !selectedCat ? "#0FBCD4" : "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          All Items
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id === selectedCat ? null : cat.id)}
            style={{ flexShrink: 0, padding: "8px 16px", borderRadius: 10, border: `1.5px solid ${selectedCat === cat.id ? "#0FBCD4" : "rgba(255,255,255,0.12)"}`, background: selectedCat === cat.id ? "rgba(15,188,212,0.15)" : "rgba(255,255,255,0.04)", color: selectedCat === cat.id ? "#0FBCD4" : "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: selectedCat === cat.id ? 700 : 500, cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 6 }}
          >
            {getIcon(cat.name)} {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
          {[...Array(8)].map((_, i) => <div key={i} style={{ height: 280, borderRadius: 16, background: "rgba(255,255,255,0.04)" }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🍽️</div>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 16, marginBottom: 8 }}>No dishes found</p>
          <p style={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>Try a different category or search term</p>
        </div>
      ) : (
        <>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginBottom: 16 }}>{filtered.length} item{filtered.length !== 1 ? "s" : ""}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {filtered.map((p) => (
              <div key={p.id} className="card" style={{ transition: "transform 0.2s, border-color 0.2s", cursor: "pointer" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)"; }}
              >
                <div style={{ position: "relative", height: 180 }}>
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; (e.target as HTMLImageElement).nextElementSibling!.setAttribute("style", "display:flex"); }} />
                  ) : null}
                  <div style={{ display: p.imageUrl ? "none" : "flex", width: "100%", height: "100%", background: "linear-gradient(135deg,#0D3A5C,#1A6FA8)", alignItems: "center", justifyContent: "center", position: p.imageUrl ? "absolute" : "relative", top: 0, left: 0 }}>
                    <Fish size={40} color="rgba(255,255,255,0.2)" />
                  </div>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,22,40,0.9) 0%, transparent 55%)" }} />
                  <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 4 }}>
                    {p.isVegetarian && <span className="tag tag-veg" style={{ fontSize: 10, padding: "2px 6px" }}><Leaf size={9} /></span>}
                    {p.spiceLevel > 0 && <span className="tag tag-spicy" style={{ fontSize: 10, padding: "2px 6px" }}><Flame size={9} /></span>}
                  </div>
                </div>
                <div style={{ padding: 14 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: 4 }}>{p.name}</h3>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 1.4, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.description}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#D4AF37" }}>EGP {Number(p.price).toFixed(0)}</span>
                    <button
                      onClick={() => addToCart(p)}
                      style={{ background: adding === p.id ? "#22C55E" : "linear-gradient(135deg,#1A6FA8,#0FBCD4)", border: "none", borderRadius: 10, padding: "8px 16px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.3s" }}
                    >
                      {adding === p.id ? "✓ Added!" : "+ Add"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
