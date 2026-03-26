import { useEffect, useState, useRef, useCallback } from "react";
import Pagination from "@mui/material/Pagination";
import {
  Container, createTheme, TableCell,
  ThemeProvider, Typography, TextField, TableBody,
  TableRow, TableHead, TableContainer, Table, Paper,
} from "@mui/material";
import axios from "axios";
import { CoinList } from "../config/api";
import { useNavigate } from "react-router-dom";
import { CryptoState } from "../CryptoContext";
import WatchlistButton from "./Authentication/WatchlistButton.js"; // ← NEW

export function numberWithCommas(x) {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

const darkTheme = createTheme({
  palette: { primary: { main: "#fff" }, mode: "dark" },
});

// ── Skeleton Row ──
function SkeletonRow() {
  return (
    <TableRow sx={{ backgroundColor: "#16171a" }}>
      {[1, 2, 3, 4].map((i) => (
        <TableCell key={i} align={i === 1 ? "left" : "right"} sx={{ border: "none", py: 1.5 }}>
          {i === 1 ? (
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div className="skeleton" style={{ width: 46, height: 46, borderRadius: "50%", flexShrink: 0 }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div className="skeleton" style={{ width: 60, height: 14 }} />
                <div className="skeleton" style={{ width: 90, height: 11 }} />
              </div>
            </div>
          ) : (
            <div className="skeleton" style={{ width: i === 4 ? 100 : 70, height: 14, marginLeft: "auto" }} />
          )}
        </TableCell>
      ))}
      {/* ← NEW: skeleton cell for star column */}
      <TableCell sx={{ border: "none", py: 1.5, width: 48 }} />
    </TableRow>
  );
}

// ── Empty State ──
function EmptyState({ query }) {
  return (
    <TableRow>
      <TableCell colSpan={5} sx={{ border: "none", py: 6 }}> {/* ← 4→5 for new column */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          textAlign: "center",
        }}>
          <div style={{
            fontSize: 56,
            filter: "grayscale(1)",
            opacity: 0.4,
            animation: "pulse 3s ease-in-out infinite",
          }}>🪙</div>
          <Typography sx={{
            fontFamily: "Montserrat",
            fontWeight: 700,
            fontSize: "1.1rem",
            color: "rgba(255,255,255,0.5)",
          }}>
            No results for "{query}"
          </Typography>
          <Typography sx={{
            fontFamily: "Montserrat",
            fontSize: "0.82rem",
            color: "rgba(255,255,255,0.25)",
            maxWidth: 300,
          }}>
            Try searching by coin name or ticker symbol (e.g. "BTC", "Ethereum")
          </Typography>
          <div style={{
            marginTop: 8,
            padding: "8px 20px",
            borderRadius: 20,
            border: "1px solid rgba(255,215,0,0.2)",
            color: "rgba(255,215,0,0.5)",
            fontFamily: "Montserrat",
            fontSize: "0.75rem",
            letterSpacing: "0.06em",
          }}>
            100+ coins available
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}

// ── Animated Table Row ──
function AnimatedRow({ row, symbol, navigate, delay }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const profit = row.price_change_percentage_24h > 0;

  return (
    <TableRow
      ref={ref}
      onClick={() => navigate(`/coins/${row.id}`)}
      key={row.name}
      sx={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.45s ease ${delay}ms, transform 0.45s ease ${delay}ms`,
        backgroundColor: "#16171a",
        cursor: "pointer",
        "&:hover": {
          backgroundColor: "rgba(255,215,0,0.04)",
          "& td": { borderColor: "rgba(255,215,0,0.1)" },
        },
        "& td": {
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          transition: "border-color 0.2s",
        },
      }}
    >
      <TableCell component="th" scope="row" sx={{ py: 2 }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <div style={{
              position: "absolute", inset: -3, borderRadius: "50%",
              background: profit
                ? "radial-gradient(circle, rgba(14,203,129,0.18) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(255,80,80,0.18) 0%, transparent 70%)",
            }} />
            <img src={row?.image} alt={row.name} height="46"
              style={{ borderRadius: "50%", position: "relative", zIndex: 1, display: "block" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{
              textTransform: "uppercase",
              fontSize: 15,
              fontWeight: 700,
              fontFamily: "Montserrat",
              letterSpacing: "0.05em",
              color: "rgba(255,255,255,0.95)",
            }}>{row.symbol}</span>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, fontFamily: "Montserrat" }}>
              {row.name}
            </span>
          </div>
        </div>
      </TableCell>

      <TableCell align="right" sx={{
        fontFamily: "Montserrat", fontWeight: 600, fontSize: "0.9rem",
        color: "rgba(255,255,255,0.85)",
      }}>
        {symbol} {numberWithCommas(row.current_price.toFixed(2))}
      </TableCell>

      <TableCell align="right">
        <span style={{
          display: "inline-block",
          padding: "3px 10px",
          borderRadius: 6,
          fontSize: "0.82rem",
          fontWeight: 700,
          fontFamily: "Montserrat",
          backgroundColor: profit ? "rgba(14,203,129,0.12)" : "rgba(255,80,80,0.12)",
          color: profit ? "rgb(14,203,129)" : "rgb(255,80,80)",
          border: `1px solid ${profit ? "rgba(14,203,129,0.25)" : "rgba(255,80,80,0.25)"}`,
        }}>
          {profit ? "▲" : "▼"} {profit && "+"}{row.price_change_percentage_24h.toFixed(2)}%
        </span>
      </TableCell>

      <TableCell align="right" sx={{
        fontFamily: "Montserrat", fontSize: "0.85rem", color: "rgba(255,255,255,0.6)",
      }}>
        {symbol} {numberWithCommas(row.market_cap.toString().slice(0, -6))}M
      </TableCell>

      {/* ── NEW: Watchlist star cell ── */}
      <TableCell align="center" sx={{ width: 48, px: 0.5 }}>
        <WatchlistButton coinId={row.id} size="small" />
      </TableCell>
      {/* ── END NEW ── */}

    </TableRow>
  );
}

export default function CoinsTable() {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { currency, symbol } = CryptoState();
  const navigate = useNavigate();

  const fetchCoins = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(CoinList(currency));
      setCoins(data);
    } catch (error) {
      console.error("Error fetching coins:", error);
    }
    setLoading(false);
  }, [currency]);

  useEffect(() => { fetchCoins(); }, [fetchCoins]);

  const filtered = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const paginated = filtered.slice((page - 1) * 10, (page - 1) * 10 + 10);

  return (
    <ThemeProvider theme={darkTheme}>
      <Container style={{ textAlign: "center", paddingBottom: 60 }}>

        {/* Section heading */}
        <div style={{ margin: "40px 0 24px", textAlign: "center" }}>
          <Typography variant="h4" sx={{
            fontFamily: "Montserrat",
            fontWeight: 800,
            background: "linear-gradient(135deg, #ffffff 30%, #ffd700 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            mb: 1,
          }}>
            Cryptocurrency Prices by Market Cap
          </Typography>
          <Typography sx={{
            color: "rgba(255,255,255,0.35)",
            fontFamily: "Montserrat",
            fontSize: "0.85rem",
            letterSpacing: "0.04em",
          }}>
            Real-time prices from global markets
          </Typography>
        </div>

        {/* Search */}
        <TextField
          label="Search by name or ticker..."
          variant="outlined"
          style={{ marginBottom: 20, width: "100%" }}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "12px",
              fontFamily: "Montserrat",
              "& fieldset": { borderColor: "rgba(255,215,0,0.25)" },
              "&:hover fieldset": { borderColor: "rgba(255,215,0,0.5)" },
              "&.Mui-focused fieldset": { borderColor: "gold" },
            },
            "& .MuiInputLabel-root": { fontFamily: "Montserrat" },
            "& .MuiInputLabel-root.Mui-focused": { color: "gold" },
          }}
        />

        {/* Table */}
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: "16px",
            overflow: "hidden",
            border: "1px solid rgba(255,215,0,0.12)",
            background: "rgba(22, 23, 26, 0.9)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
          }}
        >
          <Table aria-label="crypto table">
            <TableHead>
              <TableRow sx={{
                background: "linear-gradient(90deg, #c8a800 0%, #ffd700 40%, #ffaa00 100%)",
              }}>
                {/* ← "Coin","Price","24h Change","Market Cap" unchanged, ⭐ added */}
                {["Coin", "Price", "24h Change", "Market Cap", "⭐"].map((head) => (
                  <TableCell
                    key={head}
                    align={head === "Coin" ? "left" : "center"}
                    sx={{
                      color: "rgba(0,0,0,0.85)",
                      fontWeight: 800,
                      fontFamily: "Montserrat",
                      fontSize: head === "⭐" ? "1rem" : "0.78rem",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      border: "none",
                      py: 2,
                      width: head === "⭐" ? 48 : "auto",
                      // keep original right-align for data columns
                      ...(["Price", "24h Change", "Market Cap"].includes(head) && { textAlign: "right" }),
                    }}
                  >
                    {head}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading
                ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
                : paginated.length === 0 && search
                  ? <EmptyState query={search} />
                  : paginated.map((row, i) => (
                    <AnimatedRow
                      key={row.id}
                      row={row}
                      symbol={symbol}
                      navigate={navigate}
                      delay={i * 40}
                    />
                  ))
              }
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <Pagination
          count={Math.ceil(filtered.length / 10)}
          page={page}
          style={{ padding: 20, width: "100%", display: "flex", justifyContent: "center" }}
          sx={{
            "& .MuiPaginationItem-root": {
              color: "rgba(255,255,255,0.5)",
              fontFamily: "Montserrat",
              borderColor: "rgba(255,215,0,0.2)",
              "&.Mui-selected": {
                backgroundColor: "rgba(255,215,0,0.15)",
                color: "gold",
                border: "1px solid rgba(255,215,0,0.4)",
              },
              "&:hover": { backgroundColor: "rgba(255,215,0,0.08)", color: "gold" },
            },
          }}
          onChange={(_, value) => {
            setPage(value);
            window.scrollTo({ top: 450, behavior: "smooth" });
          }}
        />
      </Container>
    </ThemeProvider>
  );
}