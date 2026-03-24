import { useEffect } from "react";

// ── Single Toast ──
function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 4200);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const isSuccess = toast.type === "success";
  const color = isSuccess ? "rgb(14,203,129)" : "rgb(255,80,80)";
  const bgColor = isSuccess ? "rgba(14,203,129,0.1)" : "rgba(255,80,80,0.1)";
  const borderColor = isSuccess ? "rgba(14,203,129,0.3)" : "rgba(255,80,80,0.3)";
  const icon = isSuccess ? "✓" : "✕";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        padding: "14px 16px",
        borderRadius: 14,
        background: "rgba(18,20,26,0.97)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: `1px solid ${borderColor}`,
        boxShadow: `0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px ${bgColor}`,
        minWidth: 280,
        maxWidth: 380,
        animation: "toastSlideIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Progress bar */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        height: 2,
        background: `linear-gradient(90deg, ${color}, transparent)`,
        animation: "toastProgress 4s linear forwards",
        borderRadius: "0 0 14px 0",
      }} />

      {/* Icon */}
      <div style={{
        flexShrink: 0,
        width: 28,
        height: 28,
        borderRadius: "50%",
        backgroundColor: bgColor,
        border: `1px solid ${borderColor}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color,
        fontSize: "0.85rem",
        fontWeight: 800,
        marginTop: 1,
      }}>
        {icon}
      </div>

      {/* Message */}
      <span style={{
        fontFamily: "Montserrat",
        fontSize: "0.83rem",
        fontWeight: 500,
        color: "rgba(255,255,255,0.85)",
        lineHeight: 1.5,
        flex: 1,
        paddingRight: 8,
      }}>
        {toast.message}
      </span>

      {/* Close */}
      <button
        onClick={() => onRemove(toast.id)}
        style={{
          flexShrink: 0,
          background: "none",
          border: "none",
          color: "rgba(255,255,255,0.3)",
          cursor: "pointer",
          padding: "2px 4px",
          fontSize: "1rem",
          lineHeight: 1,
          borderRadius: 4,
          transition: "color 0.15s",
          marginTop: -2,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.3)"; }}
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

// ── Toast Container ──
export default function Toast({ toasts = [], removeToast }) {
  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 80,
          right: 20,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          pointerEvents: "none",
        }}
      >
        {toasts.map((toast) => (
          <div key={toast.id} style={{ pointerEvents: "auto" }}>
            <ToastItem toast={toast} onRemove={removeToast} />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(110%); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes toastProgress {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </>
  );
}