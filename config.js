// Nope Run Firebase web-app configuration.
// Firebase web config values identify the project; they are not Admin credentials.
window.CONFIG = {
  apiKey: "AIzaSyAfgK68UIqjywZlraaql2UyMfRlojMsWqQ",
  authDomain: "noperun-7f6bd.firebaseapp.com",
  projectId: "noperun-7f6bd",
  storageBucket: "noperun-7f6bd.firebasestorage.app",
  messagingSenderId: "784998804834",
  appId: "1:784998804834:web:9935432f0a4d2e8a7c103b",
  measurementId: "G-7VHNHN1S7E"
};

// Load Firebase after the existing home-page script has attached its handlers.
// This keeps the current game design and gameplay files unchanged.
document.addEventListener("DOMContentLoaded", () => {
  const script = document.createElement("script");
  script.type = "module";
  script.src = "./firebase-auth.js";
  script.onerror = () => {
    const status = document.getElementById("msg");
    if (status) status.textContent = "Could not load the Firebase account module.";
  };
  document.head.appendChild(script);
}, { once: true });
