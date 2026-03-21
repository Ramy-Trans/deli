import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { apiFetch } from "@/lib/api";

const STATUS_LABEL: Record<string, string> = {
  placed: "Placed", payment_pending: "Awaiting Payment", accepted: "Accepted",
  preparing: "Preparing", packed: "Packed", waiting_rider: "Waiting Rider",
  rider_assigned: "Rider Assigned", picked_up: "Picked Up",
  on_the_way: "On The Way", near_customer: "Almost There",
  delivered: "Delivered", completed: "Completed", cancelled: "Cancelled",
};

const STATUS_COLOR: Record<string, string> = {
  placed: "#3B82F6", payment_pending: "#F59E0B", accepted: "#22C55E",
  preparing: "#8B5CF6", packed: "#06B6D4", on_the_way: "#D4AF37",
  near_customer: "#F97316", delivered: "#22C55E", completed: "#22C55E", cancelled: "#EF4444",
};

const NEXT_STATUSES: Record<string, string[]> = {
  placed: ["accepted", "cancelled"],
  payment_pending: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["packed"],
  packed: ["on_the_way"],
  waiting_rider: ["on_the_way"],
  rider_assigned: ["picked_up"],
  picked_up: ["on_the_way"],
  on_the_way: ["near_customer", "delivered"],
  near_customer: ["delivered"],
};

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const [, setLoc] = useLocation();

  const [order, setOrder] = useState<any | null>(null);
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showRiders, setShowRiders] = useState(false);

  const load = async () => {
    const [orders, rs] = await Promise.all([
      apiFetch("/api/admin/orders").catch(() => []),
      apiFetch("/api/admin/riders").catch(() => []),
    ]);
    const found = orders.find((o: any) => String(o.id) === String(orderId));
    setOrder(found ?? null);
    setRiders(rs);
    setLoading(false);
  };

  useEffect(() => { load(); }, [orderId]);

  const updateStatus = async (status: string) => {
    setUpdating(true);
    await apiFetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH", body: JSON.stringify({ status }),
    }).catch(() => {});
    await load();
    setUpdating(false);
  };

  const assignRider = async (riderId: number | null) => {
    setUpdating(true);
    await apiFetch(`/api/admin/orders/${orderId}/assign-rider`, {
      method: "PATCH", body: JSON.stringify({ riderId }),
    }).catch(() => {});
    await load();
    setUpdating(false);
    setShowRiders(false);
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="spinner" />
    </div>
  );

  if (!order) return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "56px 20px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <button className="back-btn" onClick={() => setLoc("/orders")}>‹</button>
        <span style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>Order Not Found</span>
      </div>
    </div>
  );

  const statusColor = STATUS_COLOR[order.status] ?? "#3B82F6";
  const nextStatuses = NEXT_STATUSES[order.status] ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div className="header-gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <button className="back-btn" onClick={() => setLoc("/orders")}>‹</button>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>{order.orderNumber}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
              {new Date(order.createdAt).toLocaleString("en-EG")}
            </div>
          </div>
          <span className="pill" style={{ marginLeft: "auto", background: statusColor + "25", color: statusColor }}>
            {STATUS_LABEL[order.status] ?? order.status}
          </span>
        </div>
      </div>

      <div className="page" style={{ padding: "14px 14px 0" }}>
        {/* Customer */}
        <div className="section-title">CUSTOMER</div>
        <div className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 22,
              background: "linear-gradient(135deg, var(--ocean-blue), var(--aqua))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 700, color: "#fff",
            }}>
              {(order.user?.name ?? "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{order.user?.name ?? "Unknown"}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{order.user?.phone ?? ""}</div>
            </div>
          </div>
          {order.deliveryAddress && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>📍 Delivery Address</div>
              <div style={{ fontSize: 13, color: "#fff" }}>{order.deliveryAddress}</div>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="section-title">ORDER ITEMS</div>
        <div className="card" style={{ marginBottom: 12 }}>
          {order.items?.map((item: any) => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 13, color: "#fff" }}>{item.productName} × {item.quantity}</span>
              <span style={{ fontSize: 13, color: "var(--gold)", fontWeight: 600 }}>EGP {parseFloat(item.totalPrice).toFixed(0)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10 }}>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Subtotal</span>
            <span style={{ fontSize: 13, color: "#fff" }}>EGP {parseFloat(order.subtotal).toFixed(0)}</span>
          </div>
          {parseFloat(order.deliveryFee ?? 0) > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 6 }}>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Delivery</span>
              <span style={{ fontSize: 13, color: "#fff" }}>EGP {parseFloat(order.deliveryFee).toFixed(0)}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--border)", marginTop: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>Total</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: "var(--gold)" }}>EGP {parseFloat(order.total).toFixed(0)}</span>
          </div>
        </div>

        {/* Rider */}
        <div className="section-title">DELIVERY RIDER</div>
        <div className="card" style={{ marginBottom: 12 }}>
          {order.rider ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 22,
                background: "linear-gradient(135deg, #22C55E30, #22C55E10)",
                border: "1px solid #22C55E40",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
              }}>🏍️</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{order.rider.user?.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{order.rider.user?.phone} · {order.rider.vehicleType}</div>
              </div>
              <button
                onClick={() => setShowRiders(true)}
                style={{ marginLeft: "auto", background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 10, padding: "6px 12px", color: "var(--text-muted)", fontSize: 12, cursor: "pointer" }}
              >Change</button>
            </div>
          ) : (
            <button
              onClick={() => setShowRiders(true)}
              className="btn-gold"
              style={{ background: "rgba(212,175,55,0.15)", color: "var(--gold)", border: "1px solid rgba(212,175,55,0.3)" }}
            >
              + Assign Rider
            </button>
          )}
        </div>

        {/* Status Actions */}
        {nextStatuses.length > 0 && (
          <>
            <div className="section-title">UPDATE STATUS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              {nextStatuses.map(s => (
                <button
                  key={s}
                  onClick={() => updateStatus(s)}
                  disabled={updating}
                  style={{
                    background: (STATUS_COLOR[s] ?? "#3B82F6") + "20",
                    border: `1px solid ${(STATUS_COLOR[s] ?? "#3B82F6")}40`,
                    borderRadius: 14, padding: "14px 20px",
                    color: STATUS_COLOR[s] ?? "#3B82F6",
                    fontWeight: 700, fontSize: 14, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    opacity: updating ? 0.5 : 1,
                  }}
                >
                  → {STATUS_LABEL[s] ?? s}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Riders sheet */}
      {showRiders && (
        <div className="modal-overlay" onClick={() => setShowRiders(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 16 }}>Select Rider</div>
            {riders.filter(r => r.status !== "offline").map(rider => (
              <div
                key={rider.id}
                className="card-sm press-item"
                onClick={() => assignRider(rider.id)}
                style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 12, borderColor: order.riderId === rider.id ? "#22C55E" : "var(--border)" }}
              >
                <div style={{ fontSize: 24 }}>🏍️</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{rider.user?.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{rider.vehicleType} · {rider.status}</div>
                </div>
                {order.riderId === rider.id && <span style={{ color: "#22C55E", fontSize: 18 }}>✓</span>}
              </div>
            ))}
            {riders.filter(r => r.status !== "offline").length === 0 && (
              <div style={{ textAlign: "center", color: "var(--text-muted)", padding: 20, fontSize: 13 }}>
                No available riders. Set a rider to "Available" first.
              </div>
            )}
            <button className="btn-outline" style={{ marginTop: 12 }} onClick={() => setShowRiders(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
