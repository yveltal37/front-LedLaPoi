import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBeIJl6I6ILQ6CAuypLWJLiMATVBwOaPLQ",
  authDomain: "ledlapoi-db.firebaseapp.com",
  projectId: "ledlapoi-db",
  storageBucket: "ledlapoi-db.firebasestorage.app",
  messagingSenderId: "873703420259",
  appId: "1:873703420259:web:6c846b4b2d381f090c2356",
  measurementId: "G-GNPVXXTQ3M"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);