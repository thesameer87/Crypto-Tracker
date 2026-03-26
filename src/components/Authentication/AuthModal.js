import React, { useState } from "react";
import {
  Modal,
  Fade,
  Box,
  Tabs,
  Tab,
  AppBar,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import Login from "./Login";
import Signup from "./Signup";

// ── makeStyles OUTSIDE component (project rule) ──────────────────────────────
const useStyles = makeStyles(() => ({
  modalBox: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 400,
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    border: "1px solid rgba(255, 215, 0, 0.15)",
    borderRadius: "16px",
    boxShadow:
      "0 25px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,215,0,0.05)",
    backdropFilter: "blur(20px)",
    overflow: "hidden",
    outline: "none",
  },
  appBar: {
    background: "transparent !important",
    boxShadow: "none !important",
    borderBottom: "1px solid rgba(255, 215, 0, 0.1) !important",
  },
  tab: {
    color: "rgba(255,255,255,0.5) !important",
    fontWeight: "600 !important",
    fontSize: "0.95rem !important",
    letterSpacing: "0.08em !important",
    textTransform: "uppercase !important",
    padding: "16px 0 !important",
    transition: "color 0.3s ease !important",
    "&.Mui-selected": {
      color: "gold !important",
    },
  },
  tabIndicator: {
    backgroundColor: "gold !important",
    height: "3px !important",
    borderRadius: "2px 2px 0 0 !important",
  },
  tabPanel: {
    padding: "24px 32px 32px",
  },
}));

// ── TabPanel helper ───────────────────────────────────────────────────────────
function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index} role="tabpanel">
      {value === index && children}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
const AuthModal = ({ open, handleClose }) => {
  const classes = useStyles();
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      closeAfterTransition
      slotProps={{
        backdrop: {
          style: {
            backgroundColor: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(6px)",
          },
        },
      }}
    >
      <Fade in={open} timeout={350}>
        <Box className={classes.modalBox}>
          {/* ── Tab Bar ── */}
          <AppBar position="static" className={classes.appBar}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="fullWidth"
              TabIndicatorProps={{ className: classes.tabIndicator }}
            >
              <Tab label="Login" className={classes.tab} disableRipple />
              <Tab label="Sign Up" className={classes.tab} disableRipple />
            </Tabs>
          </AppBar>

          {/* ── Panels ── */}
          <TabPanel value={activeTab} index={0}>
            <div className={classes.tabPanel}>
              <Login handleClose={handleClose} />
            </div>
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <div className={classes.tabPanel}>
              <Signup handleClose={handleClose} />
            </div>
          </TabPanel>
        </Box>
      </Fade>
    </Modal>
  );
};

export default AuthModal;