import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

// ব্যবহারকারীর লগইন অবস্থা ট্র্যাক করার জন্য
let userLoggedIn = false;

onAuthStateChanged(auth, (user) => {
  if (user) {
    userLoggedIn = true;
    console.log("User is logged in.");
  } else {
    userLoggedIn = false;
    console.log("User is logged out.");
  }

  // কন্টেন্ট স্ক্রিপ্টগুলোতে লগইন অবস্থা জানানোর জন্য
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, {
        type: "AUTH_STATE_CHANGED",
        isLoggedIn: userLoggedIn,
      });
    });
  });
});

// কন্টেন্ট স্ক্রিপ্ট থেকে মেসেজ শোনার জন্য
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_AUTH_STATE") {
    sendResponse({ isLoggedIn: userLoggedIn });
  }
  return true; // Asynchronous response
});