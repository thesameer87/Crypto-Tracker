import {
  LinearProgress, Typography, Button, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Select, MenuItem,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import axios from "axios";
import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import parse from "html-react-parser";
import CoinInfo from "../components/CoinInfo";
import { SingleCoin } from "../config/api";
import { numberWithCommas } from "../components/CoinsTable";
import { CryptoState } from "../CryptoContext";
import { walletApi } from "../config/walletApi";
import Toast from "../components/Toast";
import WatchlistButton from "../components/Authentication/WatchlistButton.js"; // ← NEW

const useStyles = makeStyles(() => ({
  container: {
    display: "flex",
    "@media (max-width:960px)": { flexDirection: "column", alignItems: "center" },
  },
  sidebar: {
    width: "30%",
    "@media (max-width:960px)": { width: "100%" },
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginTop: 25,
    padding: "0 20px 40px",
    borderRight: "1px solid rgba(255,215,0,0.12)",
    "@media (max-width:960px)": { borderRight: "none", borderBottom: "1px solid rgba(255,215,0,0.12)" },
  },
  heading: { fontWeight: "800 !important", marginBottom: "16px !important", fontFamily: "Montserrat !important" },
  description: {
    width: "100%", fontFamily: "Montserrat",
    padding: "0 4px 16px", textAlign: "justify",
    color: "rgba(255,255,255,0.55)",
    fontSize: "0.82rem",
    lineHeight: 1.75,
  },
}));

// ── Glassmorphism card ──
const GlassCard = ({ children, style = {} }) => (
  <div style={{
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    border: "1px solid rgba(255,215,0,0.15)",
    borderRadius: "16px",
    padding: "20px",
    width: "100%",
    ...style,
  }}>
    {children}
  </div>
);

// ── Stat row ──
const StatRow = ({ label, value }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  }}>
    <span style={{ fontFamily: "Montserrat", fontSize: "0.78rem", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
      {label}
    </span>
    <span style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: "0.95rem", color: "rgba(255,255,255,0.9)" }}>
      {value}
    </span>
  </div>
);

// ── Buy/Sell button with ripple ──
function RippleButton({ onClick, color, hoverColor, shadow, children }) {
  const ref = useRef(null);

  const handleClick = (e) => {
    const btn = ref.current;
    if (!btn) return;
    const existing = btn.querySelector(".btn-ripple");
    if (existing) existing.remove();

    const circle = document.createElement("span");
    const rect = btn.getBoundingClientRect();
    const size = Math.max(btn.clientWidth, btn.clientHeight);
    circle.style.cssText = `
      position: absolute; width: ${size}px; height: ${size}px;
      border-radius: 50%;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
      transform: scale(0);
      animation: rippleEffect 0.6s linear;
      background: rgba(255,255,255,0.25);
      pointer-events: none; z-index: 10;
    `;
    circle.classList.add("btn-ripple");
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 650);
    onClick(e);
  };

  return (
    <button
      ref={ref}
      onClick={handleClick}
      style={{
        position: "relative", overflow: "hidden",
        flex: 1, padding: "12px 0",
        backgroundColor: color,
        color: "white",
        border: "none",
        borderRadius: "12px",
        fontFamily: "Montserrat",
        fontWeight: 700,
        fontSize: "0.9rem",
        letterSpacing: "0.06em",
        cursor: "pointer",
        transition: "all 0.2s ease",
        boxShadow: `0 4px 20px ${shadow}`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = hoverColor;
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = `0 8px 28px ${shadow}`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = color;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = `0 4px 20px ${shadow}`;
      }}
    >
      {children}
    </button>
  );
}

