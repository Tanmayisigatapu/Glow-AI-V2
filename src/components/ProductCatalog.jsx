import React, { useState } from "react";
import products from "../data/products.json";

const categories = ["All", "Foundation", "Concealer", "Blush", "Eyeshadow", "Lipstick", "Compact", "Eyeliner"];
const tones = ["All", "I", "II", "III", "IV", "V", "VI"];

export default function ProductCatalog({ skinTone, onTryOn, onAskBot }) {
  const [catFilter, setCatFilter] = useState("All");
  const [toneFilter, setToneFilter] = useState(skinTone?.type || "All");
  const [priceMax, setPriceMax] = useState(1500);
  const [selectedShade, setSelectedShade] = useState({});

  const filtered = products.filter(p =>
    (catFilter === "All" || p.category === catFilter) &&
    (toneFilter === "All" || p.skin_tone_match.includes(toneFilter)) &&
    p.price <= priceMax
  );

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ fontFamily:"'Playfair Display',serif", color:"#E8C4A0", fontSize:"1.8rem", marginBottom:"0.4rem" }}>
        Product Catalog
      </h2>
      <p style={{ color:"rgba(255,255,255,0.45)", fontFamily:"'DM Sans',sans-serif", marginBottom:"1.5rem", fontSize:"0.9rem" }}>
        {skinTone ? `Showing recommendations for Fitzpatrick Type ${skinTone.type} · ${skinTone.label}` : "Browse all products or scan your skin for personalised results"}
      </p>

      {/* Filters */}
      <div style={{ display:"flex", flexWrap:"wrap", gap:"1rem", marginBottom:"1.5rem", padding:"1rem 1.2rem", background:"rgba(255,255,255,0.03)", borderRadius:16, border:"1px solid rgba(200,120,140,0.15)" }}>
        <div>
          <div style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.08em" }}>Category</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
            {categories.map(c => (
              <button key={c} onClick={() => setCatFilter(c)} style={{
                padding:"4px 12px", borderRadius:99, fontSize:"0.78rem", border:"none",
                cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.15s",
                background: catFilter===c ? "linear-gradient(135deg,#C9956C,#C96C8A)" : "rgba(255,255,255,0.06)",
                color: catFilter===c ? "#fff" : "rgba(255,255,255,0.5)",
              }}>{c}</button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.08em" }}>Skin Tone Match</div>
          <div style={{ display:"flex", gap:5 }}>
            {tones.map(t => (
              <button key={t} onClick={() => setToneFilter(t)} style={{
                padding:"4px 12px", borderRadius:99, fontSize:"0.78rem", border:"none",
                cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.15s",
                background: toneFilter===t ? "linear-gradient(135deg,#C9956C,#C96C8A)" : "rgba(255,255,255,0.06)",
                color: toneFilter===t ? "#fff" : "rgba(255,255,255,0.5)",
              }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={{ minWidth:180 }}>
          <div style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.08em" }}>
            Max Price: ₹{priceMax}
          </div>
          <input type="range" min={299} max={1499} step={50} value={priceMax}
            onChange={e => setPriceMax(+e.target.value)}
            style={{ width:"100%", accentColor:"#C96C8A" }}
          />
        </div>
      </div>

      <div style={{ fontSize:"0.78rem", color:"rgba(255,255,255,0.3)", fontFamily:"'DM Sans',sans-serif", marginBottom:"1rem" }}>
        {filtered.length} products found
      </div>

      {/* Grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(220px, 1fr))", gap:"1rem" }}>
        {filtered.map(p => {
          const shade = selectedShade[p.id] || p.shades[0];
          return (
            <div key={p.id} style={{
              background:"rgba(255,255,255,0.04)", borderRadius:16,
              border:"1px solid rgba(200,120,140,0.15)",
              overflow:"hidden", transition:"transform 0.2s, border-color 0.2s",
              cursor:"default",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.borderColor="rgba(200,120,140,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.borderColor="rgba(200,120,140,0.15)"; }}
            >
              {/* Color preview */}
              <div style={{ height:80, background:shade.hex, position:"relative" }}>
                <div style={{ position:"absolute", top:8, left:8, padding:"3px 8px", borderRadius:99, background:"rgba(0,0,0,0.4)", fontSize:"0.68rem", color:"rgba(255,255,255,0.8)", fontFamily:"'DM Sans',sans-serif" }}>
                  {p.category}
                </div>
                <div style={{ position:"absolute", top:8, right:8, fontWeight:700, color:"rgba(255,255,255,0.9)", fontFamily:"monospace", fontSize:"0.75rem" }}>
                  ₹{p.price}
                </div>
              </div>

              <div style={{ padding:"0.9rem" }}>
                <div style={{ fontFamily:"'Playfair Display',serif", color:"#E8C4A0", fontSize:"0.95rem", fontWeight:700, marginBottom:2 }}>{p.name}</div>
                <div style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", marginBottom:8 }}>{p.brand}</div>
                <div style={{ fontSize:"0.78rem", color:"rgba(255,255,255,0.5)", fontFamily:"'DM Sans',sans-serif", lineHeight:1.5, marginBottom:10 }}>
                  {p.description.slice(0,65)}...
                </div>

                {/* Shade picker */}
                <div style={{ display:"flex", gap:5, marginBottom:10 }}>
                  {p.shades.map(s => (
                    <button key={s.name} onClick={() => setSelectedShade(prev => ({...prev, [p.id]:s}))} title={s.name} style={{
                      width:20, height:20, borderRadius:"50%", border: shade.name===s.name ? "2px solid #E8C4A0" : "2px solid transparent",
                      background:s.hex, cursor:"pointer", padding:0, outline:"none", transition:"transform 0.15s",
                    }} />
                  ))}
                </div>
                <div style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.3)", fontFamily:"'DM Sans',sans-serif", marginBottom:10 }}>
                  {shade.name}
                </div>

                <div style={{ display:"flex", gap:6 }}>
                  <button onClick={() => onTryOn(p, shade)} style={{
                    flex:1, padding:"7px 0", borderRadius:8, border:"none",
                    background:"linear-gradient(135deg,#C9956C,#C96C8A)", color:"#fff",
                    fontSize:"0.75rem", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600,
                  }}>Try On ✨</button>
                  <button onClick={() => onAskBot(`Tell me about ${p.name} by ${p.brand} in ${shade.name} shade`)} style={{
                    flex:1, padding:"7px 0", borderRadius:8,
                    border:"1px solid rgba(200,120,140,0.3)", background:"transparent",
                    color:"rgba(255,255,255,0.6)", fontSize:"0.75rem", cursor:"pointer",
                    fontFamily:"'DM Sans',sans-serif",
                  }}>Ask AI 💬</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
