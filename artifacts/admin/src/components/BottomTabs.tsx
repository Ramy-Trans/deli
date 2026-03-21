import { useLocation } from "wouter";

const TABS = [
  { path: "/", icon: "⊞", label: "Dashboard" },
  { path: "/orders", icon: "📋", label: "Orders" },
  { path: "/riders", icon: "🏍️", label: "Riders" },
];

export default function BottomTabs() {
  const [loc, setLoc] = useLocation();
  const active = loc === "/" ? "/" : TABS.find(t => t.path !== "/" && loc.startsWith(t.path))?.path ?? "/";

  return (
    <div className="tab-bar">
      {TABS.map(tab => (
        <button
          key={tab.path}
          className={`tab-item ${active === tab.path ? "active" : ""}`}
          onClick={() => setLoc(tab.path)}
          style={{ color: active === tab.path ? "var(--gold)" : "var(--text-muted)" }}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
