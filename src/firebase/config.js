import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDcCujSvJeOKJt678pJBr_C3Z4G8uSQf_4",
  authDomain: "vue-firebase-12d4f.firebaseapp.com",
  projectId: "vue-firebase-12d4f",
  storageBucket: "vue-firebase-12d4f.firebasestorage.app",
  messagingSenderId: "911508828283",
  appId: "1:911508828283:web:5565190b3905ac9a08f2de",
  measurementId: "G-4RERP2YC5N"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };