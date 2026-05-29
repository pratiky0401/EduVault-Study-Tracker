import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence
} from "firebase/auth";
import { getFirestore } from "firebase/firestore"; 
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyAHF6DFA95uAhptsOViHPb9jJx1SW_FHnY",
  authDomain: "studytracker-d550a.firebaseapp.com",
  projectId: "studytracker-d550a",
  storageBucket: "studytracker-d550a.firebasestorage.app",
  messagingSenderId: "1014209124198",
  appId: "1:1014209124198:web:c66f29e9cd1d34f5925aa7"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);

export default app;