import { styled } from "@mui/material/styles";
import Homepage from "./Pages/HomePage";
import "./App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import CoinPage from "./Pages/CoinPage";
import NotFound from "./Pages/NotFound";
import Header from "./components/Header";
import BackToTop from "./components/BackToTop";
import Alert from "./components/Alert"; // ← new
import { useEffect, useRef } from "react";

const AppDiv = styled("div")({
  backgroundColor: "#14161a",
  color: "white",
  minHeight: "100vh",
  fontFamily: "Montserrat, sans-serif",
});

// Page transition wrapper
function AnimatedRoutes() {
  const location = useLocation();
  const prevLocation = useRef(location.pathname);
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Fade out old page
    el.style.opacity = "0";
    el.style.transform = "translateY(14px)";
    el.style.transition = "none";

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = "opacity 350ms ease, transform 350ms ease";
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
      });
    });

    prevLocation.current = location.pathname;
    return () => cancelAnimationFrame(raf);
  }, [location.pathname]);

  // Set page title per route
  useEffect(() => {
    const path = location.pathname;
    if (path === "/") {
      document.title = "Crypto Tracker — Live Prices & Market Data";
    } else if (path.startsWith("/coins/")) {
      const id = path.split("/coins/")[1];
      const formatted = id.charAt(0).toUpperCase() + id.slice(1);
      document.title = `${formatted} — Crypto Tracker`;
    } else {
      document.title = "404 — Crypto Tracker";
    }
  }, [location.pathname]);

  return (
    <div
      ref={containerRef}
      style={{ opacity: 1, transform: "translateY(0)" }}
    >
      <Routes location={location}>
        <Route path="/" element={<Homepage />} />
        <Route path="/coins/:id" element={<CoinPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppDiv>
        <Header />
        <AnimatedRoutes />
        <BackToTop />
        <Alert /> {/* ← renders toast notifications globally */}
      </AppDiv>
    </BrowserRouter>
  );
}

export default App;