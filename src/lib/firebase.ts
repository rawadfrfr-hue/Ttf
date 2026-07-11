import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDdOlFojXzAgbpaG-IUvSumtYe3Y1EdKqI",
  authDomain: "zetta-cloud-79576.firebaseapp.com",
  databaseURL: "https://zetta-cloud-79576-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "zetta-cloud-79576",
  storageBucket: "zetta-cloud-79576.firebasestorage.app",
  messagingSenderId: "1550730436",
  appId: "1:1550730436:web:b0d748b19f918fed907591",
  measurementId: "G-025MSDSC2P"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
