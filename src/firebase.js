import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// আপনার দেওয়া Firebase কনফিগারেশন
const firebaseConfig = {
apiKey: "AIzaSyCHLFIitVXkdBN72LgkTFn09J3H3ZZSmV4",
authDomain: "bistarito-ext-auth.firebaseapp.com",
projectId: "bistarito-ext-auth",
storageBucket: "bistarito-ext-auth.firebasestorage.app",
messagingSenderId: "798616228433",
appId: "1:798616228433:web:45c662ad6852e27b959e70",
measurementId: "G-QSVDKEX8C8"
};
// Firebase অ্যাপটি ইনিশিয়ালাইজ করুন
const app = initializeApp(firebaseConfig);
// Firebase অথেন্টিকেশন সার্ভিস এক্সপোর্ট করুন
export const auth = getAuth(app);