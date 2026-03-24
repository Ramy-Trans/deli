import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { MapPin, CreditCard, Banknote, ChevronLeft, Check, Loader, Fish } from "lucide-react";

interface Branch { id: number; name: string; address: string; }

export default function CheckoutPage() {
  const { items, total, coupon, clearCart } = useCart();
  const { user, token } = useAuth();
  const [, setLoc] = useLocation();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [address, setAddress] = useState({ street: "", city: "", notes: "" });
  const [payMethod, setPayMethod] = useState<"cash" | "card">("cash");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) { setLoc("/"); return; }
    fetch("/api/branches").then((r) => r.json()).then((b) => {
      setBranches(Array.isArray(b) ? b : []);
      if (b?.[0]) setSelectedBranch(b[0].id);
    }).catch(() => {});
  }, [token]);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = 25;
  const grandTotal = subtotal + deliveryFee - (coupon?.discount ?? 0);

  const place = async () => {
    setError("");
    if (!address.street) { setError("Please enter your delivery address"); return; }
    if (!selectedBranch) { setError("Please select a branch"); return; }
    setLoading(true);
    try {
      const body = {
        branchId: selectedBranch,
        deliveryAddress: `${address.street}, ${address.city}`,
        deliveryNotes: address.notes || null,
        paymentMethod: payMethod,
        couponId: coupon?.couponId ?? null,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, variantId: null, addOnIds: [] })),
      };
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? data.message ?? "Failed to place order");
      setOrderId(data.id ?? data.orderId);
      setSuccess(true);
      clearCart();
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ maxWidth: 500, margin: "0 auto", padding: "60px 24px", textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(34,197,94,0.15)", border: "2px solid #22C55E", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
          <Check size={36} color="#22C55E" />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 8 }}>Order Placed!</h1>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, marginBottom: 8 }}>Your order #{orderId} has been received.</p>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginBottom: 32 }}>Estimated delivery: 25–40 minutes</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => setLoc(`/orders`)} className="btn-primary">Track My Order</button>
          <button onClick={() => setLoc("/menu")} className="btn-outline">Order Again</button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <Fish size={48} style={{ opacity: 0.2, marginBottom: 12 }} />
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 16 }}>Your cart is empty</p>
        <button onClick={() => setLoc("/menu")} className="btn-primary" style={{ marginTop: 20 }}>Browse Menu</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 24px 60px" }}>
      <button onClick={() => window.history.back()} style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.5)", background: "none", border: "none", cursor: "pointer", fontSize: 14, marginBottom: 24 }}>
        <ChevronLeft size={16} /> Back
      </button>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 24 }}>Checkout</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {error && <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: "12px 16px", color: "#f87171", fontSize: 13 }}>{error}</div>}

          <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}><MapPin size={16} color="#0FBCD4" /> Delivery Address</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ display: "block", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Street Address *</label>
                <input value={address.street} onChange={(e) => setAddress((p) => ({ ...p, street: e.target.value }))} placeholder="123 Nile Street, Apt 4B" />
              </div>
              <div>
                <label style={{ display: "block", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>City / Area</label>
                <input value={address.city} onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))} placeholder="Fifth Settlement, Cairo" />
              </div>
              <div>
                <label style={{ display: "block", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Delivery Notes (optional)</label>
                <textarea value={address.notes} onChange={(e) => setAddress((p) => ({ ...p, notes: e.target.value }))} placeholder="Ring bell twice, leave at door..." rows={2} style={{ resize: "vertical" }} />
              </div>
            </div>
          </div>

          <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}><MapPin size={16} color="#D4AF37" /> Pick a Branch</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {branches.map((b) => (
                <button key={b.id} onClick={() => setSelectedBranch(b.id)} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: 14, borderRadius: 12, border: `1.5px solid ${selectedBranch === b.id ? "#0FBCD4" : "rgba(255,255,255,0.1)"}`, background: selectedBranch === b.id ? "rgba(15,188,212,0.1)" : "rgba(255,255,255,0.03)", cursor: "pointer", textAlign: "left" }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${selectedBranch === b.id ? "#0FBCD4" : "rgba(255,255,255,0.2)"}`, marginTop: 1, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {selectedBranch === b.id && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0FBCD4" }} />}
                  </div>
                  <div>
                    <p style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{b.name}</p>
                    <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 2 }}>{b.address}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}><CreditCard size={16} color="#8B5CF6" /> Payment Method</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[{ id: "cash", icon: <Banknote size={18} color="#22C55E" />, label: "Cash on Delivery", desc: "Pay when your order arrives" }, { id: "card", icon: <CreditCard size={18} color="#1A6FA8" />, label: "Visa / Credit Card", desc: "Pay securely online" }].map((m) => (
                <button key={m.id} onClick={() => setPayMethod(m.id as any)} style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 12, border: `1.5px solid ${payMethod === m.id ? "#0FBCD4" : "rgba(255,255,255,0.1)"}`, background: payMethod === m.id ? "rgba(15,188,212,0.1)" : "rgba(255,255,255,0.03)", cursor: "pointer", textAlign: "left" }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${payMethod === m.id ? "#0FBCD4" : "rgba(255,255,255,0.2)"}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {payMethod === m.id && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0FBCD4" }} />}
                  </div>
                  {m.icon}
                  <div>
                    <p style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{m.label}</p>
                    <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>{m.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: "sticky", top: 80 }}>
          <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 16 }}>Order Summary</h3>
            <div style={{ maxHeight: 200, overflowY: "auto", marginBottom: 16 }}>
              {items.map((i) => (
                <div key={i.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: "rgba(255,255,255,0.65)", fontSize: 13 }}>{i.name} × {i.quantity}</span>
                  <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>EGP {(i.price * i.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "12px 0" }} />
            {[
              { label: "Subtotal", val: `EGP ${subtotal.toFixed(0)}` },
              { label: "Delivery", val: `EGP ${deliveryFee}` },
              coupon ? { label: `Discount (${coupon.code})`, val: `- EGP ${coupon.discount.toFixed(0)}`, col: "#4ade80" } : null,
            ].filter(Boolean).map((row: any) => (
              <div key={row.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{row.label}</span>
                <span style={{ color: row.col ?? "rgba(255,255,255,0.65)", fontSize: 13 }}>{row.val}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.07)" }}>
              <span style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>Total</span>
              <span style={{ color: "#D4AF37", fontWeight: 800, fontSize: 18 }}>EGP {grandTotal.toFixed(0)}</span>
            </div>
            <button onClick={place} disabled={loading} className="btn-gold" style={{ width: "100%", justifyContent: "center", marginTop: 16, fontSize: 15, opacity: loading ? 0.7 : 1 }}>
              {loading ? <><Loader size={16} style={{ animation: "spin 0.7s linear infinite" }} /> Placing Order...</> : "Place Order"}
            </button>
            {user && <p style={{ textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 10 }}>Ordering as {user.name}</p>}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .checkout-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
