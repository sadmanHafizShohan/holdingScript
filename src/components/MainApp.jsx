import React from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

const MainApp = ({ user }) => {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <div className="container">
      <h2>Welcome!</h2>
      <p>You are logged in as: <strong>{user.email}</strong></p>
      <p>The extension is now active and will automate tasks on relevant pages.</p>
      <button onClick={handleLogout} className="logout-btn">Logout</button>
    </div>
  );
};

export default MainApp;