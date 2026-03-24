import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { Package, Clock, CheckCircle, XCircle, Bike, ChefHat, Fish } from "lucide-react";

interface Order {
  id: number;
  status: string;
  total: string;
  deliveryAddress: string;
  createdAt: string;
  paymentMethod: string;
  items?: any[];
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; bg: string }> = {
  pending: { label: "Pending", color: "#D4AF37", icon: Clock, bg: "rgba(212,175,55,0.15)" },
  confirmed: { label: "Confirmed", color: "#0FBCD4", icon: CheckCircle, bg: "rgba(15,188,212,0.15)" },
  preparing: { label: "Preparing", color: "#8B5CF6", icon: ChefHat, bg: "rgba(139,92,246,0.15)" },
  out_for_delivery: { label: "On the Way", color: "#F59E0B", icon: Bike, bg: "rgba(245,158,11,0.15)" },
  delivered: { label: "Delivered", color: "#22C55E", icon: CheckCircle, bg: "rgba(34,197,94,0.15)" },
  cancelled: { label: "Cancelled", color: "#EF4444", icon: XCircle, bg: "rgba(239,68,68,0.15)" },
};

export default function OrdersPage({ onAuthRequired }: { onAuthRequired: () => void }) {
  const { token, isAuthed } = useAuth();
  const [, setLoc] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthed) { onAuthRequired(); setLoading(false); return; }
    fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setOrders(Array.isArray(d) ? d : d?.orders ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, isAuthed]);

  if (loading) {
    return (
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px" }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 24 }}>My Orders</h1>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[...Array(4)].map((_, i) => <div key={i} style={{ height: 100, borderRadius: 16, background: "rgba(255,255,255,0.04)" }} />)}
        </div>
      </div>
    );
  }

  if (!isAuthed) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <Package size={48} style={{ opacity: 0.2, margin: "0 auto 16px", display: "block" }} />
        <h2 style={{ color: "#fff", fontWeight: 700, marginBottom: 8 }}>Sign in to view orders</h2>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 24 }}>Track your order history and current deliveries</p>
        <button onClick={onAuthRequired} className="btn-primary">Sign In</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 24px 60px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 4 }}>My Orders</h1>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginBottom: 24 }}>{orders.length} order{orders.length !== 1 ? "s" : ""} total</p>

      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <Fish size={48} style={{ opacity: 0.15, margin: "0 auto 16px", display: "block" }} />
          <h2 style={{ color: "#fff", fontWeight: 700, marginBottom: 8 }}>No orders yet</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 24 }}>Start your first seafood adventure!</p>
          <button onClick={() => setLoc("/menu")} className="btn-primary">Browse Menu</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending;
            const Icon = cfg.icon;
            return (
              <div key={order.id} style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 18, cursor: "pointer", transition: "border-color 0.2s" }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)"}
                onClick={() => setLoc(`/orders/${order.id}`)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <p style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Order #{order.id}</p>
                    <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, marginTop: 2 }}>
                      {new Date(order.createdAt).toLocaleDateString("en-EG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, background: cfg.bg, borderRadius: 8, padding: "6px 10px" }}>
                    <Icon size={13} color={cfg.color} />
                    <span style={{ color: cfg.color, fontSize: 12, fontWeight: 700 }}>{cfg.label}</span>
                  </div>
                </div>
                <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "10px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}>{order.deliveryAddress}</p>
                    <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 2, textTransform: "capitalize" }}>{order.paymentMethod?.replace(/_/g, " ")}</p>
                  </div>
                  <span style={{ color: "#D4AF37", fontWeight: 800, fontSize: 16 }}>EGP {Number(order.total).toFixed(0)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
