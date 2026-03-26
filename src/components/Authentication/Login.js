import { useState } from "react";
import { Box, Button, TextField, Typography, Divider } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, provider } from "../../firebase";
import { CryptoState } from "../../CryptoContext";

// ── Styles (defined outside component per project rules) ─────────────────────

const inputSx = {
  marginBottom: "16px",
  "& label": {
    color: "rgba(255,255,255,0.4)",
    fontFamily: "Montserrat",
    fontSize: "0.85rem",
  },
  "& label.Mui-focused": { color: "gold" },
  "& .MuiOutlinedInput-root": {
    color: "white",
    fontFamily: "Montserrat",
    borderRadius: "10px",
    "& fieldset": { borderColor: "rgba(255,215,0,0.25)" },
    "&:hover fieldset": { borderColor: "rgba(255,215,0,0.5)" },
    "&.Mui-focused fieldset": { borderColor: "gold" },
  },
};

const loginButtonSx = {
  padding: "12px",
  fontFamily: "Montserrat",
  fontWeight: 700,
  fontSize: "0.9rem",
  letterSpacing: "0.06em",
  borderRadius: "10px",
  background: "linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)",
  color: "black",
  transition: "all 0.2s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #ffe033 0%, #ffbb00 100%)",
    boxShadow: "0 0 24px rgba(255,215,0,0.4)",
    transform: "translateY(-1px)",
  },
  "&:disabled": {
    background: "rgba(255,215,0,0.2)",
    color: "rgba(255,255,255,0.3)",
  },
};

const googleButtonSx = {
  padding: "11px",
  fontFamily: "Montserrat",
  fontWeight: 700,
  fontSize: "0.85rem",
  letterSpacing: "0.04em",
  borderRadius: "10px",
  border: "1px solid rgba(255,215,0,0.35)",
  color: "gold",
  transition: "all 0.2s ease",
  "&:hover": {
    border: "1px solid gold",
    backgroundColor: "rgba(255,215,0,0.08)",
    boxShadow: "0 0 16px rgba(255,215,0,0.2)",
    transform: "translateY(-1px)",
  },
};

const dividerSx = {
  my: 2,
  "&::before, &::after": { borderColor: "rgba(255,215,0,0.15)" },
  color: "rgba(255,255,255,0.3)",
  fontFamily: "Montserrat",
  fontSize: "0.75rem",
};

// ── Component ────────────────────────────────────────────────────────────────

const Login = ({ handleClose }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { setAlert } = CryptoState();

  // ── Email / Password login ─────────────────────────────────────────────────
  const handleEmailLogin = async () => {
    if (!email || !password) {
      setAlert({ open: true, message: "Please fill in all fields.", type: "warning" });
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setAlert({ open: true, message: `Welcome back! 🎉`, type: "success" });
      handleClose();
    } catch (error) {
      setAlert({ open: true, message: getFriendlyError(error.code), type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // ── Google popup login ─────────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, provider);
      setAlert({ open: true, message: "Logged in with Google! 🎉", type: "success" });
      handleClose();
    } catch (error) {
      setAlert({ open: true, message: getFriendlyError(error.code), type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // ── Allow Enter key to submit ──────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleEmailLogin();
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", padding: "24px 32px 16px" }}>
      {/* Title */}
      <Typography
        sx={{
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: "1.4rem",
          textAlign: "center",
          mb: 3,
          background: "linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        Welcome Back
      </Typography>

      {/* Email field */}
      <TextField
        label="Email Address"
        type="email"
        variant="outlined"
        fullWidth
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onKeyDown={handleKeyDown}
        sx={inputSx}
      />

      {/* Password field */}
      <TextField
        label="Password"
        type="password"
        variant="outlined"
        fullWidth
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={handleKeyDown}
        sx={inputSx}
      />

      {/* Login button */}
      <Button
        fullWidth
        variant="contained"
        onClick={handleEmailLogin}
        disabled={loading}
        sx={loginButtonSx}
      >
        {loading ? "Signing in..." : "Sign In"}
      </Button>

      {/* Divider */}
      <Divider sx={dividerSx}>OR</Divider>

      {/* Google button */}
      <Button
        fullWidth
        variant="outlined"
        onClick={handleGoogleLogin}
        disabled={loading}
        startIcon={<GoogleIcon />}
        sx={googleButtonSx}
      >
        Continue with Google
      </Button>
    </Box>
  );
};

// ── Firebase error code → friendly message ───────────────────────────────────
const getFriendlyError = (code) => {
  switch (code) {
    case "auth/user-not-found":      return "No account found with this email.";
    case "auth/wrong-password":      return "Incorrect password. Please try again.";
    case "auth/invalid-email":       return "Please enter a valid email address.";
    case "auth/too-many-requests":   return "Too many attempts. Please try again later.";
    case "auth/popup-closed-by-user":return "Google sign-in was cancelled.";
    case "auth/network-request-failed": return "Network error. Check your connection.";
    default:                         return "Something went wrong. Please try again.";
  }
};

export default Login;