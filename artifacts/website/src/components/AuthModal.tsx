import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Phone, Lock, User as UserIcon, Eye, EyeOff } from "lucide-react";

interface AuthModalProps {
  onClose: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const { login } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    setError("");
    if (!phone || !password) { setError("Phone and password are required"); return; }
    if (mode === "register" && !name) { setError("Full name is required"); return; }
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body: any = { phone, password };
      if (mode === "register") body.name = name;
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? data.message ?? "Failed");
      login(data.token, {
        id: data.user?.id ?? data.id,
        name: data.user?.name ?? data.name ?? name,
        phone: data.user?.phone ?? phone,
        email: data.user?.email,
        loyaltyPoints: data.user?.loyaltyPoints ?? 0,
      });
      onClose();
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        style={{ background: "#fff", borderRadius: 20, padding: 32, width: "100%", maxWidth: 420, boxShadow: "var(--shadow-lg)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: "var(--primary)", marginBottom: 14,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 900, color: "#fff", fontSize: 16,
            }}>SG</div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--dark)", marginBottom: 4 }}>
              {mode === "login" ? "Welcome back" : "Create account"}
            </h2>
            <p style={{ color: "var(--gray-500)", fontSize: 13 }}>
              {mode === "login" ? "Sign in to your Sea Gull account" : "Join Sea Gull restaurant"}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ width: 36, height: 36, borderRadius: 9, background: "var(--gray-100)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gray-500)", flexShrink: 0, marginLeft: 12 }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "#FEF2F2", border: "1px solid rgba(11,126,164,0.2)",
            borderRadius: 10, padding: "10px 14px",
            color: "var(--primary)", fontSize: 13, marginBottom: 20,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {mode === "register" && (
            <div>
              <label style={{ display: "block", color: "var(--gray-700)", fontSize: 12.5, fontWeight: 600, marginBottom: 7 }}>Full Name</label>
              <div className="sg-input-wrap">
                <UserIcon size={15} className="icon" />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="sg-input" />
              </div>
            </div>
          )}
          <div>
            <label style={{ display: "block", color: "var(--gray-700)", fontSize: 12.5, fontWeight: 600, marginBottom: 7 }}>Phone Number</label>
            <div className="sg-input-wrap">
              <Phone size={15} className="icon" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+20 100 000 0000" type="tel" className="sg-input" />
            </div>
          </div>
          <div>
            <label style={{ display: "block", color: "var(--gray-700)", fontSize: 12.5, fontWeight: 600, marginBottom: 7 }}>Password</label>
            <div className="sg-input-wrap" style={{ position: "relative" }}>
              <Lock size={15} className="icon" />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                type={showPw ? "text" : "password"}
                className="sg-input"
                style={{ paddingRight: 42 }}
                onKeyDown={(e) => e.key === "Enter" && handle()}
              />
              <button
                onClick={() => setShowPw((p) => !p)}
                style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--gray-400)", display: "flex" }}
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={handle}
          disabled={loading}
          className="sg-btn sg-btn-primary"
          style={{ width: "100%", marginTop: 24, justifyContent: "center", fontSize: 15, padding: "13px", borderRadius: 10, opacity: loading ? 0.8 : 1 }}
        >
          {loading ? <span className="sg-spinner sg-spinner-white" style={{ width: 18, height: 18, borderWidth: 2.5 }} /> : null}
          {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
        </button>

        <p style={{ textAlign: "center", marginTop: 18, color: "var(--gray-500)", fontSize: 13 }}>
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            style={{ color: "var(--primary)", background: "none", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13 }}
          >
            {mode === "login" ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}
