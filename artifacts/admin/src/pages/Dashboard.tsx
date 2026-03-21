import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";

interface Stats {
  totalOrders: number;
  todayOrders: number;
  todayRevenue: number;
  availableRiders: number;
  deliveringRiders: number;
  totalRiders: number;
}

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/stats")
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setLocation("/login");
  };

  return (
    <div className="min-h-screen" style={{ background: "#0D1B2A" }}>
      <Navbar onLogout={handleLogout} active="/" />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-blue-300 mb-8">Overview of Sea Gull Restaurant operations</p>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard label="Total Orders" value={stats?.totalOrders ?? 0} icon="📦" color="#3B82F6" />
            <StatCard label="Today's Orders" value={stats?.todayOrders ?? 0} icon="🗓️" color="#8B5CF6" />
            <StatCard label="Today's Revenue" value={`EGP ${(stats?.todayRevenue ?? 0).toFixed(0)}`} icon="💰" color="#D4AF37" />
            <StatCard label="Available Riders" value={stats?.availableRiders ?? 0} icon="🟢" color="#22C55E" />
            <StatCard label="Delivering Now" value={stats?.deliveringRiders ?? 0} icon="🚴" color="#F97316" />
            <StatCard label="Total Riders" value={stats?.totalRiders ?? 0} icon="👤" color="#06B6D4" />
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickAction
            title="Manage Orders"
            description="View all orders, update status, assign riders"
            icon="📋"
            onClick={() => setLocation("/orders")}
          />
          <QuickAction
            title="Manage Riders"
            description="Create rider accounts, view rider status"
            icon="🏍️"
            onClick={() => setLocation("/riders")}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number | string; icon: string; color: string }) {
  return (
    <div className="rounded-2xl p-5 border border-white/10" style={{ background: "rgba(255,255,255,0.05)" }}>
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{icon}</span>
        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-blue-300">{label}</div>
    </div>
  );
}

function QuickAction({ title, description, icon, onClick }: { title: string; description: string; icon: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl p-5 border border-white/10 hover:border-yellow-400/50 transition-colors"
      style={{ background: "rgba(255,255,255,0.05)" }}
    >
      <div className="text-3xl mb-3">{icon}</div>
      <div className="text-white font-bold mb-1">{title}</div>
      <div className="text-blue-300 text-sm">{description}</div>
      <div className="mt-3 text-yellow-400 text-sm font-medium">Open →</div>
    </button>
  );
}

export function Navbar({ onLogout, active }: { onLogout: () => void; active: string }) {
  const [, setLocation] = useLocation();
  const links = [
    { label: "Dashboard", path: "/" },
    { label: "Orders", path: "/orders" },
    { label: "Riders", path: "/riders" },
  ];
  return (
    <nav className="border-b border-white/10" style={{ background: "rgba(0,0,0,0.3)" }}>
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #D4AF37, #F0D060)" }}>
              <span className="text-sm">🦅</span>
            </div>
            <span className="text-white font-bold text-sm hidden sm:block">Sea Gull Admin</span>
          </div>
          <div className="flex gap-1">
            {links.map(link => (
              <button
                key={link.path}
                onClick={() => setLocation(link.path)}
                className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                style={{
                  background: active === link.path ? "rgba(212,175,55,0.2)" : "transparent",
                  color: active === link.path ? "#D4AF37" : "#93c5fd",
                }}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={onLogout}
          className="text-sm text-blue-300 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
