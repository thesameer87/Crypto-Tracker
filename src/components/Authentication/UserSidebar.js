import React, { useState } from "react";
import {
  Drawer,
  Avatar,
  Box,
  Typography,
  Button,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { CryptoState } from "../../CryptoContext";
import { useNavigate } from "react-router-dom";

// ── makeStyles OUTSIDE component ─────────────────────────────────────────────
const useStyles = makeStyles(() => ({
  drawer: {
    "& .MuiDrawer-paper": {
      width: 340,
      background: "linear-gradient(180deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)",
      borderLeft: "1px solid rgba(255, 215, 0, 0.12)",
      display: "flex",
      flexDirection: "column",
      overflowX: "hidden",
    },
  },

  // ── Profile header ──
  profileSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "36px 24px 24px",
    background:
      "linear-gradient(135deg, rgba(255,215,0,0.06) 0%, transparent 100%)",
    borderBottom: "1px solid rgba(255, 215, 0, 0.1)",
    position: "relative",
  },
  avatar: {
    width: "80px !important",
    height: "80px !important",
    backgroundColor: "gold !important",
    fontSize: "2rem !important",
    fontWeight: "700 !important",
    color: "#1a1a2e !important",
    boxShadow: "0 0 24px rgba(255,215,0,0.35) !important",
    marginBottom: "12px !important",
    border: "3px solid rgba(255,215,0,0.3) !important",
  },
  username: {
    color: "#fff !important",
    fontWeight: "600 !important",
    fontSize: "1.1rem !important",
    letterSpacing: "0.03em !important",
  },
  email: {
    color: "rgba(255,255,255,0.45) !important",
    fontSize: "0.8rem !important",
    marginTop: "2px !important",
  },

  // ── Watchlist ──
  watchlistSection: {
    flex: 1,
    padding: "20px 20px 0",
    overflowY: "auto",
    "&::-webkit-scrollbar": { width: "4px" },
    "&::-webkit-scrollbar-track": { background: "transparent" },
    "&::-webkit-scrollbar-thumb": {
      background: "rgba(255,215,0,0.2)",
      borderRadius: "4px",
    },
  },
  sectionTitle: {
    color: "rgba(255,255,255,0.55) !important",
    fontSize: "0.72rem !important",
    fontWeight: "700 !important",
    letterSpacing: "0.15em !important",
    textTransform: "uppercase",
    marginBottom: "14px !important",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  coinRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 14px",
    marginBottom: "8px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.06)",
    cursor: "pointer",
    transition: "all 0.2s ease",
    "&:hover": {
      background: "rgba(255,215,0,0.07)",
      border: "1px solid rgba(255,215,0,0.2)",
      transform: "translateX(2px)",
    },
  },
  coinLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  coinIcon: {
    width: "34px !important",
    height: "34px !important",
    fontSize: "0.75rem !important",
    background: "linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,215,0,0.05)) !important",
    border: "1px solid rgba(255,215,0,0.2) !important",
    color: "gold !important",
    fontWeight: "700 !important",
  },
  coinName: {
    color: "#fff !important",
    fontWeight: "500 !important",
    fontSize: "0.88rem !important",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  deleteBtn: {
    color: "rgba(255,100,100,0.55) !important",
    padding: "4px !important",
    "&:hover": {
      color: "rgba(255,80,80,0.9) !important",
      background: "rgba(255,0,0,0.08) !important",
    },
  },
  emptyWatchlist: {
    textAlign: "center",
    padding: "40px 20px",
    color: "rgba(255,255,255,0.25) !important",
  },
  emptyIcon: {
    fontSize: "2.5rem !important",
    marginBottom: "8px",
    display: "block",
    opacity: 0.3,
  },

  // ── Footer ──
  footer: {
    padding: "20px",
    borderTop: "1px solid rgba(255, 215, 0, 0.08)",
  },
  logoutBtn: {
    width: "100% !important",
    padding: "12px !important",
    background: "rgba(255,215,0,0.06) !important",
    border: "1px solid rgba(255,215,0,0.18) !important",
    color: "gold !important",
    borderRadius: "10px !important",
    fontWeight: "600 !important",
    fontSize: "0.88rem !important",
    letterSpacing: "0.08em !important",
    textTransform: "uppercase !important",
    gap: "8px !important",
    transition: "all 0.25s ease !important",
    "&:hover": {
      background: "rgba(255,215,0,0.14) !important",
      border: "1px solid rgba(255,215,0,0.4) !important",
      boxShadow: "0 0 20px rgba(255,215,0,0.12) !important",
    },
  },
}));

// ── Component ─────────────────────────────────────────────────────────────────
const UserSidebar = ({ open, onClose }) => {
  const classes = useStyles();
  const navigate = useNavigate();
  const { user, watchlist, setAlert, currency } = CryptoState();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onClose();
      setAlert({
        open: true,
        message: "Logged out successfully. See you soon! 👋",
        type: "success",
      });
    } catch (error) {
      setAlert({
        open: true,
        message: error.message,
        type: "error",
      });
    }
  };

  const removeFromWatchlist = async (coin) => {
    const coinRef = doc(db, "watchlist", user.uid);
    try {
      await setDoc(
        coinRef,
        {
          coins: watchlist.filter((item) => item !== coin.id),
        },
        { merge: true }
      );
      setAlert({
        open: true,
        message: `${coin.name} removed from watchlist`,
        type: "success",
      });
    } catch (error) {
      setAlert({
        open: true,
        message: error.message,
        type: "error",
      });
    }
  };

  const handleCoinClick = (coinId) => {
    navigate(`/coins/${coinId}`);
    onClose();
  };

  const getInitial = () => {
    if (!user) return "?";
    return (user.displayName || user.email || "U")[0].toUpperCase();
  };

  const getDisplayName = () => {
    if (!user) return "";
    return user.displayName || user.email?.split("@")[0] || "Trader";
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      className={classes.drawer}
    >
      {/* ── Profile Section ── */}
      <Box className={classes.profileSection}>
        <Avatar className={classes.avatar}>{getInitial()}</Avatar>
        <Typography className={classes.username}>{getDisplayName()}</Typography>
        <Typography className={classes.email}>{user?.email}</Typography>
      </Box>

      {/* ── Watchlist ── */}
      <Box className={classes.watchlistSection}>
        <Typography className={classes.sectionTitle}>
          <TrendingUpIcon sx={{ fontSize: "0.9rem" }} />
          Watchlist ({watchlist?.length || 0})
        </Typography>

        {watchlist && watchlist.length > 0 ? (
          watchlist.map((coinId) => {
            const coin = { id: coinId, name: coinId };
            return (
              <Box
                key={coinId}
                className={classes.coinRow}
                onClick={() => handleCoinClick(coinId)}
              >
                <Box className={classes.coinLeft}>
                  <Avatar className={classes.coinIcon}>
                    {coinId[0]?.toUpperCase()}
                  </Avatar>
                  <Typography className={classes.coinName}>{coinId}</Typography>
                </Box>
                <Tooltip title="Remove from watchlist">
                  <IconButton
                    size="small"
                    className={classes.deleteBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromWatchlist(coin);
                    }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })
        ) : (
          <Box className={classes.emptyWatchlist}>
            <TrendingUpIcon className={classes.emptyIcon} sx={{ fontSize: "2.5rem", display: "block", margin: "0 auto 8px", opacity: 0.3 }} />
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.25)", fontSize: "0.85rem" }}>
              No coins in watchlist yet.
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.15)", fontSize: "0.75rem", marginTop: "4px" }}>
              Click ★ on any coin to add it.
            </Typography>
          </Box>
        )}
      </Box>

      {/* ── Footer / Logout ── */}
      <Box className={classes.footer}>
        <Button
          className={classes.logoutBtn}
          onClick={handleLogout}
          startIcon={<LogoutIcon />}
          disableRipple
        >
          Logout
        </Button>
      </Box>
    </Drawer>
  );
};

export default UserSidebar;