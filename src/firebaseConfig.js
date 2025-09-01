import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAu2kVpCniOoi6jaIJeRCBJSmOtr8F1GrI",
  authDomain: "inscripciones-semiologia.firebaseapp.com",
  projectId: "inscripciones-semiologia",
  storageBucket: "inscripciones-semiologia.firebasestorage.app",
  messagingSenderId: "998748364862",
  appId: "1:998748364862:web:a37b08f61283f65592b16f",
  measurementId: "G-BXVB4KZ0ME"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);