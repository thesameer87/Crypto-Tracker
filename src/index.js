import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import "react-alice-carousel/lib/alice-carousel.css";
import CryptoContext from "./CryptoContext";

import { ThemeProvider, createTheme } from "@mui/material";
import { StylesProvider } from "@mui/styles"; 

const theme = createTheme();

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <StylesProvider injectFirst>   {/* ✅ ADD THIS */}
        <CryptoContext>
          <App />
        </CryptoContext>
      </StylesProvider>
    </ThemeProvider>
  </React.StrictMode>
);