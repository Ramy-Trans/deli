import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { ShoppingCart, User, Menu, X, Fish } from "lucide-react";

interface NavbarProps {
  onAuthClick: () => void;
  onCartClick: () => void;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Navbar({ onAuthClick, onCartClick }: NavbarProps) {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [loc] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/orders", label: "My Orders" },
  ];

  const isActive = (href: string) => href === "/" ? loc === "/" : loc.startsWith(href);

  return (
    <>
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(10,22,40,0.95)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "0 24px",
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #1A6FA8, #0FBCD4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Fish size={20} color="#fff" />
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Sea Gull</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, justifyContent: "center" }} className="hidden-mobile">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                padding: "8px 16px",
                borderRadius: 10,
                color: isActive(link.href) ? "#0FBCD4" : "rgba(255,255,255,0.65)",
                fontWeight: isActive(link.href) ? 700 : 500,
                fontSize: 14,
                textDecoration: "none",
                background: isActive(link.href) ? "rgba(15,188,212,0.1)" : "transparent",
                transition: "all 0.2s",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={onCartClick}
            style={{
              position: "relative",
              width: 42, height: 42, borderRadius: 12,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "#fff",
            }}
          >
            <ShoppingCart size={18} />
            {count > 0 && (
              <span style={{
                position: "absolute", top: -6, right: -6,
                background: "#D4AF37", color: "#0A1628",
                borderRadius: "50%", width: 20, height: 20,
                fontSize: 11, fontWeight: 800,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{count > 9 ? "9+" : count}</span>
            )}
          </button>

          {user ? (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setUserMenuOpen((p) => !p)}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 12, padding: "8px 12px",
                  cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 600,
                }}
              >
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: "linear-gradient(135deg,#1A6FA8,#0FBCD4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <span className="hidden-mobile">{user.name?.split(" ")[0]}</span>
              </button>
              {userMenuOpen && (
                <div style={{
                  position: "absolute", top: "calc(100% + 8px)", right: 0,
                  background: "#0F2437", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 14, padding: 8, minWidth: 180, zIndex: 100,
                }}>
                  <div style={{ padding: "8px 12px", color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{user.email || user.phone}</div>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "4px 0" }} />
                  <Link href="/orders" onClick={() => setUserMenuOpen(false)} style={{ display: "block", padding: "8px 12px", color: "#fff", textDecoration: "none", fontSize: 13, borderRadius: 8, transition: "background 0.15s" }}>My Orders</Link>
                  <button onClick={() => { logout(); setUserMenuOpen(false); }} style={{ width: "100%", textAlign: "left", padding: "8px 12px", color: "#EF4444", fontSize: 13, background: "none", border: "none", cursor: "pointer", borderRadius: 8 }}>Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={onAuthClick} className="btn-primary" style={{ padding: "8px 16px", fontSize: 13 }}>
              <User size={15} /> Sign In
            </button>
          )}

          <button
            onClick={() => setMobileOpen((p) => !p)}
            style={{ display: "none", width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff" }}
            className="show-mobile"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div style={{ position: "fixed", inset: "64px 0 0", background: "rgba(10,22,40,0.98)", zIndex: 40, display: "flex", flexDirection: "column", padding: 20, gap: 8 }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                color: isActive(link.href) ? "#0FBCD4" : "#fff",
                fontWeight: isActive(link.href) ? 700 : 500,
                fontSize: 16,
                textDecoration: "none",
                background: isActive(link.href) ? "rgba(15,188,212,0.1)" : "rgba(255,255,255,0.04)",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
        }
      `}</style>
    </>
  );
}