// ── Breadcrumb ──
function Breadcrumb({ coinName }) {
  return (
    <nav style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "14px 20px",
      borderBottom: "1px solid rgba(255,215,0,0.08)",
      background: "rgba(255,215,0,0.02)",
    }}>
      <Link to="/" style={{
        color: "rgba(255,215,0,0.6)", textDecoration: "none",
        fontFamily: "Montserrat", fontSize: "0.78rem", fontWeight: 600,
        transition: "color 0.2s",
      }}
        onMouseEnter={e => e.target.style.color = "gold"}
        onMouseLeave={e => e.target.style.color = "rgba(255,215,0,0.6)"}
      >
        🏠 Home
      </Link>
      <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.75rem" }}>›</span>
      <span style={{ color: "rgba(255,255,255,0.4)", fontFamily: "Montserrat", fontSize: "0.78rem" }}>
        Markets
      </span>
      <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.75rem" }}>›</span>
      <span style={{ color: "gold", fontFamily: "Montserrat", fontSize: "0.78rem", fontWeight: 700 }}>
        {coinName || "..."}
      </span>
    </nav>
  );
}

const CoinPage = () => {
  const classes = useStyles();
  const { id } = useParams();
  const [coin, setCoin] = useState();
  const [prediction, setPrediction] = useState(null);
  const [tradeAmount, setTradeAmount] = useState("");
  const [tradeDialog, setTradeDialog] = useState(false);
  const [tradeType, setTradeType] = useState("");
  const [tradeLoading, setTradeLoading] = useState(false);
  const [tradeError, setTradeError] = useState("");
  const [wallets, setWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [toasts, setToasts] = useState([]);

  const { currency, symbol } = CryptoState();

  // ── Toast helpers ──
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchCoin = useCallback(async () => {
    try {
      const { data } = await axios.get(SingleCoin(id));
      setCoin(data);
    } catch (error) {
      console.error("Error fetching coin:", error);
    }
  }, [id]);

  const fetchPrediction = useCallback(async () => {
    try {
      const response = await axios.post("http://localhost:5000/predict", { symbol: id });
      setPrediction(response.data);
    } catch (error) {
      console.error("Error fetching prediction:", error);
    }
  }, [id]);

  const fetchWallets = async () => {
    try {
      const response = await walletApi.getAllWallets();
      setWallets(response);
    } catch (error) {
      console.error("Error fetching wallets:", error);
    }
  };

  useEffect(() => {
    fetchCoin();
    fetchPrediction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchCoin, fetchPrediction]);

  useEffect(() => { fetchWallets(); }, []);

  const getDescription = () => {
    if (!coin?.description?.en) return "";
    const desc = coin.description.en;
    const firstSentence = desc.split(". ")[0] + ".";
    try { return parse(firstSentence); }
    catch { return firstSentence; }
  };

  const handleTradeClick = (type) => {
    if (!selectedWallet) {
      addToast("Please select a wallet first", "error");
      return;
    }
    setTradeType(type);
    setTradeDialog(true);
    setTradeError("");
  };

  const handleTradeClose = () => {
    setTradeDialog(false);
    setTradeAmount("");
    setTradeError("");
  };

  const handleTradeSubmit = async () => {
    try {
      if (!selectedWallet) { setTradeError("Please select a wallet"); return; }
      setTradeLoading(true);
      setTradeError("");
      const amount = parseFloat(tradeAmount);
      if (isNaN(amount) || amount <= 0) throw new Error("Please enter a valid amount");

      await walletApi.executeTrade({
        wallet_address: selectedWallet.address,
        private_key: selectedWallet.private_key,
        coin_symbol: coin.symbol.toUpperCase(),
        amount_usd: amount,
        transaction_type: tradeType,
      });

      await fetchWallets();
      handleTradeClose();
      setSelectedWallet(null);
      addToast(
        `${tradeType === "buy" ? "✅ Bought" : "💰 Sold"} ${symbol}${amount.toFixed(2)} of ${coin.name} successfully!`,
        "success"
      );
    } catch (error) {
      console.error("Trade error:", error);
      setTradeError(error.message);
      addToast(`❌ Trade failed: ${error.message}`, "error");
    } finally {
      setTradeLoading(false);
    }
  };

  if (!coin) return (
    <div>
      <LinearProgress sx={{
        backgroundColor: "transparent",
        "& .MuiLinearProgress-bar": {
          background: "linear-gradient(90deg, #ffd700, #ffaa00, #ffd700)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.5s linear infinite",
        },
      }} />
      {/* Loading skeleton */}
      <div style={{ display: "flex", padding: "40px 20px", gap: 40 }}>
        <div style={{ width: "30%", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div className="skeleton" style={{ width: 160, height: 160, borderRadius: "50%" }} />
          <div className="skeleton" style={{ width: 200, height: 28, borderRadius: 8 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, borderRadius: 12 }} />
          <div className="skeleton" style={{ width: "100%", height: 140, borderRadius: 16 }} />
        </div>
        <div className="skeleton" style={{ flex: 1, height: 400, borderRadius: 20 }} />
      </div>
    </div>
  );

  const currentPrice = coin?.market_data?.current_price?.[currency.toLowerCase()];
  const marketCap = coin?.market_data?.market_cap?.[currency.toLowerCase()];

  return (
    <div>
      <Breadcrumb coinName={coin?.name} />

      <div className={classes.container}>
        {/* ── Sidebar ── */}
        <div className={classes.sidebar}>

          {/* Coin identity */}
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            paddingTop: 30, paddingBottom: 24, width: "100%",
          }}>
            {/* Image with glow ring */}
            <div style={{ position: "relative", marginBottom: 16 }}>
              <div style={{
                position: "absolute", inset: -8, borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,215,0,0.2) 0%, transparent 70%)",
                filter: "blur(8px)", animation: "pulse 3s ease-in-out infinite",
              }} />
              <img src={coin?.image?.large} alt={coin?.name} height="140"
                style={{ borderRadius: "50%", position: "relative", zIndex: 1, display: "block",
                  border: "2px solid rgba(255,215,0,0.3)" }} />
            </div>

            {/* ── NEW: Coin name row with watchlist star ── */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <Typography variant="h4" sx={{
                fontWeight: 800, fontFamily: "Montserrat",
                background: "linear-gradient(135deg, #ffffff 0%, #ffd700 100%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              }}>
                {coin?.name}
              </Typography>
              <WatchlistButton coinId={coin?.id} size="medium" />
            </div>
            {/* ── END NEW ── */}

            <span style={{
              color: "rgba(255,255,255,0.3)", fontFamily: "Montserrat",
              fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.1em",
            }}>
              #{coin?.market_cap_rank} by market cap
            </span>
          </div>

          {/* Description */}
          <Typography variant="body2" className={classes.description}>
            {getDescription()}
          </Typography>

          {/* Stats glass card */}
          <GlassCard>
            <StatRow
              label="Rank"
              value={`#${numberWithCommas(coin?.market_cap_rank)}`}
            />
            <StatRow
              label="Current Price"
              value={`${symbol} ${numberWithCommas(currentPrice?.toFixed(2) || 0)}`}
            />
            <StatRow
              label="Market Cap"
              value={`${symbol} ${numberWithCommas(marketCap?.toString().slice(0, -6) || 0)}M`}
            />
          </GlassCard>

          {/* Prediction card */}
          {prediction && (
            <GlassCard style={{ marginTop: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 18 }}>🔮</span>
                <Typography sx={{ fontFamily: "Montserrat", fontWeight: 800, color: "gold", fontSize: "0.9rem" }}>
                  AI Price Prediction
                </Typography>
              </div>

              <StatRow
                label="Predicted Price"
                value={`${symbol} ${numberWithCommas(prediction.predicted_price)}`}
              />

              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}>
                <span style={{ fontFamily: "Montserrat", fontSize: "0.78rem", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
                  Expected Change
                </span>
                <span style={{
                  fontFamily: "Montserrat", fontWeight: 700, fontSize: "0.95rem",
                  color: prediction.predicted_change_percent > 0 ? "rgb(14,203,129)" : "rgb(255,80,80)",
                }}>
                  {prediction.predicted_change_percent > 0 ? "+" : ""}
                  {prediction.predicted_change_percent.toFixed(2)}%
                </span>
              </div>

              {/* Signal badge */}
              <div style={{
                marginTop: 14,
                padding: "10px 0",
                borderRadius: 10,
                textAlign: "center",
                backgroundColor: prediction.predicted_change_percent > 2
                  ? "rgba(14,203,129,0.12)"
                  : prediction.predicted_change_percent < -2
                    ? "rgba(255,80,80,0.12)"
                    : "rgba(255,215,0,0.1)",
                border: `1px solid ${prediction.predicted_change_percent > 2
                  ? "rgba(14,203,129,0.3)"
                  : prediction.predicted_change_percent < -2
                    ? "rgba(255,80,80,0.3)"
                    : "rgba(255,215,0,0.25)"}`,
              }}>
                <span style={{
                  fontFamily: "Montserrat", fontWeight: 800, fontSize: "0.9rem",
                  color: prediction.predicted_change_percent > 2
                    ? "rgb(14,203,129)"
                    : prediction.predicted_change_percent < -2
                      ? "rgb(255,80,80)"
                      : "gold",
                  letterSpacing: "0.04em",
                }}>
                  {prediction.predicted_change_percent > 2 ? "⬆ Strong Buy Signal"
                    : prediction.predicted_change_percent < -2 ? "⬇ Strong Sell Signal"
                    : "◈ Hold Position"}
                </span>
              </div>
            </GlassCard>
          )}

          {/* Wallet selector */}
          <GlassCard style={{ marginTop: 16 }}>
            <Typography sx={{ fontFamily: "Montserrat", fontSize: "0.72rem", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.1em", mb: 1.5 }}>
              Trading Account
            </Typography>
            <Select
              variant="outlined"
              value={selectedWallet ? selectedWallet.address : ""}
              onChange={(e) => setSelectedWallet(wallets.find(w => w.address === e.target.value))}
              fullWidth
              displayEmpty
              sx={{
                color: "rgba(255,255,255,0.8)",
                fontFamily: "Montserrat",
                fontSize: "0.83rem",
                borderRadius: "10px",
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,215,0,0.25)" },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,215,0,0.5)" },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "gold" },
                "& .MuiSelect-icon": { color: "rgba(255,215,0,0.6)" },
              }}
            >
              <MenuItem value="" disabled sx={{ fontFamily: "Montserrat", fontSize: "0.83rem" }}>
                Select a wallet
              </MenuItem>
              {wallets.map((wallet) => (
                <MenuItem key={wallet.address} value={wallet.address}
                  sx={{ fontFamily: "Montserrat", fontSize: "0.83rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 12 }}>
                    <span style={{ fontFamily: "monospace" }}>
                      {`${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`}
                    </span>
                    <span style={{ color: "gold", fontWeight: 700 }}>
                      ${wallet.usd_balance?.balance_usd.toFixed(2)}
                    </span>
                  </div>
                </MenuItem>
              ))}
            </Select>

            {/* Buy / Sell buttons */}
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <RippleButton
                onClick={() => handleTradeClick("buy")}
                color="rgb(14,203,129)"
                hoverColor="rgb(11,175,110)"
                shadow="rgba(14,203,129,0.35)"
              >
                ▲ Buy
              </RippleButton>
              <RippleButton
                onClick={() => handleTradeClick("sell")}
                color="rgb(220,50,50)"
                hoverColor="rgb(190,30,30)"
                shadow="rgba(220,50,50,0.35)"
              >
                ▼ Sell
              </RippleButton>
            </div>
          </GlassCard>

        </div>

        {/* ── Chart ── */}
        <CoinInfo coin={coin} />
      </div>

      {/* ── Trade Dialog ── */}
      <Dialog
        open={tradeDialog}
        onClose={handleTradeClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: "rgba(20,22,28,0.97)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,215,0,0.2)",
            borderRadius: "20px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
          },
        }}
      >
        <DialogTitle sx={{
          fontFamily: "Montserrat", fontWeight: 800, color: "white",
          borderBottom: "1px solid rgba(255,215,0,0.1)", pb: 2,
          display: "flex", alignItems: "center", gap: 1.5,
        }}>
          <span style={{ fontSize: 22 }}>{tradeType === "buy" ? "▲" : "▼"}</span>
          {tradeType === "buy" ? "Buy" : "Sell"} {coin?.name}
        </DialogTitle>

        <DialogContent sx={{ pt: "20px !important" }}>
          {/* Wallet buttons inside dialog */}
          <Typography sx={{ fontFamily: "Montserrat", fontSize: "0.75rem", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.1em", mb: 1.5 }}>
            Select Wallet
          </Typography>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
            {wallets.map((wallet) => (
              <button
                key={wallet.address}
                onClick={() => setSelectedWallet(wallet)}
                style={{
                  padding: "8px 14px", borderRadius: "10px", cursor: "pointer",
                  fontFamily: "Montserrat", fontSize: "0.8rem", fontWeight: 600,
                  backgroundColor: selectedWallet?.address === wallet.address
                    ? "rgba(255,215,0,0.15)" : "rgba(255,255,255,0.05)",
                  color: selectedWallet?.address === wallet.address ? "gold" : "rgba(255,255,255,0.6)",
                  border: `1px solid ${selectedWallet?.address === wallet.address ? "rgba(255,215,0,0.4)" : "rgba(255,255,255,0.1)"}`,
                  transition: "all 0.2s",
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontFamily: "monospace", letterSpacing: "0.02em" }}>
                    {`${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`}
                  </div>
                  <div style={{ fontSize: "0.7rem", marginTop: 2, color: "rgba(255,215,0,0.7)" }}>
                    ${wallet.usd_balance?.balance_usd.toFixed(2)}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <TextField
            label={`Amount in ${currency}`}
            variant="outlined"
            value={tradeAmount}
            onChange={(e) => setTradeAmount(e.target.value)}
            type="number"
            disabled={tradeLoading || !selectedWallet}
            fullWidth
            helperText={!selectedWallet ? "Select a wallet first" : ""}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontFamily: "Montserrat", borderRadius: "12px",
                "& fieldset": { borderColor: "rgba(255,215,0,0.25)" },
                "&:hover fieldset": { borderColor: "rgba(255,215,0,0.5)" },
                "&.Mui-focused fieldset": { borderColor: "gold" },
              },
              "& .MuiInputLabel-root": { fontFamily: "Montserrat" },
              "& .MuiInputLabel-root.Mui-focused": { color: "gold" },
            }}
          />

          {tradeError && (
            <Typography sx={{
              color: "rgb(255,80,80)", fontFamily: "Montserrat",
              fontSize: "0.82rem", mt: 1.5, textAlign: "center",
              padding: "8px 12px", borderRadius: "8px",
              backgroundColor: "rgba(255,80,80,0.08)",
              border: "1px solid rgba(255,80,80,0.2)",
            }}>
              {tradeError}
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1.5 }}>
          <Button
            onClick={handleTradeClose}
            disabled={tradeLoading}
            sx={{
              fontFamily: "Montserrat", fontWeight: 600, color: "rgba(255,255,255,0.5)",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", px: 3,
              "&:hover": { border: "1px solid rgba(255,255,255,0.2)", backgroundColor: "rgba(255,255,255,0.05)" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleTradeSubmit}
            disabled={tradeLoading || !selectedWallet || !tradeAmount}
            variant="contained"
            sx={{
              fontFamily: "Montserrat", fontWeight: 700, flex: 1, borderRadius: "10px", py: 1.2,
              backgroundColor: tradeType === "buy" ? "rgb(14,203,129)" : "rgb(220,50,50)",
              color: "white",
              boxShadow: tradeType === "buy"
                ? "0 4px 20px rgba(14,203,129,0.35)"
                : "0 4px 20px rgba(220,50,50,0.35)",
              "&:hover": {
                backgroundColor: tradeType === "buy" ? "rgb(11,175,110)" : "rgb(190,30,30)",
              },
              "&:disabled": { opacity: 0.4 },
            }}
          >
            {tradeLoading ? "Processing..." : `Confirm ${tradeType}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Toasts ── */}
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Ripple keyframe */}
      <style>{`
        @keyframes rippleEffect {
          to { transform: scale(4); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default CoinPage;