import { useState } from "react";
import { IconButton, Tooltip, CircularProgress } from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { CryptoState } from "../../CryptoContext";

/**
 * WatchlistButton
 *
 * Drop-in star button for any coin row or coin page.
 *
 * Props:
 *   coinId  (string)  — e.g. "bitcoin"
 *   size    (string)  — "small" | "medium" | "large"  (default: "small")
 *
 * Usage in CoinsTable row:
 *   <WatchlistButton coinId={row.id} />
 *
 * Usage in CoinPage header:
 *   <WatchlistButton coinId={coin?.id} size="medium" />
 */
const WatchlistButton = ({ coinId, size = "small" }) => {
  const { user, watchlist, setAlert } = CryptoState();
  const [loading, setLoading] = useState(false);

  const isWatched = watchlist?.includes(coinId);

  const handleToggle = async (e) => {
    // Prevent row-click navigation in CoinsTable
    e.stopPropagation();

    if (!user) {
      setAlert({
        open: true,
        message: "Please login to manage your watchlist!",
        type: "warning",
      });
      return;
    }

    setLoading(true);
    const coinRef = doc(db, "watchlist", user.uid);

    try {
      if (isWatched) {
        // Remove from watchlist
        await setDoc(
          coinRef,
          { coins: watchlist.filter((id) => id !== coinId) },
          { merge: true }
        );
        setAlert({
          open: true,
          message: `${coinId} removed from watchlist`,
          type: "success",
        });
      } else {
        // Add to watchlist
        await setDoc(
          coinRef,
          { coins: [...(watchlist || []), coinId] },
          { merge: true }
        );
        setAlert({
          open: true,
          message: `${coinId} added to watchlist! ⭐`,
          type: "success",
        });
      }
    } catch (error) {
      setAlert({
        open: true,
        message: error.message,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Tooltip
      title={
        !user
          ? "Login to add to watchlist"
          : isWatched
          ? "Remove from watchlist"
          : "Add to watchlist"
      }
      arrow
    >
      <span> {/* span wrapper needed for Tooltip when button may be disabled */}
        <IconButton
          onClick={handleToggle}
          size={size}
          disabled={loading}
          sx={{
            color: isWatched ? "gold" : "rgba(255,255,255,0.3)",
            padding: size === "medium" ? "8px" : "4px",
            transition: "all 0.2s ease",
            "&:hover": {
              color: isWatched ? "#ffb300" : "rgba(255,215,0,0.7)",
              background: "rgba(255,215,0,0.08)",
              transform: "scale(1.15)",
            },
            "&.Mui-disabled": {
              color: "rgba(255,215,0,0.3)",
            },
          }}
        >
          {loading ? (
            <CircularProgress size={size === "medium" ? 20 : 14} sx={{ color: "gold" }} />
          ) : isWatched ? (
            <StarIcon fontSize={size} />
          ) : (
            <StarBorderIcon fontSize={size} />
          )}
        </IconButton>
      </span>
    </Tooltip>
  );
};

export default WatchlistButton;