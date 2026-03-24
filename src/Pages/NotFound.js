import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function NotFound() {
  const navigate = useNavigate();
  const [count, setCount] = useState(10);

  // Auto-redirect countdown
  useEffect(() => {
    document.title = "404 — Page Not Found | Crypto Tracker";
    const timer = setInterval(() => {
      setCount((c) => {
        if (c <= 1) { clearInterval(timer); navigate("/"); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div style={{
      minHeight: "calc(100vh - 64px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
      position: "relative",
      overflow: "hidden",
      background: "linear-gradient(180deg, #0d0f14 0%, #14161a 100%)",
    }}>

      {/* Background effects */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,215,0,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,215,0,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
      }} />

      {/* Glow orb */}
      <div style={{
        position: "absolute",
        width: 400, height: 400,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,215,0,0.06) 0%, transparent 70%)",
        filter: "blur(60px)",
        animation: "pulse 5s ease-in-out infinite",
        pointerEvents: "none",
      }} />

      {/* Content */}
      <div style={{
        position: "relative", zIndex: 1,
        textAlign: "center",
        animation: "fadeSlideUp 0.7s ease forwards",
      }}>

        {/* 404 large text */}
        <div style={{
          fontSize: "clamp(6rem, 20vw, 12rem)",
          fontFamily: "Montserrat",
          fontWeight: 900,
          lineHeight: 0.9,
          background: "linear-gradient(135deg, rgba(255,215,0,0.15) 0%, rgba(255,215,0,0.4) 50%, rgba(255,215,0,0.15) 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          marginBottom: 8,
          letterSpacing: "-0.04em",
          filter: "drop-shadow(0 0 40px rgba(255,215,0,0.15))",
        }}>
          404
        </div>

        {/* Coin icon */}
        <div style={{
          fontSize: 52,
          marginBottom: 20,
          animation: "bobUp 2.5s ease-in-out infinite",
          display: "inline-block",
        }}>
          🪙
        </div>

        <h2 style={{
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: "clamp(1.2rem, 4vw, 1.8rem)",
          color: "rgba(255,255,255,0.9)",
          margin: "0 0 12px",
          letterSpacing: "-0.01em",
        }}>
          Page Not Found
        </h2>

        <p style={{
          fontFamily: "Montserrat",
          color: "rgba(255,255,255,0.35)",
          fontSize: "0.9rem",
          lineHeight: 1.7,
          maxWidth: 360,
          margin: "0 auto 32px",
        }}>
          The coin you're looking for has either mooned out of existence or
          this URL never existed to begin with.
        </p>

        {/* Countdown pill */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          backgroundColor: "rgba(255,215,0,0.08)",
          border: "1px solid rgba(255,215,0,0.2)",
          borderRadius: 50, padding: "6px 16px",
          marginBottom: 28,
          fontFamily: "Montserrat", fontSize: "0.78rem",
          color: "rgba(255,215,0,0.6)", letterSpacing: "0.06em",
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: "50%",
            backgroundColor: "gold", display: "inline-block",
            animation: "pulse 1s ease-in-out infinite",
          }} />
          Redirecting to home in {count}s
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "13px 28px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)",
              color: "#0d0f14",
              fontFamily: "Montserrat",
              fontWeight: 800,
              fontSize: "0.9rem",
              cursor: "pointer",
              letterSpacing: "0.04em",
              transition: "all 0.2s ease",
              boxShadow: "0 4px 24px rgba(255,215,0,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 8px 32px rgba(255,215,0,0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 24px rgba(255,215,0,0.3)";
            }}
          >
            ⬡ Go Home
          </button>

          <button
            onClick={() => navigate(-1)}
            style={{
              padding: "13px 28px",
              borderRadius: 12,
              border: "1px solid rgba(255,215,0,0.3)",
              background: "rgba(255,215,0,0.06)",
              color: "gold",
              fontFamily: "Montserrat",
              fontWeight: 700,
              fontSize: "0.9rem",
              cursor: "pointer",
              letterSpacing: "0.04em",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,215,0,0.12)";
              e.currentTarget.style.borderColor = "rgba(255,215,0,0.5)";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,215,0,0.06)";
              e.currentTarget.style.borderColor = "rgba(255,215,0,0.3)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            ← Go Back
          </button>
        </div>

        {/* Decorative coin row */}
        <div style={{
          marginTop: 60,
          display: "flex",
          gap: 16,
          justifyContent: "center",
          opacity: 0.2,
          fontSize: 20,
          filter: "grayscale(1)",
        }}>
          {["₿", "Ξ", "◎", "Ł", "Ð"].map((c, i) => (
            <span key={i} style={{
              animation: `bobUp ${2 + i * 0.3}s ease-in-out infinite`,
              display: "inline-block",
            }}>
              {c}
            </span>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes bobUp {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-8px); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}