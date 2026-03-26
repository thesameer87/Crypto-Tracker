import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";              // ← NEW
import firebaseConfig from "./config/firebaseConfig";

// Initialize Firebase app (safe to call multiple times — Firebase handles deduplication)
const app = initializeApp(firebaseConfig);

// Auth instance — used in Login, Signup, UserSidebar, CryptoContext
const auth = getAuth(app);

// Google OAuth provider — configured for popup sign-in
const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: "select_account", // Always show account picker, even if already signed in
});

// Firestore instance — used for watchlist (Phase 2)            // ← NEW
const db = getFirestore(app);                                   // ← NEW

export { auth, provider, db };                                  // ← added db
export default app;