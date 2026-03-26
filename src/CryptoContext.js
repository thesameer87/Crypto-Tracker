import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";          // ← NEW
import { auth, db } from "./firebase";                          // ← added db

const Crypto = createContext();

const CryptoContext = ({ children }) => {
  // ── Existing state (unchanged) ──────────────────────────────────────────────
  const [currency, setCurrency] = useState("INR");
  const [symbol, setSymbol] = useState("₹");

  // ── Auth state (unchanged) ──────────────────────────────────────────────────
  const [user, setUser] = useState(null);

  // ── Alert/toast state (unchanged) ───────────────────────────────────────────
  const [alert, setAlert] = useState({
    open: false,
    message: "",
    type: "success",
  });

  // ── NEW: Watchlist state ─────────────────────────────────────────────────────
  const [watchlist, setWatchlist] = useState([]);

  // ── Existing effect (unchanged) ─────────────────────────────────────────────
  useEffect(() => {
    if (currency === "INR") setSymbol("₹");
    else if (currency === "USD") setSymbol("$");
  }, [currency]);

  // ── Auth listener (unchanged) ────────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // ── NEW: Firestore watchlist real-time listener ──────────────────────────────
  // Fires whenever the user's watchlist document changes in Firestore.
  // Automatically clears watchlist on logout (user === null).
  useEffect(() => {
    if (!user) {
      setWatchlist([]);   // clear on logout
      return;
    }

    const coinRef = doc(db, "watchlist", user.uid);

    // onSnapshot gives us real-time updates — no manual refresh needed
    const unsubscribe = onSnapshot(coinRef, (snapshot) => {
      if (snapshot.exists()) {
        setWatchlist(snapshot.data().coins || []);
      } else {
        setWatchlist([]);
      }
    });

    return () => unsubscribe(); // cleanup on logout or unmount
  }, [user]);

  return (
    <Crypto.Provider
      value={{
        // Existing
        currency,
        setCurrency,
        symbol,
        // Auth
        user,
        // Alert
        alert,
        setAlert,
        // NEW: Watchlist
        watchlist,
      }}
    >
      {children}
    </Crypto.Provider>
  );
};

export default CryptoContext;

export const CryptoState = () => {
  return useContext(Crypto);
};