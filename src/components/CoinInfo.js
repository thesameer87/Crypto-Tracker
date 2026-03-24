import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { HistoricalChart } from "../config/api";
import { Line } from "react-chartjs-2";
import { createTheme, ThemeProvider } from "@mui/material";
import { makeStyles } from "@mui/styles";
import SelectButton from "./SelectButton";
import { chartDays } from "../config/data";
import { CryptoState } from "../CryptoContext";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
);

const useStyles = makeStyles(() => ({
  container: {
    width: "75%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
    padding: 40,
    "@media (max-width:960px)": { width: "100%", padding: "20px 16px" },
  },
}));

const darkTheme = createTheme({
  palette: { primary: { main: "#fff" }, mode: "dark" },
});

// ── Skeleton Loader for chart ──
function ChartSkeleton() {
  return (
    <div style={{
      width: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 16,
    }}>
      {/* Chart area skeleton */}
      <div style={{
        width: "100%",
        height: 340,
        borderRadius: 16,
        position: "relative",
        overflow: "hidden",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,215,0,0.08)",
      }}>
        <div className="skeleton" style={{ width: "100%", height: "100%", borderRadius: 16 }} />
        {/* Fake chart lines */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }}
          viewBox="0 0 600 300" preserveAspectRatio="none">
          <polyline
            points="0,200 60,160 120,180 200,100 260,130 320,80 400,110 460,60 520,90 600,50"
            fill="none" stroke="#ffd700" strokeWidth="2"
          />
        </svg>
      </div>
      {/* Button skeletons */}
      <div style={{ display: "flex", gap: 12 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton" style={{ width: 60, height: 36, borderRadius: 8 }} />
        ))}
      </div>
    </div>
  );
}

