import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { ChevronLeft, Package, Clock, CheckCircle, XCircle, Bike, ChefHat } from "lucide-react";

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
  items: Array<{ id: number; quantity: number; totalPrice: string; product?: { name: string }; productName?: string; }>;
  statusHistory?: Array<{ status: string; createdAt: string; }>;
}

const STATUS_STEPS = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"];
const STATUS_LABELS: Record<string, string> = {
  pending: "Order Placed",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "On the Way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const STATUS_CONFIG: Record<string, { color: string; icon: any; bg: string }> = {
  pending:          { color: "#D97706", icon: Clock,        bg: "#FFFBEB" },
  confirmed:        { color: "#2563EB", icon: CheckCircle,  bg: "#EFF6FF" },
  preparing:        { color: "#7C3AED", icon: ChefHat,      bg: "#F5F3FF" },
  out_for_delivery: { color: "#0891B2", icon: Bike,         bg: "#ECFEFF" },
  delivered:        { color: "#16A34A", icon: CheckCircle,  bg: "#F0FDF4" },
  cancelled:        { color: "#DC2626", icon: XCircle,      bg: "#FEF2F2" },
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
      <div style={{ background: "var(--bg-alt)", minHeight: "100vh", padding: "40px 24px" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", display: "flex", flexDirection: "column", gap: 12 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="sg-skeleton" style={{ height: 120, borderRadius: 16 }} />)}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ background: "var(--bg-alt)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 24px" }}>
        <div style={{ textAlign: "center" }}>
          <Package size={48} color="var(--gray-300)" style={{ marginBottom: 16 }} />
          <p style={{ color: "var(--dark)", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Order not found</p>
          <button onClick={() => setLoc("/orders")} className="sg-btn sg-btn-outline" style={{ marginTop: 20, padding: "10px 20px" }}>Back to Orders</button>
        </div>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  const currentStep = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  const card = (children: React.ReactNode) => (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 22, boxShadow: "var(--shadow-sm)", marginBottom: 14 }}>
      {children}
    </div>
  );

  return (
    <div style={{ background: "var(--bg-alt)", minHeight: "100vh", padding: "32px 24px 80px" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <button
          onClick={() => setLoc("/orders")}
          className="sg-btn sg-btn-ghost"
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, padding: "8px 12px", borderRadius: 8, marginBottom: 24 }}
        >
          <ChevronLeft size={16} /> My Orders
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: "var(--dark)", letterSpacing: "-0.5px" }}>Order #{order.id}</h1>
            <p style={{ color: "var(--gray-400)", fontSize: 13, marginTop: 4 }}>
              {new Date(order.createdAt).toLocaleDateString("en-EG", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: cfg.bg, borderRadius: 10, padding: "8px 14px" }}>
            <Icon size={14} color={cfg.color} />
            <span style={{ color: cfg.color, fontWeight: 700, fontSize: 13 }}>{STATUS_LABELS[order.status] ?? order.status}</span>
          </div>
        </div>

        {/* Progress tracker */}
        {!isCancelled && card(
          <>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--dark)", marginBottom: 20 }}>Order Progress</h3>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 13, top: 14, bottom: 14, width: 2, background: "var(--gray-100)", zIndex: 0 }} />
              {STATUS_STEPS.map((step, i) => {
                const done = i <= currentStep;
                const s = STATUS_CONFIG[step];
                const StepIcon = done ? (s?.icon ?? Package) : Package;
                return (
                  <div key={step} style={{ display: "flex", gap: 16, marginBottom: i < STATUS_STEPS.length - 1 ? 18 : 0, position: "relative", zIndex: 1 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: done ? s?.bg : "var(--gray-50)",
                      border: `2px solid ${done ? s?.color : "var(--gray-200)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>
                      <StepIcon size={12} color={done ? s?.color : "var(--gray-300)"} />
                    </div>
                    <div style={{ paddingTop: 5 }}>
                      <p style={{ color: done ? "var(--dark)" : "var(--gray-300)", fontSize: 14, fontWeight: done ? 700 : 400 }}>
                        {STATUS_LABELS[step]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Items */}
        {card(
          <>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--dark)", marginBottom: 16 }}>Items</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              {(order.items ?? []).map((item) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{
                      background: "var(--primary-light)", color: "var(--primary)",
                      borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, flexShrink: 0,
                    }}>{item.quantity}×</span>
                    <span style={{ color: "var(--dark)", fontSize: 13 }}>{item.product?.name ?? item.productName ?? `Item #${item.id}`}</span>
                  </div>
                  <span style={{ color: "var(--gray-500)", fontSize: 13, fontWeight: 600 }}>EGP {Number(item.totalPrice ?? 0).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: "var(--border)", margin: "14px 0" }} />
            {[
              { label: "Subtotal", val: `EGP ${Number(order.subtotal ?? 0).toFixed(0)}` },
              { label: "Delivery", val: `EGP ${Number(order.deliveryFee ?? 25).toFixed(0)}` },
              { label: "Total", val: `EGP ${Number(order.total).toFixed(0)}`, bold: true },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "var(--gray-500)", fontSize: 13 }}>{row.label}</span>
                <span style={{ color: row.bold ? "var(--primary)" : "var(--dark)", fontSize: row.bold ? 15 : 13, fontWeight: row.bold ? 800 : 500 }}>{row.val}</span>
              </div>
            ))}
          </>
        )}

        {/* Delivery info */}
        {card(
          <>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--dark)", marginBottom: 14 }}>Delivery Info</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Address", val: order.deliveryAddress },
                order.branch ? { label: "Branch", val: order.branch.name } : null,
                { label: "Payment", val: order.paymentMethod?.replace(/_/g, " ") },
                order.rider ? { label: "Rider", val: order.rider.name } : null,
              ].filter(Boolean).map((row: any) => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ color: "var(--gray-400)", fontSize: 13, flexShrink: 0 }}>{row.label}</span>
                  <span style={{ color: "var(--dark)", fontSize: 13, fontWeight: 600, textAlign: "right", textTransform: row.label === "Payment" ? "capitalize" : "none" }}>{row.val}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
