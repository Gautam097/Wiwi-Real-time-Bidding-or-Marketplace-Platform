// ----------------->>>> it is for web apps -------------------------->>>
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBlQ7IO3J1sdxgcRkTZ6eihSmm03tK5Voo",
  authDomain: "wiwi-dcab8.firebaseapp.com",
  projectId: "wiwi-dcab8",
  storageBucket: "wiwi-dcab8.appspot.com",
  messagingSenderId: "396551118123",
  appId: "1:396551118123:web:d3d5acdd9b003b6c28b96e",
  measurementId: "G-17NLC79GJ0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);