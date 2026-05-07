import React, { useState, useRef, useEffect } from "react";
import { askGroq } from "../utils/groqApi";

export default function ChatBot({ skinTone, prefilledProduct }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm GlowAI 💄 Your personal makeup expert. Ask me anything — foundation shades, skincare-makeup combos, looks for occasions, or product tips!" }
  ]);
  const [input, setInput] = useState(prefilledProduct ? `Tell me about ${prefilledProduct}` : "");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (prefilledProduct) setInput(`Tell me about ${prefilledProduct}`);
  }, [prefilledProduct]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const newMsgs = [...messages, { role: "user", content: text }];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);
    try {
      const reply = await askGroq(
        newMsgs.filter(m => m.role !== "assistant" || newMsgs.indexOf(m) > 0).map(m => ({ role: m.role, content: m.content })),
        skinTone
      );
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: `⚠️ ${e.message}` }]);
    }
    setLoading(false);
  };

  const suggestions = ["Best foundation for oily skin?", "Evening look for olive skin", "How to apply blush correctly?", "Recommend lipstick for my tone"];

  return (
    <>
      {/* Floating button */}
      <button onClick={() => setOpen(o => !o)} style={{
        position: "fixed", bottom: "2rem", right: "2rem", zIndex: 200,
        width: 56, height: 56, borderRadius: "50%", border: "none",
        background: "linear-gradient(135deg, #C9956C, #C96C8A)",
        boxShadow: "0 4px 20px rgba(201,100,138,0.5)",
        cursor: "pointer", fontSize: 24, display: "flex",
        alignItems: "center", justifyContent: "center",
        transition: "transform 0.2s",
      }}>💬</button>

      {/* Chat window */}
      {open && (
        <div style={{
          position: "fixed", bottom: "5.5rem", right: "2rem", zIndex: 200,
          width: 360, height: 500, borderRadius: 20,
          background: "rgba(18,8,14,0.97)", backdropFilter: "blur(20px)",
          border: "1px solid rgba(200,120,140,0.25)",
          display: "flex", flexDirection: "column",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}>
          {/* Header */}
          <div style={{
            padding: "14px 18px", borderBottom: "1px solid rgba(200,120,140,0.15)",
            display: "flex", alignItems: "center", gap: 10,
            background: "linear-gradient(135deg, rgba(201,149,108,0.15), rgba(201,108,138,0.15))",
          }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#C9956C,#C96C8A)", display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>✨</div>
            <div>
              <div style={{ fontFamily:"'Playfair Display',serif", color:"#F0D5C0", fontWeight:600, fontSize:"0.95rem" }}>GlowAI Assistant</div>
              <div style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.4)" }}>
                {skinTone ? `Skin: Fitzpatrick ${skinTone.type} · ${skinTone.label}` : "Makeup Expert"}
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ marginLeft:"auto", background:"none", border:"none", color:"rgba(255,255,255,0.4)", fontSize:20, cursor:"pointer" }}>×</button>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"14px", display:"flex", flexDirection:"column", gap:10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display:"flex", justifyContent: m.role==="user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth:"82%", padding:"10px 14px", borderRadius: m.role==="user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  background: m.role==="user"
                    ? "linear-gradient(135deg,#C9956C,#C96C8A)"
                    : "rgba(255,255,255,0.07)",
                  color: m.role==="user" ? "#fff" : "rgba(255,255,255,0.88)",
                  fontSize:"0.84rem", lineHeight:1.55, fontFamily:"'DM Sans',sans-serif",
                  border: m.role==="assistant" ? "1px solid rgba(200,120,140,0.15)" : "none",
                }}>{m.content}</div>
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", gap:5, padding:"8px 12px" }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width:7, height:7, borderRadius:"50%", background:"#C96C8A",
                    animation:`bounce 1s ease-in-out ${i*0.2}s infinite` }} />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          {messages.length < 3 && (
            <div style={{ padding:"0 12px 8px", display:"flex", flexWrap:"wrap", gap:6 }}>
              {suggestions.map((s,i) => (
                <button key={i} onClick={() => setInput(s)} style={{
                  fontSize:"0.72rem", padding:"5px 10px", borderRadius:99,
                  border:"1px solid rgba(200,120,140,0.3)", background:"transparent",
                  color:"rgba(255,255,255,0.55)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
                }}>{s}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding:"12px", borderTop:"1px solid rgba(200,120,140,0.15)", display:"flex", gap:8 }}>
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="Ask about makeup..."
              style={{
                flex:1, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(200,120,140,0.2)",
                borderRadius:12, padding:"10px 14px", color:"#fff", fontSize:"0.84rem",
                fontFamily:"'DM Sans',sans-serif", outline:"none",
              }}
            />
            <button onClick={send} disabled={loading} style={{
              width:42, height:42, borderRadius:"50%", border:"none",
              background: loading ? "rgba(201,108,138,0.3)" : "linear-gradient(135deg,#C9956C,#C96C8A)",
              color:"#fff", fontSize:18, cursor: loading ? "not-allowed" : "pointer",
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>→</button>
          </div>
        </div>
      )}

      <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
    </>
  );
}
