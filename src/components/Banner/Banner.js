import { Container, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import Carousel from "./Carousel";

// ── Animated Counter Hook ──
function useCountUp(target, duration = 1200, delay = 0) {
  const [count, setCount] = useState(0);
  const started = useRef(false);
  const ref = useRef(null);

  useEffect(() => {
    if (typeof target !== "number") return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        setTimeout(() => {
          const startTime = performance.now();
          const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
            else setCount(target);
          };
          requestAnimationFrame(step);
        }, delay);
        observer.disconnect();
      }
    }, { threshold: 0.3 });

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration, delay]);

  return { count, ref };
}

// ── Stat Card with number animation ──
function StatCard({ value, label, numericValue, suffix = "", delay = 0 }) {
  const { count, ref } = useCountUp(numericValue, 1400, delay);
  const isNumeric = typeof numericValue === "number";

  return (
    <div ref={ref} style={{
      backgroundColor: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,215,0,0.15)",
      borderRadius: "14px",
      padding: "12px 22px",
      backdropFilter: "blur(10px)",
      textAlign: "center",
      position: "relative",
      overflow: "hidden",
      transition: "border-color 0.3s, box-shadow 0.3s",
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,215,0,0.4)";
        e.currentTarget.style.boxShadow = "0 4px 20px rgba(255,215,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,215,0,0.15)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{
        color: "gold",
        fontFamily: "Montserrat",
        fontWeight: 800,
        fontSize: "1.1rem",
        letterSpacing: "0.02em",
        animation: "countUp 0.6s ease forwards",
      }}>
        {isNumeric ? `${count}${suffix}` : value}
      </div>
      <div style={{
        color: "rgba(255,255,255,0.35)",
        fontFamily: "Montserrat",
        fontSize: "0.68rem",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        marginTop: 2,
      }}>
        {label}
      </div>
    </div>
  );
}

function Banner() {
  return (
    <div style={{
      position: "relative",
      overflow: "hidden",
      background: "linear-gradient(135deg, #0d0f14 0%, #1a1d2e 40%, #0d1117 100%)",
      borderBottom: "1px solid rgba(255,215,0,0.15)",
    }}>

      {/* Animated background grid */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,215,0,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,215,0,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        animation: "gridMove 20s linear infinite",
      }} />

      {/* Glowing orbs */}
      <div style={{
        position: "absolute", top: "-80px", left: "10%",
        width: "300px", height: "300px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,215,0,0.08) 0%, transparent 70%)",
        filter: "blur(40px)",
        animation: "pulse 4s ease-in-out infinite",
      }} />
      <div style={{
        position: "absolute", bottom: "-60px", right: "15%",
        width: "250px", height: "250px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,165,0,0.06) 0%, transparent 70%)",
        filter: "blur(50px)",
        animation: "pulse 6s ease-in-out infinite reverse",
      }} />

      <Container style={{ position: "relative", zIndex: 1 }}>
        <div style={{
          minHeight: "420px",
          display: "flex",
          flexDirection: "column",
          paddingTop: "40px",
          paddingBottom: "20px",
          justifyContent: "space-around",
          alignItems: "center",
        }}>

          {/* Hero text */}
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            textAlign: "center",
            animation: "fadeSlideUp 0.8s ease forwards",
          }}>
            {/* Live badge */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              backgroundColor: "rgba(255,215,0,0.1)",
              border: "1px solid rgba(255,215,0,0.3)",
              borderRadius: "50px", padding: "6px 16px",
              marginBottom: "20px", fontSize: "12px",
              color: "gold", fontFamily: "Montserrat", fontWeight: 600,
              letterSpacing: "0.1em", textTransform: "uppercase",
            }}>
              <span style={{
                width: "6px", height: "6px", borderRadius: "50%",
                backgroundColor: "rgb(14,203,129)",
                boxShadow: "0 0 6px rgb(14,203,129)",
                animation: "pulse 2s ease-in-out infinite",
                display: "inline-block",
              }} />
              Live Market Data
            </div>

            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                fontFamily: "Montserrat",
                fontSize: { xs: "2rem", sm: "2.8rem", md: "3.5rem" },
                background: "linear-gradient(135deg, #ffffff 0%, #ffd700 50%, #ffaa00 100%)",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                animation: "shimmer 3s linear infinite",
                lineHeight: 1.1,
                mb: 2,
              }}
            >
              Crypto Tracker
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{
                color: "rgba(255,255,255,0.5)",
                fontFamily: "Montserrat",
                fontSize: { xs: "0.85rem", sm: "1rem" },
                maxWidth: "480px",
                lineHeight: 1.7,
                letterSpacing: "0.02em",
              }}
            >
              Track, analyze and stay ahead in the world of cryptocurrencies.
            </Typography>

            {/* Stats with count-up animation */}
            <div style={{
              display: "flex", gap: "20px", marginTop: "28px",
              flexWrap: "wrap", justifyContent: "center",
            }}>
              <StatCard numericValue={100} suffix="+" label="Coins Tracked" delay={0} />
              <StatCard value="Real-time" label="Live Prices" delay={300} />
              <StatCard numericValue={195} suffix="+" label="Markets" delay={150} />
            </div>
          </div>

          {/* Carousel */}
          <div style={{
            width: "100%",
            animation: "fadeSlideUp 0.8s ease 0.3s both",
          }}>
            <Carousel />
          </div>
        </div>
      </Container>
    </div>
  );
}

export default Banner;