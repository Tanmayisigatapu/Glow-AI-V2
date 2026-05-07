import React, { useRef, useState, useEffect } from "react";
import { classifyFitzpatrick, getSuggestions, rgbToHex, samplePixels } from "../utils/skinTone";

export default function SkinScan({ onScanComplete }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 } });
      videoRef.current.srcObject = s;
      setStream(s);
      setCameraOn(true);
      setError(null);
    } catch (e) {
      setError("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(t => t.stop());
    setStream(null);
    setCameraOn(false);
  };

  useEffect(() => () => stream?.getTracks().forEach(t => t.stop()), [stream]);

  const scanSkin = () => {
    if (!videoRef.current || !canvasRef.current) return;
    setScanning(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Sample cheek regions (approx 30% from sides, 50% down)
    const w = canvas.width, h = canvas.height;
    const leftCheek  = samplePixels(ctx, Math.round(w * 0.28), Math.round(h * 0.52));
    const rightCheek = samplePixels(ctx, Math.round(w * 0.72), Math.round(h * 0.52));
    const r = Math.round((leftCheek.r + rightCheek.r) / 2);
    const g = Math.round((leftCheek.g + rightCheek.g) / 2);
    const b = Math.round((leftCheek.b + rightCheek.b) / 2);
    const fitz = classifyFitzpatrick(r, g, b);
    const hex = rgbToHex(r, g, b);
    const suggestions = getSuggestions(fitz.type);
    const scanResult = { ...fitz, hex, r, g, b, suggestions };
    setResult(scanResult);
    onScanComplete(scanResult);
    setScanning(false);
  };

  const fitzColors = { I:"#FAE8D8", II:"#EDD5B8", III:"#D4A97A", IV:"#B07D4E", V:"#7A4A2E", VI:"#3D1F12" };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 1rem" }}>
      <h2 style={{ fontFamily:"'Playfair Display',serif", color:"#E8C4A0", fontSize:"1.8rem", marginBottom:"0.4rem" }}>
        Skin Tone Scanner
      </h2>
      <p style={{ color:"rgba(255,255,255,0.45)", fontFamily:"'DM Sans',sans-serif", marginBottom:"2rem", fontSize:"0.9rem" }}>
        Point your camera at your face and let GlowAI detect your Fitzpatrick skin tone for personalized shade recommendations.
      </p>

      {error && (
        <div style={{ background:"rgba(200,60,60,0.15)", border:"1px solid rgba(200,60,60,0.3)", borderRadius:12, padding:"12px 16px", marginBottom:16, color:"#FF9090", fontSize:"0.85rem" }}>
          ⚠️ {error}
        </div>
      )}

      <div style={{ display:"flex", gap:"2rem", flexWrap:"wrap" }}>
        {/* Camera feed */}
        <div style={{ flex:"1 1 300px" }}>
          <div style={{
            position:"relative", borderRadius:20, overflow:"hidden",
            background:"rgba(255,255,255,0.04)", border:"1px solid rgba(200,120,140,0.2)",
            aspectRatio:"4/3", display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width:"100%", height:"100%", objectFit:"cover", display: cameraOn ? "block":"none", transform:"scaleX(-1)" }} />
            <canvas ref={canvasRef} style={{ display:"none" }} />
            {!cameraOn && (
              <div style={{ textAlign:"center", color:"rgba(255,255,255,0.3)" }}>
                <div style={{ fontSize:48, marginBottom:12 }}>📷</div>
                <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem" }}>Camera inactive</div>
              </div>
            )}
            {/* Cheek markers */}
            {cameraOn && (
              <>
                <div style={{ position:"absolute", left:"24%", top:"48%", width:18, height:18, border:"2px solid rgba(201,108,138,0.8)", borderRadius:"50%", pointerEvents:"none" }} />
                <div style={{ position:"absolute", right:"24%", top:"48%", width:18, height:18, border:"2px solid rgba(201,108,138,0.8)", borderRadius:"50%", pointerEvents:"none" }} />
                <div style={{ position:"absolute", bottom:10, left:"50%", transform:"translateX(-50%)", fontSize:"0.7rem", color:"rgba(201,108,138,0.7)", fontFamily:"'DM Sans',sans-serif" }}>
                  Align cheeks with markers
                </div>
              </>
            )}
          </div>

          <div style={{ display:"flex", gap:8, marginTop:12 }}>
            {!cameraOn ? (
              <button onClick={startCamera} style={{ flex:1, padding:"12px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#C9956C,#C96C8A)", color:"#fff", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600, fontSize:"0.9rem" }}>
                Start Camera
              </button>
            ) : (
              <>
                <button onClick={scanSkin} disabled={scanning} style={{ flex:2, padding:"12px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#C9956C,#C96C8A)", color:"#fff", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600, fontSize:"0.9rem", opacity: scanning?0.7:1 }}>
                  {scanning ? "Scanning..." : "🔍 Scan My Skin"}
                </button>
                <button onClick={stopCamera} style={{ flex:1, padding:"12px", borderRadius:12, border:"1px solid rgba(200,120,140,0.3)", background:"transparent", color:"rgba(255,255,255,0.5)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem" }}>
                  Stop
                </button>
              </>
            )}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div style={{ flex:"1 1 260px", display:"flex", flexDirection:"column", gap:14 }}>
            {/* Skin tone card */}
            <div style={{ borderRadius:16, border:"1px solid rgba(200,120,140,0.2)", background:"rgba(255,255,255,0.04)", padding:"1.2rem", display:"flex", gap:14, alignItems:"center" }}>
              <div style={{ width:60, height:60, borderRadius:12, background:result.hex, border:"2px solid rgba(255,255,255,0.15)", flexShrink:0 }} />
              <div>
                <div style={{ fontFamily:"'Playfair Display',serif", color:"#E8C4A0", fontSize:"1.1rem", fontWeight:700 }}>
                  Fitzpatrick Type {result.type}
                </div>
                <div style={{ color:"rgba(255,255,255,0.7)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem" }}>{result.label}</div>
                <div style={{ color:"rgba(255,255,255,0.35)", fontFamily:"monospace", fontSize:"0.75rem", marginTop:4 }}>{result.hex} · rgb({result.r},{result.g},{result.b})</div>
              </div>
            </div>

            {/* Tone scale */}
            <div>
              <div style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.08em" }}>Fitzpatrick Scale</div>
              <div style={{ display:"flex", gap:4 }}>
                {["I","II","III","IV","V","VI"].map(t => (
                  <div key={t} style={{ flex:1, height:28, borderRadius:6, background:fitzColors[t], border: t===result.type ? "2px solid #E8C4A0" : "2px solid transparent", position:"relative", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {t===result.type && <div style={{ fontSize:"0.6rem", color:"#3D1F12", fontWeight:700 }}>{t}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Suggestions */}
            {["foundation","blush","lip"].map(cat => (
              <div key={cat}>
                <div style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.08em" }}>{cat} shades</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {result.suggestions[cat].map((s,i) => (
                    <span key={i} style={{ padding:"4px 10px", borderRadius:99, fontSize:"0.75rem", fontFamily:"'DM Sans',sans-serif", background:"rgba(201,149,108,0.12)", border:"1px solid rgba(201,149,108,0.3)", color:"#E8C4A0" }}>{s}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
