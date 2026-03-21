import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";
import { Navbar } from "./Dashboard";

const STATUS_LABELS: Record<string, string> = {
  placed: "Placed", payment_pending: "Payment Pending", payment_confirmed: "Confirmed",
  accepted: "Accepted", preparing: "Preparing", packed: "Packed",
  waiting_rider: "Waiting Rider", rider_assigned: "Rider Assigned",
  picked_up: "Picked Up", on_the_way: "On The Way", near_customer: "Almost There",
  delivered: "Delivered", completed: "Completed", cancelled: "Cancelled",
};

const STATUS_COLORS: Record<string, string> = {
  placed: "#3B82F6", accepted: "#22C55E", preparing: "#8B5CF6",
  on_the_way: "#F97316", near_customer: "#D4AF37", delivered: "#22C55E",
  completed: "#22C55E", cancelled: "#EF4444", payment_pending: "#F59E0B",
};

const NEXT_STATUSES: Record<string, string[]> = {
  placed: ["accepted", "cancelled"],
  payment_pending: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["packed", "cancelled"],
  packed: ["waiting_rider", "on_the_way"],
  waiting_rider: ["rider_assigned", "on_the_way"],
  rider_assigned: ["picked_up"],
  picked_up: ["on_the_way"],
  on_the_way: ["near_customer", "delivered"],
  near_customer: ["delivered"],
};

export default function OrdersPage() {
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    const [o, r] = await Promise.all([
      apiFetch("/api/admin/orders").catch(() => []),
      apiFetch("/api/admin/riders").catch(() => []),
    ]);
    setOrders(o);
    setRiders(r);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatusUpdate = async (orderId: number, status: string) => {
    await apiFetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await load();
    if (selected?.id === orderId) {
      setSelected((prev: any) => ({ ...prev, status }));
    }
  };

  const handleAssignRider = async (orderId: number, riderId: number | null) => {
    await apiFetch(`/api/admin/orders/${orderId}/assign-rider`, {
      method: "PATCH",
      body: JSON.stringify({ riderId }),
    });
    await load();
  };

  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setLocation("/login");
  };

  return (
    <div className="min-h-screen" style={{ background: "#0D1B2A" }}>
      <Navbar onLogout={handleLogout} active="/orders" />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Orders</h1>
            <p className="text-blue-300 text-sm mt-1">{orders.length} total orders</p>
          </div>
          <button
            onClick={load}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-white/20 text-blue-300 hover:text-white hover:border-white/40 transition-colors"
          >
            ↻ Refresh
          </button>
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          {["all", "placed", "accepted", "preparing", "on_the_way", "delivered", "cancelled"].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border"
              style={{
                background: filter === s ? (STATUS_COLORS[s] ?? "#3B82F6") + "30" : "rgba(255,255,255,0.05)",
                borderColor: filter === s ? (STATUS_COLORS[s] ?? "#3B82F6") : "rgba(255,255,255,0.1)",
                color: filter === s ? (STATUS_COLORS[s] ?? "#3B82F6") : "#93c5fd",
              }}
            >
              {s === "all" ? "All" : STATUS_LABELS[s] ?? s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(order => (
              <div
                key={order.id}
                onClick={() => setSelected(order === selected ? null : order)}
                className="rounded-2xl border cursor-pointer transition-colors"
                style={{
                  background: selected?.id === order.id ? "rgba(212,175,55,0.08)" : "rgba(255,255,255,0.04)",
                  borderColor: selected?.id === order.id ? "rgba(212,175,55,0.4)" : "rgba(255,255,255,0.1)",
                }}
              >
                <div className="p-4 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-bold text-sm">{order.orderNumber}</span>
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          background: (STATUS_COLORS[order.status] ?? "#3B82F6") + "25",
                          color: STATUS_COLORS[order.status] ?? "#3B82F6",
                        }}
                      >
                        {STATUS_LABELS[order.status] ?? order.status}
                      </span>
                    </div>
                    <div className="text-blue-300 text-sm">
                      {order.user?.name ?? "Unknown"} · {order.user?.phone ?? ""}
                    </div>
                    <div className="text-blue-400 text-xs mt-1">
                      {order.items?.length ?? 0} items · EGP {parseFloat(order.total).toFixed(0)}
                      {order.rider && (
                        <span className="ml-2 text-green-400">🚴 {order.rider.user?.name}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-blue-400 text-xs text-right">
                    {new Date(order.createdAt).toLocaleDateString("en-EG", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>

                {selected?.id === order.id && (
                  <div className="border-t border-white/10 p-4 space-y-4">
                    <div>
                      <div className="text-blue-300 text-xs font-semibold mb-2">ORDER ITEMS</div>
                      <div className="space-y-1">
                        {order.items?.map((item: any) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span className="text-white">{item.productName} × {item.quantity}</span>
                            <span className="text-blue-300">EGP {parseFloat(item.totalPrice).toFixed(0)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {order.deliveryAddress && (
                      <div>
                        <div className="text-blue-300 text-xs font-semibold mb-1">DELIVERY ADDRESS</div>
                        <div className="text-white text-sm">{order.deliveryAddress}</div>
                      </div>
                    )}

                    <div>
                      <div className="text-blue-300 text-xs font-semibold mb-2">UPDATE STATUS</div>
                      <div className="flex gap-2 flex-wrap">
                        {(NEXT_STATUSES[order.status] ?? []).map(s => (
                          <button
                            key={s}
                            onClick={e => { e.stopPropagation(); handleStatusUpdate(order.id, s); }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity hover:opacity-80"
                            style={{ background: STATUS_COLORS[s] ?? "#3B82F6", color: "#fff" }}
                          >
                            → {STATUS_LABELS[s] ?? s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-blue-300 text-xs font-semibold mb-2">ASSIGN RIDER</div>
                      <div className="flex gap-2 flex-wrap">
                        {riders.filter(r => r.status !== "offline").map(rider => (
                          <button
                            key={rider.id}
                            onClick={e => { e.stopPropagation(); handleAssignRider(order.id, rider.id); }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                            style={{
                              background: order.riderId === rider.id ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
                              borderColor: order.riderId === rider.id ? "#22C55E" : "rgba(255,255,255,0.2)",
                              color: order.riderId === rider.id ? "#22C55E" : "#93c5fd",
                            }}
                          >
                            {order.riderId === rider.id ? "✓ " : ""}{rider.user?.name} ({rider.vehicleType})
                          </button>
                        ))}
                        {riders.filter(r => r.status !== "offline").length === 0 && (
                          <span className="text-blue-400 text-xs">No available riders. Set a rider to "available" first.</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-20 text-blue-400">No orders found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
