import {
  Container, MenuItem, Select,
  Toolbar, Typography, Button, Popover, Drawer, List, ListItem,
  Avatar,                                          // ← NEW import
} from "@mui/material";
import MuiAppBar from "@mui/material/AppBar";
import { createTheme, ThemeProvider, styled } from "@mui/material/styles";
import { useNavigate, useLocation } from "react-router-dom";
import { CryptoState } from "../CryptoContext";
import { useState, useEffect } from "react";
import Wallet from "./Wallet";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import AuthModal from "./Authentication/AuthModal";   // ← NEW import
import UserSidebar from "./Authentication/UserSidebar"; // ← NEW import

const AppBar = styled(MuiAppBar)({
  backgroundColor: "rgba(20, 22, 26, 0.85)",
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  borderBottom: "1px solid rgba(255,215,0,0.18)",
  boxShadow: "0 4px 30px rgba(0,0,0,0.6)",
});

const Logo = styled(Typography)({
  flex: 1,
  color: "gold",
  fontFamily: "Montserrat",
  fontWeight: 800,
  cursor: "pointer",
  fontSize: "1.35rem",
  letterSpacing: "0.04em",
  background: "linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
  transition: "filter 0.2s ease",
  "&:hover": { filter: "brightness(1.2)" },
});

const WalletButton = styled(Button)({
  color: "gold",
  fontFamily: "Montserrat",
  fontWeight: 700,
  marginRight: 12,
  border: "1px solid rgba(255,215,0,0.5)",
  borderRadius: "8px",
  padding: "6px 20px",
  fontSize: "0.8rem",
  letterSpacing: "0.05em",
  transition: "all 0.2s ease",
  "&:hover": {
    backgroundColor: "gold",
    color: "black",
    boxShadow: "0 0 20px rgba(255,215,0,0.4)",
  },
});

// ── NEW: LoginButton — mirrors WalletButton style exactly ────────────────────
const LoginButton = styled(Button)({
  color: "gold",
  fontFamily: "Montserrat",
  fontWeight: 700,
  border: "1px solid rgba(255,215,0,0.5)",
  borderRadius: "8px",
  padding: "6px 20px",
  fontSize: "0.8rem",
  letterSpacing: "0.05em",
  transition: "all 0.2s ease",
  "&:hover": {
    backgroundColor: "gold",
    color: "black",
    boxShadow: "0 0 20px rgba(255,215,0,0.4)",
  },
});

const darkTheme = createTheme({
  palette: { primary: { main: "#fff" }, mode: "dark" },
});

