// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBx1ERl_bpDT70gD_1d6Zj7GB66YbuQ_E8",
  authDomain: "agronomy-16a2d.firebaseapp.com",
  projectId: "agronomy-16a2d",
  storageBucket: "agronomy-16a2d.firebasestorage.app",
  messagingSenderId: "191216164159",
  appId: "1:191216164159:web:e39942f12ebae66563878a",
  measurementId: "G-6R83GZE10F"
};


const app = initializeApp(firebaseConfig);
export const db=getDatabase(app);