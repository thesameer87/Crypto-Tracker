import { useState, useEffect } from "react";
import {
  Paper, Typography, Button, CircularProgress,
  Box, List, ListItem, ListItemText, Divider, Alert, // ✅ added Alert
} from "@mui/material";
import { AccountBalanceWallet, Delete } from "@mui/icons-material";
import { styled } from "@mui/system";
import { CryptoState } from "../CryptoContext";
import { walletApi } from "../config/walletApi";

const WalletContainer = styled(Paper)({
  padding: 20,
  width: 350,
  backgroundColor: "#16171a",
  maxHeight: 500,
  overflow: "auto",
  "&::-webkit-scrollbar": { width: "8px" },
  "&::-webkit-scrollbar-track": { background: "#16171a" },
  "&::-webkit-scrollbar-thumb": { background: "gold", borderRadius: "4px" },
});

const Wallet = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [wallet, setWallet] = useState(null);
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const { symbol } = CryptoState();

  const createNewWallet = async () => {
    try {
      setLoading(true);
      setError(""); // ✅ clear previous error
      const response = await walletApi.createWallet();
      setWallet(response.wallet);
      fetchWallets();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchWallets = async () => {
    try {
      setLoading(true);
      setError(""); // ✅ clear previous error
      const response = await walletApi.getAllWallets();
      const walletsWithBalance = response.map((wallet) => ({
        ...wallet,
        usd_balance: {
          balance_eth: wallet.balances.ethereum.balance_eth,
          balance_usd: wallet.balances.ethereum.balance_usd,
        },
      }));
      setWallets(walletsWithBalance);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIXED — use walletApi instead of hardcoded double /transactions URL
  const fetchTransactions = async (walletAddress) => {
    try {
      setLoadingTransactions(true);
      const data = await walletApi.getTransactionHistory(walletAddress);
      if (data.status === "success") {
        setTransactions(data.transactions.recent_transactions || []);
      }
    } catch (err) {
      setError("Failed to fetch transactions");
    } finally {
      setLoadingTransactions(false);
    }
  };

  const selectWallet = (selectedWallet) => {
    setWallet(selectedWallet);
    localStorage.setItem("wallet", JSON.stringify(selectedWallet));
    fetchTransactions(selectedWallet.address);
  };

  const deleteWallet = async (availableWallet, event) => {
    event.stopPropagation();
    try {
      setLoading(true);
      await walletApi.deleteWallet(availableWallet.address, availableWallet.private_key);
      if (wallet?.address === availableWallet.address) {
        setWallet(null);
        localStorage.removeItem("wallet");
      }
      await fetchWallets();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedWallet = localStorage.getItem("wallet");
    if (storedWallet) setWallet(JSON.parse(storedWallet));
    fetchWallets();
  }, []);

  return (
    <WalletContainer>
      <Box sx={{ textAlign: "center", mb: 2 }}>
        <AccountBalanceWallet sx={{ color: "gold", fontSize: 40 }} />
        <Typography sx={{ color: "darkgrey", fontSize: "0.8rem" }}>
          Selected Wallet
        </Typography>

        {loading ? (
          <CircularProgress sx={{ color: "gold" }} />
        ) : wallet ? (
          <Typography sx={{ color: "gold", fontSize: "2rem" }}>
            {symbol}{(wallet?.usd_balance?.balance_usd || 0).toFixed(2)}
          </Typography>
        ) : (
          <Typography>No wallet selected</Typography>
        )}
      </Box>

      {/* ✅ FIXED — error now shows on screen */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, backgroundColor: "rgba(255,0,0,0.1)", color: "red" }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      <Button
        variant="outlined"
        onClick={createNewWallet}
        fullWidth
        disabled={loading}
        sx={{
          color: "gold",
          borderColor: "gold",
          "&:hover": { backgroundColor: "rgba(255,215,0,0.1)" },
        }}
      >
        {loading ? "Creating..." : "Create New Wallet"}
      </Button>

      <Divider sx={{ my: 2, backgroundColor: "rgba(255,215,0,0.3)" }} />

      <List>
        {wallets.map((w) => (
          <ListItem
            key={w.address}
            onClick={() => selectWallet(w)}
            sx={{
              "&:hover": { backgroundColor: "rgba(255,215,0,0.1)", cursor: "pointer" },
            }}
          >
            <ListItemText
              primary={`${symbol}${w.usd_balance?.balance_usd.toFixed(2)}`}
              secondary={`${w.address.slice(0, 6)}...${w.address.slice(-4)}`}
            />
            <Delete sx={{ color: "red" }} onClick={(e) => deleteWallet(w, e)} />
          </ListItem>
        ))}
      </List>
    </WalletContainer>
  );
};

export default Wallet;