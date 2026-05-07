import React from "react";

const tabs = [
  { id: "tryon",    label: "✨ Try On",   icon: "✨" },
  { id: "scan",     label: "🔍 Skin Scan",icon: "🔍" },
  { id: "products", label: "💄 Products", icon: "💄" },
];

export default function Navbar({ active, setActive }) {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(15,5,10,0.92)", backdropFilter: "blur(16px)",
      borderBottom: "1px solid rgba(200,120,140,0.2)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 2rem", height: "64px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #C9956C, #E8A0B0)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, fontWeight: 700,
        }}>G</div>
        <span style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "1.3rem", fontWeight: 700,
          background: "linear-gradient(90deg, #E8C4A0, #E8A0B0)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          letterSpacing: "0.04em",
        }}>GlowAI</span>
      </div>

      <div style={{ display: "flex", gap: "4px" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActive(t.id)} style={{
            padding: "8px 18px", borderRadius: "99px", border: "none",
            cursor: "pointer", fontSize: "0.82rem", fontWeight: 500,
            fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.02em",
            transition: "all 0.2s",
            background: active === t.id
              ? "linear-gradient(135deg, #C9956C, #C96C8A)"
              : "transparent",
            color: active === t.id ? "#fff" : "rgba(255,255,255,0.55)",
            boxShadow: active === t.id ? "0 2px 12px rgba(201,100,138,0.4)" : "none",
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.3)", fontFamily: "monospace" }}>
        v1.0
      </div>
    </nav>
  );
}
