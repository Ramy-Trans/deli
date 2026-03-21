import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";
import BottomTabs from "@/components/BottomTabs";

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

const FILTERS = ["all", "placed", "accepted", "preparing", "on_the_way", "delivered", "cancelled"];

export default function OrdersPage() {
  const [, setLoc] = useLocation();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const load = async (quiet = false) => {
    if (!quiet) setLoading(true);
    else setRefreshing(true);
    apiFetch("/api/admin/orders")
      .then(setOrders)
      .catch(() => {})
      .finally(() => { setLoading(false); setRefreshing(false); });
  };

  useEffect(() => { load(); }, []);

  const shown = filter === "all" ? orders : orders.filter(o => o.status === filter);

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", flexDirection: "column" }}>
      <div className="header-gradient">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>Orders</div>
          <button
            onClick={() => load(true)}
            style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 20, padding: "6px 14px", color: "#fff", fontSize: 12, cursor: "pointer" }}
          >{refreshing ? "..." : "↻ Refresh"}</button>
        </div>
        {/* Filter pills scroll */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                flexShrink: 0, borderRadius: 20, padding: "5px 14px",
                border: `1px solid ${filter === f ? (STATUS_COLOR[f] ?? "var(--gold)") : "rgba(255,255,255,0.15)"}`,
                background: filter === f ? (STATUS_COLOR[f] ?? "var(--gold)") + "25" : "transparent",
                color: filter === f ? (STATUS_COLOR[f] ?? "var(--gold)") : "rgba(255,255,255,0.6)",
                fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}
            >
              {f === "all" ? "All" : STATUS_LABEL[f] ?? f}
            </button>
          ))}
        </div>
      </div>

      <div className="page" style={{ padding: 12 }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 60 }}><div className="spinner" /></div>
        ) : shown.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>No orders found</div>
        ) : (
          shown.map((order, i) => (
            <OrderRow key={order.id} order={order} onTap={() => setLoc(`/orders/${order.id}`)} />
          ))
        )}
      </div>
      <BottomTabs />
    </div>
  );
}

function OrderRow({ order, onTap }: { order: any; onTap: () => void }) {
  const color = STATUS_COLOR[order.status] ?? "#3B82F6";
  return (
    <div
      className="card press-item"
      onClick={onTap}
      style={{ marginBottom: 10, borderLeft: `3px solid ${color}` }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{order.orderNumber}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
            {order.user?.name ?? "Unknown"} · {order.user?.phone ?? ""}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <span className="pill" style={{ background: color + "20", color }}>
            {STATUS_LABEL[order.status] ?? order.status}
          </span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
            {new Date(order.createdAt).toLocaleTimeString("en-EG", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {order.items?.length ?? 0} item{order.items?.length !== 1 ? "s" : ""}
          {order.rider ? ` · 🚴 ${order.rider.user?.name}` : ""}
        </span>
        <span style={{ fontSize: 15, fontWeight: 700, color: "var(--gold)" }}>
          EGP {parseFloat(order.total).toFixed(0)}
        </span>
      </div>
    </div>
  );
}
