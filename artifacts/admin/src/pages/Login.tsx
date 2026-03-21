import { useState } from "react";
import { useLocation } from "wouter";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const [, setLocation] = useLocation();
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
      setLocation("/");
    } catch {
      setError("Invalid password. Try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0D1B2A 0%, #1A3A5C 100%)" }}>
      <div className="w-full max-w-sm mx-4">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #D4AF37, #F0D060)" }}>
            <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10" stroke="#0D1B2A" strokeWidth={2}>
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Sea Gull Admin</h1>
          <p className="text-blue-300 mt-1 text-sm">Restaurant Management Portal</p>
        </div>

        <form onSubmit={handleLogin} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
          <div className="mb-4">
            <label className="block text-sm font-medium text-blue-200 mb-2">Admin Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              required
            />
          </div>
          {error && (
            <div className="mb-4 px-4 py-2 bg-red-500/20 border border-red-400/30 rounded-xl text-red-300 text-sm">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-navy text-base transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #D4AF37, #F0D060)", color: "#0D1B2A" }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
