import { useEffect, useState } from "react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <button
        onClick={scrollToTop}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Back to top"
        style={{
          position: "fixed",
          bottom: 32,
          right: 32,
          zIndex: 1300,
          width: 48,
          height: 48,
          borderRadius: "50%",
          border: "1px solid rgba(255,215,0,0.5)",
          background: hovered
            ? "rgba(255,215,0,0.2)"
            : "rgba(20,22,28,0.85)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          color: "gold",
          fontSize: "1.2rem",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: hovered
            ? "0 0 24px rgba(255,215,0,0.3), 0 4px 16px rgba(0,0,0,0.5)"
            : "0 4px 16px rgba(0,0,0,0.5)",
          transform: visible
            ? (hovered ? "translateY(-4px) scale(1.08)" : "translateY(0) scale(1)")
            : "translateY(80px) scale(0.8)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.35s ease, transform 0.35s ease, background 0.2s ease, box-shadow 0.2s ease",
          pointerEvents: visible ? "auto" : "none",
          animation: visible && !hovered ? "bobUp 2.5s ease-in-out infinite" : "none",
        }}
      >
        ↑
      </button>

      <style>{`
        @keyframes bobUp {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-5px); }
        }
      `}</style>
    </>
  );
}