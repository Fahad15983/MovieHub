// Firebase Imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAFXEI8z-muB7PXW6B5Mgu-dY7zgj29vak",
  authDomain: "moviehub-41ed3.firebaseapp.com",
  projectId: "moviehub-41ed3",
  storageBucket: "moviehub-41ed3.firebasestorage.app",
  messagingSenderId: "627571511500",
  appId: "1:627571511500:web:f00fefc32d2373256ff269",
  measurementId: "G-FQC1X8T5GJ",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// =====================================
// REGISTER PAGE
// =====================================

const registerBtn = document.getElementById("registerBtn");

if (registerBtn) {
  registerBtn.addEventListener("click", async () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const errorMsg = document.getElementById("errorMsg");

    errorMsg.textContent = "";

    if (password !== confirmPassword) {
      errorMsg.textContent = "Passwords do not match";
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);

      alert("Registration Successful");

      window.location.href = "index.html";
    } catch (error) {
      errorMsg.textContent = error.message;
    }
  });
}

// =====================================
// LOGIN PAGE
// =====================================

const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", async () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const errorMsg = document.getElementById("errorMsg");

    errorMsg.textContent = "";

    try {
      await signInWithEmailAndPassword(auth, email, password);

      alert("Login Successful");

      window.location.href = "index.html";
    } catch (error) {
      errorMsg.textContent = error.message;
    }
  });
}

// =====================================
// GOOGLE LOGIN / REGISTER
// =====================================

const googleBtn = document.getElementById("googleBtn");

if (googleBtn) {
  googleBtn.addEventListener("click", async () => {
    try {
      await signInWithPopup(auth, provider);

      window.location.href = "index.html";
    } catch (error) {
      alert(error.message);
    }
  });
}

// =====================================
// INDEX PAGE USER INFO
// =====================================

const userEmail = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");
const loginLink = document.getElementById("login-btn");

onAuthStateChanged(auth, (user) => {
  if (user) {
    if (userEmail) {
      userEmail.innerHTML = `Welcome, ${user.email}`;
    }

    if (logoutBtn) {
      logoutBtn.classList.remove("hidden");
    }

    if (loginLink) {
      loginLink.classList.add("hidden");
    }
  } else {
    if (userEmail) {
      userEmail.innerHTML = "";
    }

    if (logoutBtn) {
      logoutBtn.classList.add("hidden");
    }

    if (loginLink) {
      loginLink.classList.remove("hidden");
    }
  }
});

// =====================================
// LOGOUT
// =====================================

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);

    alert("Logged Out");

    window.location.href = "login.html";
  });
}