function Header() {
  const { currency, setCurrency, user } = CryptoState(); // ← added: user
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false); // ← NEW
  const [sidebarOpen, setSidebarOpen] = useState(false);     // ← NEW
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleWalletClick = (e) => setAnchorEl(e.currentTarget);
  const handleWalletClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);

  const isHome = location.pathname === "/";

  // ── NEW: get first letter of logged-in user ──────────────────────────────
  const getInitial = () =>
    user ? (user.displayName || user.email || "U")[0].toUpperCase() : "?";

  return (
    <ThemeProvider theme={darkTheme}>
      <AppBar
        position="sticky"
        top={0}
        sx={{
          zIndex: 1200,
          boxShadow: scrolled
            ? "0 4px 30px rgba(0,0,0,0.7), 0 0 40px rgba(255,215,0,0.05)"
            : "0 4px 30px rgba(0,0,0,0.6)",
          transition: "box-shadow 0.3s ease",
        }}
      >
        <Container>
          <Toolbar sx={{ padding: "4px 0" }}>
            {/* Logo */}
            <Logo onClick={() => navigate("/")} variant="h6">
              ⬡ Crypto Tracker
            </Logo>

            {/* Desktop nav */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div className="desktop-nav" style={{
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <WalletButton variant="outlined" onClick={handleWalletClick}>
                  💼 Wallet
                </WalletButton>

                <Popover
                  open={open}
                  anchorEl={anchorEl}
                  onClose={handleWalletClose}
                  anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                  transformOrigin={{ vertical: "top", horizontal: "center" }}
                  sx={{ marginTop: "10px" }}
                >
                  <Wallet />
                </Popover>

                <Select
                  variant="outlined"
                  value={currency}
                  size="small"
                  sx={{
                    width: 90,
                    height: 38,
                    color: "gold",
                    fontFamily: "Montserrat",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    border: "1px solid rgba(255,215,0,0.4)",
                    borderRadius: "8px",
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "transparent" },
                    "& .MuiSelect-icon": { color: "gold" },
                    "&:hover": { border: "1px solid gold" },
                  }}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  <MenuItem value="INR">🇮🇳 INR</MenuItem>
                </Select>

                {/* ── NEW: Login button (logged out) / Avatar (logged in) ── */}
                {user ? (
                  <Avatar
                    onClick={() => setSidebarOpen(true)}
                    sx={{
                      width: 38,
                      height: 38,
                      backgroundColor: "gold",
                      color: "#14161a",
                      fontFamily: "Montserrat",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      cursor: "pointer",
                      border: "2px solid rgba(255,215,0,0.4)",
                      boxShadow: "0 0 14px rgba(255,215,0,0.3)",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        transform: "scale(1.08)",
                        boxShadow: "0 0 22px rgba(255,215,0,0.55)",
                      },
                    }}
                  >
                    {getInitial()}
                  </Avatar>
                ) : (
                  <LoginButton
                    variant="outlined"
                    onClick={() => setAuthModalOpen(true)}
                  >
                    Login
                  </LoginButton>
                )}
                {/* ── END NEW ── */}

              </div>

              {/* Hamburger — mobile only */}
              <IconButton
                onClick={() => setMobileOpen(true)}
                sx={{
                  display: { xs: "flex", md: "none" },
                  color: "gold",
                  border: "1px solid rgba(255,215,0,0.3)",
                  borderRadius: "8px",
                  padding: "6px",
                  ml: 1,
                }}
              >
                <MenuIcon />
              </IconButton>
            </div>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{
          sx: {
            width: 260,
            background: "rgba(20, 22, 26, 0.97)",
            backdropFilter: "blur(20px)",
            borderLeft: "1px solid rgba(255,215,0,0.2)",
            padding: "20px",
          },
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <Typography sx={{ color: "gold", fontFamily: "Montserrat", fontWeight: 800, fontSize: "1.1rem" }}>
            ⬡ Menu
          </Typography>
          <IconButton onClick={() => setMobileOpen(false)} sx={{ color: "rgba(255,255,255,0.6)" }}>
            <CloseIcon />
          </IconButton>
        </div>

        <List sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <ListItem disablePadding>
            <Button
              fullWidth
              onClick={() => { navigate("/"); setMobileOpen(false); }}
              sx={{
                justifyContent: "flex-start",
                color: isHome ? "gold" : "rgba(255,255,255,0.7)",
                fontFamily: "Montserrat",
                fontWeight: 600,
                padding: "12px 16px",
                borderRadius: "10px",
                backgroundColor: isHome ? "rgba(255,215,0,0.08)" : "transparent",
                border: isHome ? "1px solid rgba(255,215,0,0.2)" : "1px solid transparent",
                "&:hover": { backgroundColor: "rgba(255,215,0,0.08)", color: "gold" },
              }}
            >
              🏠 Home
            </Button>
          </ListItem>

          <ListItem disablePadding>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => { handleWalletClick({ currentTarget: null }); setMobileOpen(false); }}
              sx={{
                justifyContent: "flex-start",
                color: "gold",
                fontFamily: "Montserrat",
                fontWeight: 600,
                padding: "12px 16px",
                borderRadius: "10px",
                borderColor: "rgba(255,215,0,0.3)",
                "&:hover": { borderColor: "gold", backgroundColor: "rgba(255,215,0,0.08)" },
              }}
            >
              💼 Wallet
            </Button>
          </ListItem>

          {/* Currency selector inside drawer */}
          <ListItem disablePadding>
            <div style={{ width: "100%" }}>
              <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: "0.7rem", mb: 1, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "Montserrat" }}>
                Currency
              </Typography>
              <Select
                fullWidth
                variant="outlined"
                value={currency}
                sx={{
                  color: "gold",
                  fontFamily: "Montserrat",
                  fontWeight: 700,
                  border: "1px solid rgba(255,215,0,0.3)",
                  borderRadius: "10px",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "transparent" },
                  "& .MuiSelect-icon": { color: "gold" },
                }}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <MenuItem value="USD">🇺🇸 USD</MenuItem>
                <MenuItem value="INR">🇮🇳 INR</MenuItem>
              </Select>
            </div>
          </ListItem>

          {/* ── NEW: Login / Profile row in mobile drawer ── */}
          <ListItem disablePadding>
            {user ? (
              <Button
                fullWidth
                onClick={() => { setSidebarOpen(true); setMobileOpen(false); }}
                sx={{
                  justifyContent: "flex-start",
                  color: "gold",
                  fontFamily: "Montserrat",
                  fontWeight: 600,
                  padding: "12px 16px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,215,0,0.3)",
                  gap: "10px",
                  "&:hover": { borderColor: "gold", backgroundColor: "rgba(255,215,0,0.08)" },
                }}
              >
                <Avatar sx={{
                  width: 24, height: 24,
                  backgroundColor: "gold", color: "#14161a",
                  fontSize: "0.75rem", fontWeight: 700,
                }}>
                  {getInitial()}
                </Avatar>
                My Profile
              </Button>
            ) : (
              <Button
                fullWidth
                variant="outlined"
                onClick={() => { setAuthModalOpen(true); setMobileOpen(false); }}
                sx={{
                  justifyContent: "flex-start",
                  color: "gold",
                  fontFamily: "Montserrat",
                  fontWeight: 600,
                  padding: "12px 16px",
                  borderRadius: "10px",
                  borderColor: "rgba(255,215,0,0.3)",
                  "&:hover": { borderColor: "gold", backgroundColor: "rgba(255,215,0,0.08)" },
                }}
              >
                🔐 Login / Sign Up
              </Button>
            )}
          </ListItem>
          {/* ── END NEW ── */}

        </List>

        {/* Footer */}
        <div style={{
          marginTop: "auto",
          paddingTop: 24,
          borderTop: "1px solid rgba(255,215,0,0.1)",
          textAlign: "center",
        }}>
          <Typography sx={{ color: "rgba(255,255,255,0.2)", fontSize: "0.7rem", fontFamily: "Montserrat" }}>
            ⬡ Crypto Tracker v2.0
          </Typography>
        </div>
      </Drawer>

      {/* Hide desktop nav on mobile via inline CSS */}
      <style>{`
        @media (max-width: 899px) {
          .desktop-nav { display: none !important; }
        }
        @media (min-width: 900px) {
          .mobile-hamburger { display: none !important; }
        }
      `}</style>

      {/* ── NEW: Auth Modal + User Sidebar rendered outside AppBar ── */}
      <AuthModal
        open={authModalOpen}
        handleClose={() => setAuthModalOpen(false)}
      />
      <UserSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      {/* ── END NEW ── */}

    </ThemeProvider>
  );
}

export default Header;