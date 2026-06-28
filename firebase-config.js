// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAprycJJAET-LM-CoOxNQIxn1sfT1qbY4s",
  authDomain: "fulafula-fa56f.firebaseapp.com",
  projectId: "fulafula-fa56f",
  storageBucket: "fulafula-fa56f.firebasestorage.app",
  messagingSenderId: "350726351576",
  appId: "1:350726351576:web:98d74dca8b23636f4a85ad",
  measurementId: "G-LKG7MP766D"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 🔴 ከመስመር ውጭ (Offline) እንዲሰራ ፍቃድ መስጠት
enableIndexedDbPersistence(db).catch((err) => {
    if (err.code == 'failed-precondition') {
        console.log("Multiple tabs open, persistence can only be enabled in one tab at a time.");
    } else if (err.code == 'unimplemented') {
        console.log("The current browser does not support all of the features required to enable persistence");
    }
});

export { db };