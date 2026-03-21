import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";
import BottomTabs from "@/components/BottomTabs";

interface Stats {
  totalOrders: number; todayOrders: number; todayRevenue: number;
  availableRiders: number; deliveringRiders: number; totalRiders: number;
}

export default function DashboardPage() {
  const [, setLoc] = useLocation();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/stats").then(setStats).catch(() => {}).finally(() => setLoading(false));
    const interval = setInterval(() => {
      apiFetch("/api/admin/stats").then(setStats).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const logout = () => { localStorage.removeItem("admin_token"); window.location.reload(); };

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div className="header-gradient" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 28 }}>🦅</span>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>Sea Gull Admin</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.55)" }}>Management Dashboard</div>
            </div>
          </div>
        </div>
        <button onClick={logout} style={{
          background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 20,
          padding: "6px 14px", color: "rgba(255,255,255,0.7)", fontSize: 12, cursor: "pointer",
        }}>Logout</button>
      </div>

      <div className="page" style={{ padding: "16px 16px 0" }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
            <div className="spinner" />
          </div>
        ) : (
          <>
            {/* Today highlight */}
            <div style={{
              background: "linear-gradient(135deg, rgba(212,175,55,0.15), rgba(212,175,55,0.05))",
              border: "1px solid rgba(212,175,55,0.25)",
              borderRadius: 20, padding: "20px 20px", marginBottom: 14,
            }}>
              <div className="section-title" style={{ color: "var(--gold)" }}>TODAY</div>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-end" }}>
                <div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: "#fff" }}>
                    EGP {(stats?.todayRevenue ?? 0).toFixed(0)}
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 2 }}>Revenue today</div>
                </div>
                <div style={{ marginLeft: "auto", textAlign: "right" }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "var(--aqua)" }}>{stats?.todayOrders ?? 0}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>orders today</div>
                </div>
              </div>
            </div>

            {/* Stats grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              <StatCard icon="📦" label="Total Orders" value={stats?.totalOrders ?? 0} color="#3B82F6" />
              <StatCard icon="🟢" label="Available Riders" value={stats?.availableRiders ?? 0} color="#22C55E" />
              <StatCard icon="🚴" label="Delivering Now" value={stats?.deliveringRiders ?? 0} color="#F97316" />
              <StatCard icon="👤" label="Total Riders" value={stats?.totalRiders ?? 0} color="var(--aqua)" />
            </div>

            {/* Quick actions */}
            <div className="section-title">QUICK ACTIONS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              <QuickAction
                icon="📋" title="Manage Orders"
                desc="View, update, assign riders"
                color="#3B82F6"
                onClick={() => setLoc("/orders")}
              />
              <QuickAction
                icon="🏍️" title="Manage Riders"
                desc="Create accounts, set status"
                color="var(--aqua)"
                onClick={() => setLoc("/riders")}
              />
            </div>
          </>
        )}
      </div>
      <BottomTabs />
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  return (
    <div className="card">
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: "#fff" }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{label}</div>
      <div style={{ height: 3, borderRadius: 2, background: color, marginTop: 10, opacity: 0.6 }} />
    </div>
  );
}

function QuickAction({ icon, title, desc, color, onClick }: { icon: string; title: string; desc: string; color: string; onClick: () => void }) {
  return (
    <div
      className="card press-item"
      onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 14 }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: color + "20", border: `1px solid ${color}30`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0,
      }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{title}</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{desc}</div>
      </div>
      <span style={{ color: "var(--gold)", fontSize: 18 }}>›</span>
    </div>
  );
}