const CoinInfo = ({ coin }) => {
  const classes = useStyles();
  const [historicData, setHistoricData] = useState();
  const [days, setDays] = useState(1);
  const { currency } = CryptoState();
  const [flag, setFlag] = useState(false);
  const chartRef = useRef(null);

  const fetchHistoricData = async () => {
    try {
      const url = HistoricalChart(coin.id, days, currency);
      const { data } = await axios.get(url, {
        headers: { Accept: "application/json" },
        timeout: 10000,
      });
      setFlag(true);
      setHistoricData(data.prices);
    } catch (error) {
      console.error("Chart fetch error:", error.response?.status);
      setFlag(false);
    }
  };

  useEffect(() => {
    setFlag(false);
    const timer = setTimeout(() => { fetchHistoricData(); }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, currency]);

  // Build gold gradient plugin
  const getGradient = (ctx, chartArea) => {
    if (!ctx || !chartArea) return "rgba(255,215,0,0.3)";
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    gradient.addColorStop(0, "rgba(255,215,0,0.35)");
    gradient.addColorStop(0.5, "rgba(255,165,0,0.12)");
    gradient.addColorStop(1, "rgba(255,215,0,0.0)");
    return gradient;
  };

  const prices = historicData?.map((d) => d[1]) || [];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;
  const isPositive = prices.length > 1 && prices[prices.length - 1] >= prices[0];

  return (
    <ThemeProvider theme={darkTheme}>
      <div className={classes.container}>
        {!historicData || !flag ? (
          <ChartSkeleton />
        ) : (
          <>
            {/* Chart wrapper */}
            <div style={{
              width: "100%",
              padding: "24px 16px 16px",
              borderRadius: 20,
              background: "linear-gradient(180deg, rgba(20,22,28,0.9) 0%, rgba(14,16,20,0.95) 100%)",
              border: "1px solid rgba(255,215,0,0.12)",
              boxShadow: "0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,215,0,0.08)",
              position: "relative",
              overflow: "hidden",
            }}>
              {/* Subtle grid bg */}
              <div style={{
                position: "absolute", inset: 0, zIndex: 0,
                backgroundImage: "linear-gradient(rgba(255,215,0,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,215,0,0.025) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
                borderRadius: 20,
              }} />

              {/* Price range label */}
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginBottom: 12, position: "relative", zIndex: 1,
                paddingLeft: 4, paddingRight: 4,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: "50%",
                    backgroundColor: isPositive ? "rgb(14,203,129)" : "rgb(255,80,80)",
                    boxShadow: `0 0 8px ${isPositive ? "rgba(14,203,129,0.6)" : "rgba(255,80,80,0.6)"}`,
                  }} />
                  <span style={{
                    fontFamily: "Montserrat", fontSize: "0.75rem",
                    color: isPositive ? "rgb(14,203,129)" : "rgb(255,80,80)",
                    fontWeight: 600,
                  }}>
                    {isPositive ? "▲ Uptrend" : "▼ Downtrend"}
                  </span>
                </div>
                <span style={{
                  fontFamily: "Montserrat", fontSize: "0.7rem",
                  color: "rgba(255,255,255,0.3)", letterSpacing: "0.06em",
                }}>
                  Range: {priceRange.toFixed(2)} {currency}
                </span>
              </div>

              <div style={{ position: "relative", zIndex: 1 }}>
                <Line
                  key={`${days}-${currency}`}
                  ref={chartRef}
                  data={{
                    labels: historicData.map((d) => {
                      const date = new Date(d[0]);
                      if (days === 1) {
                        const h = date.getHours();
                        const m = date.getMinutes().toString().padStart(2, "0");
                        return `${h > 12 ? h - 12 : h}:${m} ${h >= 12 ? "PM" : "AM"}`;
                      }
                      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    }),
                    datasets: [{
                      data: prices,
                      label: `Price (${days === 1 ? "Today" : `${days} Days`}) in ${currency}`,
                      borderColor: "#ffd700",
                      borderWidth: 2,
                      pointRadius: prices.length > 200 ? 0 : 2,
                      pointHoverRadius: 5,
                      pointBackgroundColor: "#ffd700",
                      pointBorderColor: "rgba(0,0,0,0.8)",
                      pointBorderWidth: 1.5,
                      fill: true,
                      backgroundColor: (context) => {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return "rgba(255,215,0,0.1)";
                        return getGradient(ctx, chartArea);
                      },
                      tension: 0.3,
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    interaction: { mode: "index", intersect: false },
                    plugins: {
                      legend: {
                        labels: {
                          color: "rgba(255,255,255,0.5)",
                          fontFamily: "Montserrat",
                          font: { family: "Montserrat", size: 11 },
                          boxWidth: 12,
                        },
                      },
                      tooltip: {
                        backgroundColor: "rgba(20,22,28,0.95)",
                        borderColor: "rgba(255,215,0,0.3)",
                        borderWidth: 1,
                        titleColor: "rgba(255,255,255,0.7)",
                        bodyColor: "#ffd700",
                        titleFont: { family: "Montserrat", size: 11 },
                        bodyFont: { family: "Montserrat", size: 13, weight: "700" },
                        padding: 12,
                        callbacks: {
                          label: (ctx) => ` ${currency === "USD" ? "$" : "₹"}${ctx.parsed.y.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
                        },
                      },
                    },
                    scales: {
                      x: {
                        grid: {
                          color: "rgba(255,215,0,0.04)",
                          drawTicks: false,
                        },
                        ticks: {
                          color: "rgba(255,255,255,0.25)",
                          font: { family: "Montserrat", size: 10 },
                          maxTicksLimit: 8,
                          maxRotation: 0,
                        },
                        border: { display: false },
                      },
                      y: {
                        position: "right",
                        grid: {
                          color: "rgba(255,215,0,0.04)",
                          drawTicks: false,
                        },
                        ticks: {
                          color: "rgba(255,255,255,0.25)",
                          font: { family: "Montserrat", size: 10 },
                          callback: (v) =>
                            v >= 1000
                              ? `${(v / 1000).toFixed(1)}k`
                              : v.toFixed(2),
                        },
                        border: { display: false },
                      },
                    },
                    elements: { point: { radius: prices.length > 200 ? 0 : 2 } },
                  }}
                />
              </div>
            </div>

            {/* Day selector buttons */}
            <div style={{
              display: "flex",
              marginTop: 16,
              justifyContent: "center",
              gap: 10,
              flexWrap: "wrap",
              width: "100%",
            }}>
              {chartDays.map((day) => (
                <SelectButton
                  key={day.value}
                  onClick={() => { setDays(day.value); setFlag(false); }}
                  selected={day.value === days}
                >
                  {day.label}
                </SelectButton>
              ))}
            </div>
          </>
        )}
      </div>
    </ThemeProvider>
  );
};

export default CoinInfo;