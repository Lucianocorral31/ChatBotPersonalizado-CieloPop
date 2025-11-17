
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDxsm6fOlptwF9n_biNpkZLYhmt93GNzfE",
  authDomain: "cielopop-66909.firebaseapp.com",
  projectId: "cielopop-66909",
  storageBucket: "cielopop-66909.firebasestorage.app",
  messagingSenderId: "285791064924",
  appId: "1:285791064924:web:99999997ebab5b11a6e799"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
