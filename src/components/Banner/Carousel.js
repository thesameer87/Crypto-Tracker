import axios from "axios";
import { useEffect, useState } from "react";
import AliceCarousel from "react-alice-carousel";
import { Link } from "react-router-dom";
import { TrendingCoins } from "../../config/api";
import { CryptoState } from "../../CryptoContext";
import { numberWithCommas } from "../CoinsTable";

// ── Ripple Effect ──
function createRipple(e) {
  const el = e.currentTarget;
  const existing = el.querySelector(".ripple");
  if (existing) existing.remove();

  const circle = document.createElement("span");
  const diameter = Math.max(el.clientWidth, el.clientHeight);
  const radius = diameter / 2;
  const rect = el.getBoundingClientRect();

  circle.style.cssText = `
    position: absolute;
    width: ${diameter}px;
    height: ${diameter}px;
    left: ${e.clientX - rect.left - radius}px;
    top: ${e.clientY - rect.top - radius}px;
    border-radius: 50%;
    transform: scale(0);
    animation: rippleEffect 0.6s linear;
    background: rgba(255, 215, 0, 0.3);
    pointer-events: none;
    z-index: 10;
  `;
  circle.classList.add("ripple");
  el.appendChild(circle);
  setTimeout(() => circle.remove(), 650);
}

const Carousel = () => {
  const [trending, setTrending] = useState([]);
  const { currency, symbol } = CryptoState();

  useEffect(() => {
    const fetchTrendingCoins = async () => {
      try {
        const { data } = await axios.get(TrendingCoins(currency));
        setTrending(data);
      } catch (error) {
        console.error("Error fetching trending coins:", error);
      }
    };
    fetchTrendingCoins();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency]);

  const items = trending.map((coin) => {
    const profit = coin?.price_change_percentage_24h >= 0;

    return (
      <Link key={coin.id} to={`/coins/${coin.id}`} style={{ textDecoration: "none" }}>
        <div
          onClick={createRipple}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            margin: "0 8px", padding: "16px 12px",
            borderRadius: "16px",
            background: "rgba(255,255,255,0.04)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,215,0,0.12)",
            cursor: "pointer",
            transition: "all 0.3s ease",
            textTransform: "uppercase",
            color: "white",
            minWidth: "120px",
            position: "relative",
            overflow: "hidden",
            userSelect: "none",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,215,0,0.08)";
            e.currentTarget.style.border = "1px solid rgba(255,215,0,0.35)";
            e.currentTarget.style.transform = "translateY(-5px)";
            e.currentTarget.style.boxShadow = "0 10px 30px rgba(255,215,0,0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.04)";
            e.currentTarget.style.border = "1px solid rgba(255,215,0,0.12)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          {/* Coin image with profit/loss glow */}
          <div style={{ position: "relative", marginBottom: "10px" }}>
            <div style={{
              position: "absolute", inset: -4, borderRadius: "50%",
              background: profit
                ? "radial-gradient(circle, rgba(14,203,129,0.22) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(255,80,80,0.22) 0%, transparent 70%)",
              filter: "blur(4px)",
            }} />
            <img src={coin?.image} alt={coin.name} height="58"
              style={{ borderRadius: "50%", position: "relative", zIndex: 1, display: "block" }} />
          </div>

          {/* Symbol */}
          <span style={{
            fontFamily: "Montserrat", fontWeight: 700, fontSize: "13px",
            letterSpacing: "0.08em", color: "rgba(255,255,255,0.9)", marginBottom: "5px",
          }}>
            {coin?.symbol}
          </span>

          {/* Change % badge */}
          <span style={{
            display: "inline-block", padding: "3px 9px", borderRadius: "6px",
            fontSize: "11px", fontWeight: 700, fontFamily: "Montserrat",
            backgroundColor: profit ? "rgba(14,203,129,0.15)" : "rgba(255,80,80,0.15)",
            color: profit ? "rgb(14,203,129)" : "rgb(255,80,80)",
            border: `1px solid ${profit ? "rgba(14,203,129,0.3)" : "rgba(255,80,80,0.3)"}`,
            marginBottom: "7px",
          }}>
            {profit ? "▲" : "▼"} {profit && "+"}{coin?.price_change_percentage_24h?.toFixed(2)}%
          </span>

          {/* Price */}
          <span style={{
            fontSize: "13px", fontWeight: 600,
            fontFamily: "Montserrat", color: "rgba(255,255,255,0.8)",
          }}>
            {symbol} {numberWithCommas(coin?.current_price.toFixed(2))}
          </span>
        </div>
      </Link>
    );
  });

  return (
    <div style={{ width: "100%", padding: "10px 0" }}>
      {/* Ticker label */}
      <div style={{
        display: "flex", alignItems: "center", gap: "8px",
        marginBottom: "12px", paddingLeft: "4px",
      }}>
        <div style={{
          width: "3px", height: "16px", backgroundColor: "gold", borderRadius: "2px",
        }} />
        <span style={{
          color: "rgba(255,255,255,0.4)", fontFamily: "Montserrat",
          fontSize: "11px", textTransform: "uppercase",
          letterSpacing: "0.12em", fontWeight: 600,
        }}>
          Trending Now
        </span>
        <span style={{
          marginLeft: 4, fontSize: 10, color: "rgba(255,255,255,0.2)",
          fontFamily: "Montserrat", letterSpacing: "0.08em",
        }}>
          (click to explore)
        </span>
      </div>

      <AliceCarousel
        mouseTracking
        infinite
        autoPlayInterval={1500}
        animationDuration={1200}
        disableDotsControls
        disableButtonsControls
        responsive={{ 0: { items: 2 }, 480: { items: 3 }, 768: { items: 4 }, 1024: { items: 5 } }}
        items={items}
        autoPlay
      />

      {/* Ripple animation keyframes */}
      <style>{`
        @keyframes rippleEffect {
          to { transform: scale(4); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default Carousel;