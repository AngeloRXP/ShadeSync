// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// COLE AQUI AS SUAS CREDENCIAIS DO FIREBASE CONSOLE!
const firebaseConfig = {
  apiKey: "AIzaSyBh5v8yZFLdh1KP8N_ZrnyfQa7qCelu4ig",
  authDomain: "leakguard-51b87.firebaseapp.com",
  projectId: "leakguard-51b87",
  storageBucket: "leakguard-51b87.firebasestorage.app",
  messagingSenderId: "981177291948",
  appId: "1:981177291948:web:14cd076ffb058130bb7b09"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;