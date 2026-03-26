import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";

// 🔥 Replace with your Firebase config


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
