import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";

// 🔥 Replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCovzvsAILiY0aYZMV2CODL84KUhlyiAAA",
  authDomain: "crypto-app-cdb9a.firebaseapp.com",
  projectId: "crypto-app-cdb9a",
  storageBucket: "crypto-app-cdb9a.firebasestorage.app",
  messagingSenderId: "278090441542",
  appId: "1:278090441542:web:8d09670b378d8fc0917b47",
  measurementId: "G-RGTMF8CTVF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 🔥 Test function
const testFirestore = async () => {
  try {
    // Add data
    await addDoc(collection(db, "test"), {
      name: "Bitcoin",
      price: 50000,
    });

    console.log("✅ Data added");

    // Read data
    const querySnapshot = await getDocs(collection(db, "test"));

    querySnapshot.forEach((doc) => {
      console.log(doc.id, "=>", doc.data());
    });

  } catch (error) {
    console.error("❌ Error:", error);
  }
};

testFirestore();