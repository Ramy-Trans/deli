import { useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const [, setLoc] = useLocation();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
        headers: { Authorization: "" },
      });
      localStorage.setItem("admin_token", data.token);
      setLoc("/");
    } catch {
      setError("Wrong password. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy-deep)", display: "flex", flexDirection: "column" }}>
      {/* Header gradient */}
      <div style={{
        background: "linear-gradient(160deg, #0A1628 0%, #1A6FA8 60%, #0FBCD4 100%)",
        padding: "64px 24px 48px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
      }}>
        <div style={{
          width: 88, height: 88,
          borderRadius: 28,
          background: "linear-gradient(135deg, rgba(212,175,55,0.3), rgba(212,175,55,0.1))",
          border: "2px solid rgba(212,175,55,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 40,
        }}>🦅</div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>Sea Gull Admin</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 4 }}>Restaurant Management</div>
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, padding: "32px 20px 40px" }}>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label className="form-label">Admin Password</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 18 }}>🔐</span>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="input"
                style={{ paddingLeft: 44 }}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {error && (
            <div style={{
              background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: 12, padding: "10px 14px", color: "#f87171", fontSize: 13,
            }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn-gold" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                Signing in...
              </span>
            ) : "Sign In →"}
          </button>
        </form>

        <div style={{ marginTop: 32, padding: "14px 16px", background: "rgba(15,188,212,0.08)", borderRadius: 12, border: "1px solid rgba(15,188,212,0.2)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--aqua)", letterSpacing: 0.5, marginBottom: 4 }}>DEFAULT PASSWORD</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: "monospace" }}>seagull-admin-2024</div>
        </div>
      </div>
    </div>
  );
}
