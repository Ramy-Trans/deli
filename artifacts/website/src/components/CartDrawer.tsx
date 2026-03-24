import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { X, Minus, Plus, ShoppingCart, Tag, Loader, Trash2 } from "lucide-react";
import { useLocation } from "wouter";

interface CartDrawerProps {
  onClose: () => void;
  onAuthRequired: () => void;
}

export default function CartDrawer({ onClose, onAuthRequired }: CartDrawerProps) {
  const { items, removeItem, updateQuantity, total, count, coupon, applyCoupon } = useCart();
  const { isAuthed } = useAuth();
  const [, setLoc] = useLocation();
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = items.length > 0 ? 25 : 0;

  const applyCouponCode = async () => {
    if (!couponInput.trim()) return;
    setCouponError(""); setCouponLoading(true);
    try {
      const res = await fetch(`/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim().toUpperCase(), orderAmount: subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        applyCoupon({ code: couponInput.trim().toUpperCase(), discount: data.discount, couponId: data.couponId });
        setCouponInput("");
      } else {
        setCouponError(data.message ?? "Invalid coupon");
      }
    } catch {
      setCouponError("Failed to validate coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const goCheckout = () => {
    if (!isAuthed) { onClose(); onAuthRequired(); return; }
    onClose();
    setLoc("/checkout");
  };

  return (
    <>
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 150 }} onClick={onClose} />
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0, width: "100%", maxWidth: 420, zIndex: 160,
        background: "#0F2437", display: "flex", flexDirection: "column",
        boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShoppingCart size={20} color="#D4AF37" />
            <h2 style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Your Cart</h2>
            {count > 0 && <span style={{ background: "rgba(212,175,55,0.2)", color: "#D4AF37", borderRadius: 8, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>{count}</span>}
          </div>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.07)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)" }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {items.length === 0 ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, paddingTop: 60 }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ShoppingCart size={36} color="rgba(255,255,255,0.2)" />
              </div>
              <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Your cart is empty</p>
              <button onClick={onClose} className="btn-outline" style={{ fontSize: 13, padding: "8px 20px" }}>Browse Menu</button>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div key={item.id} style={{ display: "flex", gap: 12, padding: 14, background: "rgba(255,255,255,0.04)", borderRadius: 14, border: "1px solid rgba(255,255,255,0.06)" }}>
                  {item.image && (
                    <img src={item.image} alt={item.name} style={{ width: 60, height: 60, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: "#fff", fontWeight: 700, fontSize: 14, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</p>
                    {item.variantName && <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>{item.variantName}</p>}
                    <p style={{ color: "#D4AF37", fontWeight: 700, fontSize: 14, marginTop: 4 }}>EGP {(item.price * item.quantity).toFixed(0)}</p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.08)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><Minus size={13} /></button>
                      <span style={{ color: "#fff", fontWeight: 700, fontSize: 14, minWidth: 16, textAlign: "center" }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(26,111,168,0.4)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><Plus size={13} /></button>
                    </div>
                    <button onClick={() => removeItem(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(239,68,68,0.6)" }}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div style={{ padding: "16px 20px 24px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={couponInput}
                  onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError(""); }}
                  placeholder="Promo code"
                  style={{ flex: 1, fontSize: 13, padding: "10px 12px" }}
                />
                <button onClick={applyCouponCode} disabled={couponLoading} style={{ background: "#1A6FA8", border: "none", borderRadius: 10, padding: "10px 16px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  {couponLoading ? <Loader size={14} style={{ animation: "spin 0.7s linear infinite" }} /> : <Tag size={14} />}
                  Apply
                </button>
              </div>
              {couponError && <p style={{ color: "#f87171", fontSize: 12, marginTop: 6 }}>{couponError}</p>}
              {coupon && <p style={{ color: "#4ade80", fontSize: 12, marginTop: 6 }}>✓ {coupon.code} applied — EGP {coupon.discount.toFixed(0)} off</p>}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.55)", fontSize: 13 }}>
                <span>Subtotal</span><span>EGP {subtotal.toFixed(0)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.55)", fontSize: 13 }}>
                <span>Delivery</span><span>{coupon?.discount === deliveryFee ? <s style={{ opacity: 0.5 }}>EGP {deliveryFee}</s> : `EGP ${deliveryFee}`}</span>
              </div>
              {coupon && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#4ade80", fontSize: 13 }}>
                  <span>Discount ({coupon.code})</span><span>- EGP {coupon.discount.toFixed(0)}</span>
                </div>
              )}
              <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "4px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", color: "#fff", fontSize: 15, fontWeight: 800 }}>
                <span>Total</span><span style={{ color: "#D4AF37" }}>EGP {(subtotal + deliveryFee - (coupon?.discount ?? 0)).toFixed(0)}</span>
              </div>
            </div>

            <button onClick={goCheckout} className="btn-gold" style={{ width: "100%", justifyContent: "center", fontSize: 15 }}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
