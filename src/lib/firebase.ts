import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCATESAfXKWr_BapFlkWt8WKF5L9Sopdpw",
  authDomain: "portfolio-6e403.firebaseapp.com",
  databaseURL: "https://portfolio-6e403-default-rtdb.firebaseio.com",
  projectId: "portfolio-6e403",
  storageBucket: "portfolio-6e403.firebasestorage.app",
  messagingSenderId: "352601440630",
  appId: "1:352601440630:web:bae83cf1d8a66933f47a57",
  measurementId: "G-TZ6T5Z82DP"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
if (typeof window !== "undefined") getAnalytics(app);

export const auth = getAuth(app);
export const db = getDatabase(app);

export async function ensureUser() {
  await auth.authStateReady();
  return auth.currentUser ?? (await signInAnonymously(auth)).user;
}