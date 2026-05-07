import React, { useRef, useState, useEffect } from "react";

const MAKEUP_TYPES = [
  { id: "lipstick",  label: "Lipstick",  icon: "💋", defaultColor: "#CC3355", defaultOpacity: 0.70 },
  { id: "blush",     label: "Blush",     icon: "🌸", defaultColor: "#FF9EAD", defaultOpacity: 0.45 },
  { id: "eyeshadow", label: "Eyeshadow", icon: "👁",  defaultColor: "#A07CB0", defaultOpacity: 0.55 },
  { id: "eyeliner",  label: "Eyeliner",  icon: "✏️", defaultColor: "#1A0A0A", defaultOpacity: 0.90 },
  { id: "foundation",label: "Foundation",icon: "🫧", defaultColor: "#D4A97A", defaultOpacity: 0.30 },
];

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function ARTryOn({ presetProduct, presetShade }) {
  const videoRef      = useRef(null);
  const snapCanvas    = useRef(null);
  const displayCanvas = useRef(null);
  const [stream,  setStream]  = useState(null);
  const [photo,   setPhoto]   = useState(null);
  const [error,   setError]   = useState(null);
  const [mode,    setMode]    = useState("camera");

  const initMakeup = () => MAKEUP_TYPES.reduce((acc, m) => {
    acc[m.id] = { on: m.id==="lipstick" || m.id==="blush", color: m.defaultColor, opacity: m.defaultOpacity };
    return acc;
  }, {});
  const [makeup, setMakeup] = useState(initMakeup);

  useEffect(() => {
    if (presetProduct && presetShade) {
      const cat = presetProduct.category.toLowerCase();
      const key = ["concealer","compact"].includes(cat) ? "foundation" : cat;
      if (makeup[key] !== undefined)
        setMakeup(prev => ({ ...prev, [key]: { ...prev[key], on: true, color: presetShade.hex } }));
    }
  }, [presetProduct, presetShade]);

  useEffect(() => { if (photo) drawMakeupOnPhoto(photo); }, [makeup, photo]);

  const startCamera = async () => {
    try {
      setError(null);
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode:"user", width:{ ideal:640 }, height:{ ideal:480 } }
      });
      videoRef.current.srcObject = s;
      setStream(s);
      setMode("camera");
      setPhoto(null);
    } catch {
      setError("Camera access denied. Click the camera icon in your browser address bar → Allow → then refresh the page.");
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(t => t.stop());
    setStream(null);
  };

  const capturePhoto = () => {
    const video  = videoRef.current;
    const canvas = snapCanvas.current;
    if (!video || video.readyState < 2) return;
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(-1, 1);
    ctx.translate(-canvas.width, 0);
    ctx.drawImage(video, 0, 0);
    ctx.restore();
    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    setPhoto(dataUrl);
    setMode("photo");
    stopCamera();
  };

  const drawMakeupOnPhoto = (dataUrl) => {
    const canvas = displayCanvas.current;
    if (!canvas) return;
    const img = new Image();
    img.onload = () => {
      canvas.width  = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const w = canvas.width, h = canvas.height;

      // Foundation — face oval
      if (makeup.foundation.on) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(w*0.50, h*0.47, w*0.27, h*0.37, 0, 0, Math.PI*2);
        ctx.fillStyle = hexToRgba(makeup.foundation.color, makeup.foundation.opacity);
        ctx.fill();
        ctx.restore();
      }

      // Blush — both cheeks
      if (makeup.blush.on) {
        [0.29, 0.71].forEach(cx => {
          const grd = ctx.createRadialGradient(w*cx, h*0.52, 0, w*cx, h*0.52, w*0.11);
          grd.addColorStop(0, hexToRgba(makeup.blush.color, makeup.blush.opacity));
          grd.addColorStop(1, hexToRgba(makeup.blush.color, 0));
          ctx.beginPath();
          ctx.ellipse(w*cx, h*0.52, w*0.11, h*0.07, cx<0.5 ? -0.3 : 0.3, 0, Math.PI*2);
          ctx.fillStyle = grd;
          ctx.fill();
        });
      }

      // Eyeshadow — both eyes
      if (makeup.eyeshadow.on) {
        [0.355, 0.645].forEach(cx => {
          const grd = ctx.createRadialGradient(w*cx, h*0.355, 0, w*cx, h*0.355, w*0.085);
          grd.addColorStop(0, hexToRgba(makeup.eyeshadow.color, makeup.eyeshadow.opacity));
          grd.addColorStop(1, hexToRgba(makeup.eyeshadow.color, 0));
          ctx.beginPath();
          ctx.ellipse(w*cx, h*0.350, w*0.078, h*0.038, 0, 0, Math.PI*2);
          ctx.fillStyle = grd;
          ctx.fill();
        });
      }

      // Eyeliner — above each eye
      if (makeup.eyeliner.on) {
        [0.355, 0.645].forEach(cx => {
          ctx.beginPath();
          ctx.moveTo(w*(cx-0.068), h*0.368);
          ctx.quadraticCurveTo(w*cx, h*0.355, w*(cx+0.068), h*0.368);
          ctx.strokeStyle = hexToRgba(makeup.eyeliner.color, makeup.eyeliner.opacity);
          ctx.lineWidth   = Math.max(2, h*0.007);
          ctx.lineCap     = "round";
          ctx.stroke();
        });
      }

      // Lipstick — upper + lower lip
      if (makeup.lipstick.on) {
        ctx.beginPath();
        ctx.ellipse(w*0.50, h*0.635, w*0.088, h*0.022, 0, 0, Math.PI*2);
        ctx.fillStyle = hexToRgba(makeup.lipstick.color, makeup.lipstick.opacity);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w*0.50, h*0.660, w*0.082, h*0.026, 0, 0, Math.PI*2);
        ctx.fillStyle = hexToRgba(makeup.lipstick.color, makeup.lipstick.opacity);
        ctx.fill();
      }
    };
    img.src = dataUrl;
  };

  const retake = () => { setPhoto(null); setMode("camera"); startCamera(); };
  const toggleMakeup  = id          => setMakeup(p => ({ ...p, [id]: { ...p[id], on: !p[id].on } }));
  const setColor      = (id, color) => setMakeup(p => ({ ...p, [id]: { ...p[id], color } }));
  const setOpacity    = (id, v)     => setMakeup(p => ({ ...p, [id]: { ...p[id], opacity: v } }));

  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"2rem 1rem" }}>
      <h2 style={{ fontFamily:"'Playfair Display',Georgia,serif", color:"#E8C4A0", fontSize:"1.8rem", marginBottom:"0.4rem" }}>
        AR Makeup Try-On
      </h2>
      <p style={{ color:"rgba(255,255,255,0.45)", fontFamily:"'DM Sans',sans-serif", marginBottom:"1.5rem", fontSize:"0.9rem" }}>
        📸 Take a selfie → makeup is applied instantly. Adjust colors and intensity on the right.
      </p>

      {error && (
        <div style={{ background:"rgba(200,60,60,0.15)", border:"1px solid rgba(200,60,60,0.3)", borderRadius:12, padding:"14px 18px", marginBottom:16, color:"#FF9090", fontSize:"0.87rem", fontFamily:"'DM Sans',sans-serif", lineHeight:1.6 }}>
          ⚠️ {error}
        </div>
      )}

      {presetProduct && (
        <div style={{ background:"rgba(201,149,108,0.1)", border:"1px solid rgba(201,149,108,0.3)", borderRadius:12, padding:"10px 16px", marginBottom:16, color:"#E8C4A0", fontSize:"0.85rem", fontFamily:"'DM Sans',sans-serif" }}>
          ✨ Trying on: <strong>{presetProduct.name}</strong> — {presetShade?.name}
        </div>
      )}

      <div style={{ display:"flex", gap:"1.5rem", flexWrap:"wrap" }}>

        {/* Camera / Photo */}
        <div style={{ flex:"1 1 340px" }}>
          <div style={{
            position:"relative", borderRadius:20, overflow:"hidden",
            background:"rgba(255,255,255,0.04)", border:"1px solid rgba(200,120,140,0.2)",
            aspectRatio:"4/3", display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <video ref={videoRef} autoPlay playsInline muted style={{
              width:"100%", height:"100%", objectFit:"cover",
              display: stream && mode==="camera" ? "block" : "none",
              transform:"scaleX(-1)",
            }}/>

            <canvas ref={displayCanvas} style={{
              width:"100%", height:"100%", objectFit:"cover",
              display: mode==="photo" && photo ? "block" : "none",
            }}/>

            <canvas ref={snapCanvas} style={{ display:"none" }}/>

            {!stream && !photo && (
              <div style={{ textAlign:"center", color:"rgba(255,255,255,0.3)" }}>
                <div style={{ fontSize:56, marginBottom:12 }}>📷</div>
                <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem" }}>Start camera to take a selfie</div>
                <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem", marginTop:6, color:"rgba(255,255,255,0.2)" }}>Then click "Capture & Try On"</div>
              </div>
            )}

            {/* Guide oval on live feed */}
            {stream && mode==="camera" && (
              <div style={{ position:"absolute", inset:0, pointerEvents:"none" }}>
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position:"absolute", inset:0 }}>
                  <ellipse cx="50" cy="47" rx="26" ry="37" fill="none" stroke="rgba(201,149,108,0.7)" strokeWidth="0.6" strokeDasharray="2,2"/>
                </svg>
                <div style={{ position:"absolute", bottom:12, left:"50%", transform:"translateX(-50%)", fontSize:"0.72rem", color:"rgba(201,149,108,0.9)", fontFamily:"'DM Sans',sans-serif", whiteSpace:"nowrap", background:"rgba(0,0,0,0.5)", padding:"5px 12px", borderRadius:99 }}>
                  Align your face inside the oval
                </div>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div style={{ display:"flex", gap:8, marginTop:12 }}>
            {!stream && !photo && (
              <button onClick={startCamera} style={{ flex:1, padding:"13px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#C9956C,#C96C8A)", color:"#fff", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"0.95rem" }}>
                📷 Start Camera
              </button>
            )}
            {stream && mode==="camera" && (
              <>
                <button onClick={capturePhoto} style={{ flex:2, padding:"13px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#C9956C,#C96C8A)", color:"#fff", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:"0.95rem" }}>
                  📸 Capture & Try On
                </button>
                <button onClick={stopCamera} style={{ flex:1, padding:"13px", borderRadius:12, border:"1px solid rgba(200,120,140,0.3)", background:"transparent", color:"rgba(255,255,255,0.5)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif" }}>
                  Cancel
                </button>
              </>
            )}
            {mode==="photo" && photo && (
              <button onClick={retake} style={{ flex:1, padding:"13px", borderRadius:12, border:"1px solid rgba(200,120,140,0.4)", background:"transparent", color:"#E8C4A0", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>
                🔄 Retake Photo
              </button>
            )}
          </div>

          {mode==="photo" && photo && (
            <div style={{ marginTop:10, padding:"10px 14px", borderRadius:10, background:"rgba(201,149,108,0.08)", border:"1px solid rgba(201,149,108,0.2)", fontSize:"0.82rem", color:"rgba(255,255,255,0.5)", fontFamily:"'DM Sans',sans-serif" }}>
              ✅ Selfie captured! Toggle makeup products and change colors on the right — updates apply instantly.
            </div>
          )}
        </div>

        {/* Makeup Controls */}
        <div style={{ flex:"1 1 280px", display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.35)", fontFamily:"'DM Sans',sans-serif", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:4 }}>
            Makeup Controls
          </div>

          {MAKEUP_TYPES.map(m => (
            <div key={m.id} style={{
              borderRadius:14, border:"1px solid rgba(200,120,140,0.2)",
              background: makeup[m.id].on ? "rgba(201,149,108,0.08)" : "rgba(255,255,255,0.03)",
              padding:"12px 14px", transition:"all 0.2s",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom: makeup[m.id].on ? 10 : 0 }}>
                <span style={{ fontSize:18 }}>{m.icon}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", color:"rgba(255,255,255,0.85)", fontSize:"0.88rem", flex:1 }}>{m.label}</span>
                <div onClick={() => toggleMakeup(m.id)} style={{
                  width:42, height:23, borderRadius:12, cursor:"pointer", flexShrink:0,
                  background: makeup[m.id].on ? "linear-gradient(135deg,#C9956C,#C96C8A)" : "rgba(255,255,255,0.1)",
                  position:"relative", transition:"background 0.2s",
                }}>
                  <div style={{ position:"absolute", top:3, left: makeup[m.id].on ? 22 : 3, width:17, height:17, borderRadius:"50%", background:"#fff", transition:"left 0.2s" }}/>
                </div>
              </div>

              {makeup[m.id].on && (
                <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                  <div>
                    <div style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", fontFamily:"'DM Sans',sans-serif", marginBottom:4 }}>Color</div>
                    <div style={{ position:"relative", width:34, height:34, borderRadius:8, background:makeup[m.id].color, border:"2px solid rgba(255,255,255,0.2)", overflow:"hidden", cursor:"pointer" }}>
                      <input type="color" value={makeup[m.id].color} onChange={e => setColor(m.id, e.target.value)}
                        style={{ position:"absolute", inset:"-4px", width:"140%", height:"140%", opacity:0, cursor:"pointer" }}/>
                    </div>
                  </div>
                  <div style={{ flex:1, minWidth:110 }}>
                    <div style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", fontFamily:"'DM Sans',sans-serif", marginBottom:4 }}>
                      Intensity {Math.round(makeup[m.id].opacity*100)}%
                    </div>
                    <input type="range" min={0.05} max={1} step={0.05} value={makeup[m.id].opacity}
                      onChange={e => setOpacity(m.id, parseFloat(e.target.value))}
                      style={{ width:"100%", accentColor:"#C96C8A" }}/>
                  </div>
                </div>
              )}
            </div>
          ))}

          <button onClick={() => setMakeup(initMakeup())} style={{
            marginTop:4, padding:"10px", borderRadius:10, border:"1px solid rgba(200,120,140,0.2)",
            background:"transparent", color:"rgba(255,255,255,0.35)", cursor:"pointer",
            fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem",
          }}>↺ Reset all</button>
        </div>
      </div>
    </div>
  );
}
