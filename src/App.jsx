import React, { useState } from "react";
import Navbar from "./components/Navbar";
import ARTryOn from "./components/ARTryOn";
import SkinScan from "./components/SkinScan";
import ProductCatalog from "./components/ProductCatalog";
import ChatBot from "./components/ChatBot";

export default function App() {
  const [page, setPage] = useState("tryon");
  const [skinTone, setSkinTone] = useState(null);
  const [tryOnProduct, setTryOnProduct] = useState(null);
  const [tryOnShade, setTryOnShade] = useState(null);
  const [chatPrefill, setChatPrefill] = useState(null);

  const handleTryOn = (product, shade) => {
    setTryOnProduct(product);
    setTryOnShade(shade);
    setPage("tryon");
  };

  const handleAskBot = (msg) => {
    setChatPrefill(msg);
    setTimeout(() => setChatPrefill(null), 500);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0F0509",
      backgroundImage: "radial-gradient(ellipse at 20% 20%, rgba(201,149,108,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(201,108,138,0.06) 0%, transparent 50%)",
    }}>
      {/* Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />

      <Navbar active={page} setActive={setPage} />

      {/* Page content */}
      <div style={{ paddingTop: 64 }}>
        {page === "tryon" && (
          <ARTryOn presetProduct={tryOnProduct} presetShade={tryOnShade} />
        )}
        {page === "scan" && (
          <SkinScan onScanComplete={(result) => { setSkinTone(result); }} />
        )}
        {page === "products" && (
          <ProductCatalog skinTone={skinTone} onTryOn={handleTryOn} onAskBot={handleAskBot} />
        )}
      </div>

      {/* Floating chatbot — always visible */}
      <ChatBot skinTone={skinTone} prefilledProduct={chatPrefill} />

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0F0509; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(200,120,140,0.3); border-radius: 4px; }
        input[type="range"] { height: 4px; cursor: pointer; }
      `}</style>
    </div>
  );
}
