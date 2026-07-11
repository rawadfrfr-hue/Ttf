import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { useStore } from './store/useStore';
import { Toaster } from 'react-hot-toast';

import AuthGate from './pages/AuthGate';
import Dashboard from './pages/Dashboard';

export default function App() {
  const setUser = useStore((state) => state.setUser);
  const user = useStore((state) => state.user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-200">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-t-indigo-500 border-slate-800 rounded-full animate-spin mb-4"></div>
          <p>Initializing Secure Storage...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
        <Routes>
          <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthGate />} />
          <Route path="/*" element={user ? <Dashboard /> : <Navigate to="/auth" replace />} />
        </Routes>
        <Toaster position="bottom-center" toastOptions={{
          style: { background: '#262626', color: '#fff', border: '1px solid #404040' }
        }} />
      </div>
    </BrowserRouter>
  );
}
