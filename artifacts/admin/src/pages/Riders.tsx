import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { API } from "@/lib/api";
import BottomTabs from "@/components/BottomTabs";

const STATUS_COLOR: Record<string, string> = {
  offline: "#6B7280", available: "#22C55E", busy: "#F97316",
};
const STATUS_LABEL: Record<string, string> = {
  offline: "Offline", available: "Available", busy: "Busy",
};

const STATUSES = ["offline", "available", "busy"];

const INITIAL_FORM = { name: "", phone: "", vehicleType: "motorcycle", vehiclePlate: "" };

export default function RidersPage() {
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const load = () => {
    apiFetch("/api/admin/riders")
      .then(setRiders).catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(""); setSaving(true);
    try {
      await apiFetch("/api/admin/riders", { method: "POST", body: JSON.stringify(form) });
      setForm(INITIAL_FORM); setShowCreate(false); load();
    } catch (err: any) { setFormError(err.message); }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this rider?")) return;
    await apiFetch(`/api/admin/riders/${id}`, { method: "DELETE" }).catch(() => {});
    load();
  };

  const handleStatus = async (id: number, status: string) => {
    await apiFetch(`/api/admin/riders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }).catch(() => {});
    load();
  };

  const riderUrl = `${API}/rider`;

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div className="header-gradient">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>Riders</div>
          <button
            onClick={() => setShowCreate(true)}
            style={{
              background: "linear-gradient(135deg, #D4AF37, #F0D060)", color: "#0A1628",
              fontWeight: 700, border: "none", borderRadius: 20, padding: "7px 16px", fontSize: 13, cursor: "pointer",
            }}
          >+ Add Rider</button>
        </div>
        {/* Rider dashboard link */}
        <div style={{ background: "rgba(15,188,212,0.1)", borderRadius: 12, padding: "10px 14px", border: "1px solid rgba(15,188,212,0.2)" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--aqua)", letterSpacing: 0.5, marginBottom: 4 }}>RIDER DASHBOARD LINK</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ flex: 1, fontSize: 11, color: "rgba(255,255,255,0.7)", fontFamily: "monospace", wordBreak: "break-all" }}>{riderUrl}</div>
            <button
              onClick={() => navigator.clipboard.writeText(riderUrl)}
              style={{ background: "rgba(15,188,212,0.2)", border: "none", borderRadius: 8, padding: "4px 10px", color: "var(--aqua)", fontSize: 11, cursor: "pointer", flexShrink: 0 }}
            >Copy</button>
          </div>
        </div>
      </div>

      <div className="page" style={{ padding: 14 }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 60 }}><div className="spinner" /></div>
        ) : riders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🏍️</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 6 }}>No Riders Yet</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Tap "Add Rider" to create your first delivery agent</div>
          </div>
        ) : (
          riders.map(rider => (
            <RiderCard
              key={rider.id}
              rider={rider}
              expanded={expandedId === rider.id}
              onToggle={() => setExpandedId(expandedId === rider.id ? null : rider.id)}
              onStatusChange={(s) => handleStatus(rider.id, s)}
              onDelete={() => handleDelete(rider.id)}
            />
          ))
        )}
      </div>

      {/* Create Sheet */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 20 }}>Add New Rider</div>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label className="form-label">Full Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Ahmed Mohamed" className="input" required />
              </div>
              <div>
                <label className="form-label">Phone Number *</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+201234567890" className="input" required />
              </div>
              <div>
                <label className="form-label">Vehicle Type</label>
                <select value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}
                  className="input" style={{ appearance: "none" }}>
                  <option value="motorcycle">Motorcycle</option>
                  <option value="bicycle">Bicycle</option>
                  <option value="car">Car</option>
                  <option value="scooter">Scooter</option>
                </select>
              </div>
              <div>
                <label className="form-label">Vehicle Plate</label>
                <input value={form.vehiclePlate} onChange={e => setForm(f => ({ ...f, vehiclePlate: e.target.value }))}
                  placeholder="ABC 1234" className="input" />
              </div>
              {formError && (
                <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "10px 14px", color: "#f87171", fontSize: 13 }}>
                  {formError}
                </div>
              )}
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button type="button" className="btn-outline" style={{ padding: "13px" }} onClick={() => { setShowCreate(false); setFormError(""); }}>Cancel</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Creating..." : "Create Rider"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BottomTabs />
    </div>
  );
}

function RiderCard({ rider, expanded, onToggle, onStatusChange, onDelete }: any) {
  const color = STATUS_COLOR[rider.status] ?? "#6B7280";
  return (
    <div className="card press-item" onClick={onToggle} style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 24,
          background: `${color}20`, border: `1.5px solid ${color}40`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, fontWeight: 800, color: "#fff", flexShrink: 0,
        }}>
          {rider.user?.name?.charAt(0) ?? "?"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{rider.user?.name ?? "Unknown"}</span>
            <span className="pill" style={{ background: color + "20", color }}>{STATUS_LABEL[rider.status] ?? rider.status}</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{rider.user?.phone ?? ""}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>🏍️ {rider.vehicleType}{rider.vehiclePlate ? ` · ${rider.vehiclePlate}` : ""}</div>
        </div>
        <span style={{ color: "var(--text-muted)", fontSize: 18, transform: expanded ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}>›</span>
      </div>

      {expanded && (
        <div onClick={e => e.stopPropagation()} style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", width: "100%", marginBottom: 6 }}>Change Status:</div>
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => onStatusChange(s)}
                style={{
                  border: `1px solid ${s === rider.status ? STATUS_COLOR[s] : "rgba(255,255,255,0.15)"}`,
                  background: s === rider.status ? STATUS_COLOR[s] + "20" : "transparent",
                  color: s === rider.status ? STATUS_COLOR[s] : "rgba(255,255,255,0.6)",
                  borderRadius: 20, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer",
                }}
              >{STATUS_LABEL[s]}</button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              ⭐ {rider.rating} · 📦 {rider.totalDeliveries} deliveries
              {rider.isVerified ? " · ✅ Verified" : ""}
            </div>
            <button
              onClick={onDelete}
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", borderRadius: 8, padding: "5px 12px", fontSize: 12, cursor: "pointer" }}
            >Remove</button>
          </div>
        </div>
      )}
    </div>
  );
}
