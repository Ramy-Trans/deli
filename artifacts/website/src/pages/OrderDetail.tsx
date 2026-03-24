import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { ChevronLeft, Package, Clock, CheckCircle, XCircle, Bike, ChefHat, Fish } from "lucide-react";

interface OrderDetail {
  id: number;
  status: string;
  total: string;
  subtotal: string;
  deliveryFee: string;
  deliveryAddress: string;
  createdAt: string;
  paymentMethod: string;
  branch?: { name: string };
  rider?: { name: string; phone: string };
  items: Array<{ id: number; quantity: number; totalPrice: string; product?: { name: string; basePrice: string }; productName?: string; }>;
  statusHistory?: Array<{ status: string; createdAt: string; }>;
}

const STATUS_STEPS = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"];
const STATUS_LABELS: Record<string, string> = {
  pending: "Order Placed", confirmed: "Confirmed", preparing: "Preparing", out_for_delivery: "On the Way", delivered: "Delivered", cancelled: "Cancelled",
};
const STATUS_CONFIG: Record<string, { color: string; icon: any; bg: string }> = {
  pending: { color: "#D4AF37", icon: Clock, bg: "rgba(212,175,55,0.15)" },
  confirmed: { color: "#0FBCD4", icon: CheckCircle, bg: "rgba(15,188,212,0.15)" },
  preparing: { color: "#8B5CF6", icon: ChefHat, bg: "rgba(139,92,246,0.15)" },
  out_for_delivery: { color: "#F59E0B", icon: Bike, bg: "rgba(245,158,11,0.15)" },
  delivered: { color: "#22C55E", icon: CheckCircle, bg: "rgba(34,197,94,0.15)" },
  cancelled: { color: "#EF4444", icon: XCircle, bg: "rgba(239,68,68,0.15)" },
};

export default function OrderDetailPage() {
  const [, params] = useRoute("/orders/:id");
  const [, setLoc] = useLocation();
  const { token } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    const load = () =>
      fetch(`/api/orders/${params.id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then(setOrder)
        .catch(() => {})
        .finally(() => setLoading(false));
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [params?.id, token]);

  if (loading) {
    return (
      <div style={{ maxWidth: 700, margin: "0 auto", padding: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[...Array(3)].map((_, i) => <div key={i} style={{ height: 120, borderRadius: 16, background: "rgba(255,255,255,0.04)" }} />)}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <Fish size={48} style={{ opacity: 0.15, margin: "0 auto 16px", display: "block" }} />
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 16 }}>Order not found</p>
        <button onClick={() => setLoc("/orders")} className="btn-outline" style={{ marginTop: 20 }}>Back to Orders</button>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  const currentStep = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 24px 60px" }}>
      <button onClick={() => setLoc("/orders")} style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.5)", background: "none", border: "none", cursor: "pointer", fontSize: 14, marginBottom: 24 }}>
        <ChevronLeft size={16} /> My Orders
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>Order #{order.id}</h1>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, marginTop: 4 }}>
            {new Date(order.createdAt).toLocaleDateString("en-EG", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: cfg.bg, borderRadius: 10, padding: "8px 12px" }}>
          <Icon size={14} color={cfg.color} />
          <span style={{ color: cfg.color, fontWeight: 700, fontSize: 13 }}>{STATUS_LABELS[order.status] ?? order.status}</span>
        </div>
      </div>

      {!isCancelled && (
        <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: 20 }}>Order Progress</h3>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 14, top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.08)", zIndex: 0 }} />
            {STATUS_STEPS.map((step, i) => {
              const done = i <= currentStep;
              const s = STATUS_CONFIG[step];
              const StepIcon = done ? s?.icon ?? Package : Package;
              return (
                <div key={step} style={{ display: "flex", gap: 16, marginBottom: i < STATUS_STEPS.length - 1 ? 20 : 0, position: "relative", zIndex: 1 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: done ? s?.bg : "rgba(255,255,255,0.05)", border: `2px solid ${done ? s?.color : "rgba(255,255,255,0.1)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <StepIcon size={12} color={done ? s?.color : "rgba(255,255,255,0.2)"} />
                  </div>
                  <div style={{ paddingTop: 4 }}>
                    <p style={{ color: done ? "#fff" : "rgba(255,255,255,0.3)", fontSize: 14, fontWeight: done ? 700 : 400 }}>{STATUS_LABELS[step]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: 14 }}>Items</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {(order.items ?? []).map((item) => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ background: "rgba(15,188,212,0.15)", color: "#0FBCD4", borderRadius: 6, padding: "2px 7px", fontSize: 11, fontWeight: 700 }}>{item.quantity}×</span>
                <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>{item.product?.name ?? item.productName ?? `Item #${item.id}`}</span>
              </div>
              <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 13 }}>EGP {Number(item.totalPrice ?? 0).toFixed(0)}</span>
            </div>
          ))}
        </div>
        <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "16px 0" }} />
        {[
          { label: "Subtotal", val: `EGP ${Number(order.subtotal ?? 0).toFixed(0)}` },
          { label: "Delivery", val: `EGP ${Number(order.deliveryFee ?? 25).toFixed(0)}` },
          { label: "Total", val: `EGP ${Number(order.total).toFixed(0)}`, bold: true },
        ].map((row) => (
          <div key={row.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{row.label}</span>
            <span style={{ color: row.bold ? "#D4AF37" : "rgba(255,255,255,0.7)", fontSize: row.bold ? 15 : 13, fontWeight: row.bold ? 800 : 500 }}>{row.val}</span>
          </div>
        ))}
      </div>

      <div style={{ background: "#0F2437", borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: 12 }}>Delivery Info</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>Address</span>
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 600, textAlign: "right", maxWidth: "60%" }}>{order.deliveryAddress}</span>
          </div>
          {order.branch && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>Branch</span>
              <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{order.branch.name}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>Payment</span>
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 600, textTransform: "capitalize" }}>{order.paymentMethod?.replace(/_/g, " ")}</span>
          </div>
          {order.rider && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>Rider</span>
              <span style={{ color: "#0FBCD4", fontSize: 13, fontWeight: 600 }}>{order.rider.name}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
