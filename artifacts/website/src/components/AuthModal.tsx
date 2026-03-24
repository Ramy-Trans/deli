import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Phone, Lock, User as UserIcon, Eye, EyeOff, Loader } from "lucide-react";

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
    if (!phone || !password) { setError("Phone and password required"); return; }
    if (mode === "register" && !name) { setError("Name required"); return; }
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
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div style={{ background: "#0F2437", borderRadius: 20, padding: 28, width: "100%", maxWidth: 400, border: "1px solid rgba(255,255,255,0.1)" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>{mode === "login" ? "Welcome Back" : "Create Account"}</h2>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, marginTop: 2 }}>{mode === "login" ? "Sign in to your account" : "Join Sea Gull restaurant"}</p>
          </div>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.07)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)" }}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>{error}</div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {mode === "register" && (
            <div>
              <label style={{ display: "block", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Full Name</label>
              <div style={{ position: "relative" }}>
                <UserIcon size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" style={{ paddingLeft: 36 }} />
              </div>
            </div>
          )}
          <div>
            <label style={{ display: "block", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Phone Number</label>
            <div style={{ position: "relative" }}>
              <Phone size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+20 100 000 0000" type="tel" style={{ paddingLeft: 36 }} />
            </div>
          </div>
          <div>
            <label style={{ display: "block", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Password</label>
            <div style={{ position: "relative" }}>
              <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} />
              <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" type={showPw ? "text" : "password"} style={{ paddingLeft: 36, paddingRight: 40 }} onKeyDown={(e) => e.key === "Enter" && handle()} />
              <button onClick={() => setShowPw((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.3)" }}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        </div>

        <button onClick={handle} disabled={loading} className="btn-primary" style={{ width: "100%", marginTop: 24, justifyContent: "center", opacity: loading ? 0.7 : 1 }}>
          {loading ? <Loader size={16} style={{ animation: "spin 0.7s linear infinite" }} /> : null}
          {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
        </button>

        <p style={{ textAlign: "center", marginTop: 16, color: "rgba(255,255,255,0.45)", fontSize: 13 }}>
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} style={{ color: "#0FBCD4", background: "none", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
            {mode === "login" ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}
