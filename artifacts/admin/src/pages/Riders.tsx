import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";
import { Navbar } from "./Dashboard";
import { API } from "@/App";

const STATUS_COLORS: Record<string, string> = {
  offline: "#6B7280", available: "#22C55E", delivering: "#F97316", on_break: "#F59E0B",
};
const STATUS_LABELS: Record<string, string> = {
  offline: "Offline", available: "Available", delivering: "Delivering", on_break: "On Break",
};

export default function RidersPage() {
  const [, setLocation] = useLocation();
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", vehicleType: "motorcycle", vehiclePlate: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = () => {
    apiFetch("/api/admin/riders")
      .then(setRiders)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await apiFetch("/api/admin/riders", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", phone: "", vehicleType: "motorcycle", vehiclePlate: "" });
      setShowCreate(false);
      load();
    } catch (err: any) {
      setFormError(err.message);
    }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to remove this rider?")) return;
    await apiFetch(`/api/admin/riders/${id}`, { method: "DELETE" });
    load();
  };

  const handleStatusChange = async (id: number, status: string) => {
    await apiFetch(`/api/admin/riders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  };

  const riderDashboardUrl = `${API}/rider`;

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setLocation("/login");
  };

  return (
    <div className="min-h-screen" style={{ background: "#0D1B2A" }}>
      <Navbar onLogout={handleLogout} active="/riders" />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Delivery Riders</h1>
            <p className="text-blue-300 text-sm mt-1">{riders.length} rider{riders.length !== 1 ? "s" : ""} registered</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #D4AF37, #F0D060)", color: "#0D1B2A" }}
          >
            + Add Rider
          </button>
        </div>

        <div className="mb-6 p-4 rounded-2xl border border-blue-400/20" style={{ background: "rgba(59,130,246,0.08)" }}>
          <div className="text-blue-300 text-xs font-semibold mb-1">RIDER DASHBOARD LINK</div>
          <div className="flex items-center gap-3">
            <span className="text-white text-sm font-mono break-all">{riderDashboardUrl}</span>
            <button
              onClick={() => navigator.clipboard.writeText(riderDashboardUrl)}
              className="shrink-0 px-3 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-xs hover:bg-blue-500/30 transition-colors"
            >
              Copy
            </button>
          </div>
          <div className="text-blue-400 text-xs mt-2">Share this link with riders. They open it on their phone browser to start GPS tracking.</div>
        </div>

        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
            <div className="w-full max-w-md rounded-2xl border border-white/20 p-6" style={{ background: "#1A3A5C" }}>
              <h2 className="text-white font-bold text-lg mb-4">Add New Rider</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-blue-300 text-sm mb-1 block">Full Name *</label>
                  <input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Ahmed Mohamed"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    required
                  />
                </div>
                <div>
                  <label className="text-blue-300 text-sm mb-1 block">Phone Number *</label>
                  <input
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+201234567890"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    required
                  />
                </div>
                <div>
                  <label className="text-blue-300 text-sm mb-1 block">Vehicle Type</label>
                  <select
                    value={form.vehicleType}
                    onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  >
                    <option value="motorcycle">Motorcycle</option>
                    <option value="bicycle">Bicycle</option>
                    <option value="car">Car</option>
                    <option value="scooter">Scooter</option>
                  </select>
                </div>
                <div>
                  <label className="text-blue-300 text-sm mb-1 block">Vehicle Plate</label>
                  <input
                    value={form.vehiclePlate}
                    onChange={e => setForm(f => ({ ...f, vehiclePlate: e.target.value }))}
                    placeholder="ABC 1234"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>
                {formError && (
                  <div className="px-4 py-2 bg-red-500/20 border border-red-400/30 rounded-xl text-red-300 text-sm">{formError}</div>
                )}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowCreate(false); setFormError(""); }}
                    className="flex-1 py-3 rounded-xl border border-white/20 text-blue-300 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-3 rounded-xl font-bold transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg, #D4AF37, #F0D060)", color: "#0D1B2A" }}
                  >
                    {saving ? "Creating..." : "Create Rider"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {riders.map(rider => (
              <div key={rider.id} className="rounded-2xl border border-white/10 p-4" style={{ background: "rgba(255,255,255,0.04)" }}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold text-white"
                      style={{ background: "rgba(255,255,255,0.1)" }}>
                      {rider.user?.name?.charAt(0) ?? "?"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{rider.user?.name ?? "Unknown"}</span>
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{ background: (STATUS_COLORS[rider.status] ?? "#6B7280") + "25", color: STATUS_COLORS[rider.status] ?? "#6B7280" }}
                        >
                          {STATUS_LABELS[rider.status] ?? rider.status}
                        </span>
                      </div>
                      <div className="text-blue-300 text-sm">{rider.user?.phone ?? ""}</div>
                      <div className="text-blue-400 text-xs">🏍️ {rider.vehicleType} {rider.vehiclePlate ? `· ${rider.vehiclePlate}` : ""}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={rider.status}
                      onChange={e => handleStatusChange(rider.id, e.target.value)}
                      onClick={e => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-lg text-xs border border-white/20 text-white focus:outline-none"
                      style={{ background: "#1A3A5C" }}
                    >
                      <option value="offline">Offline</option>
                      <option value="available">Available</option>
                      <option value="delivering">Delivering</option>
                      <option value="on_break">On Break</option>
                    </select>
                    <button
                      onClick={() => handleDelete(rider.id)}
                      className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors text-sm"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-4 text-xs text-blue-400">
                  <span>⭐ {rider.rating}</span>
                  <span>📦 {rider.totalDeliveries} deliveries</span>
                  {rider.isVerified && <span className="text-green-400">✓ Verified</span>}
                </div>
              </div>
            ))}
            {riders.length === 0 && (
              <div className="text-center py-20 text-blue-400">
                No riders yet. Click "Add Rider" to create your first delivery agent.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
