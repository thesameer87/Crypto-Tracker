import { Snackbar } from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import { CryptoState } from "../CryptoContext";

const Alert = () => {
  const { alert, setAlert } = CryptoState();

  const handleClose = (event, reason) => {
    // Don't close if user clicks away — only on timeout or close button
    if (reason === "clickaway") return;

    setAlert((prev) => ({ ...prev, open: false }));
  };

  return (
    <Snackbar
      open={alert.open}
      autoHideDuration={3000}
      onClose={handleClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <MuiAlert
        onClose={handleClose}
        elevation={6}
        variant="filled"
        severity={alert.type} // "success" | "error" | "info" | "warning"
        sx={{ width: "100%" }}
      >
        {alert.message}
      </MuiAlert>
    </Snackbar>
  );
};

export default Alert;