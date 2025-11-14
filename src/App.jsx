import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import Login from './components/Login';
import MainApp from './components/MainApp';
import './App.css'; // স্টাইলিং এর জন্য

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      {user ? <MainApp user={user} /> : <Login />}
    </div>
  );
};

export default App;