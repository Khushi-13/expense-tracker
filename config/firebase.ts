// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import {initializeAuth, getReactNativePersistence} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCAaGm_Q1YUkbKoOwDsW4AAqpl4aYZqv8g",
  authDomain: "expense-tracker-9d591.firebaseapp.com",
  projectId: "expense-tracker-9d591",
  storageBucket: "expense-tracker-9d591.firebasestorage.app",
  messagingSenderId: "690370042519",
  appId: "1:690370042519:web:b386c359b92b710e8ce7d2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app,{
    persistence : getReactNativePersistence(AsyncStorage)
}

);
//db
export const firestore = getFirestore(app);