/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './firebase';
import { useEffect } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import LandingPage from './pages/LandingPage';
import PublicProfile from './pages/PublicProfile';
import CreatorPortal from './pages/CreatorPortal';
import AdminPortal from './pages/AdminPortal';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, loading] = useAuthState(auth);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Anonymous',
        photoURL: user.photoURL || '',
        lastLogin: serverTimestamp()
      }, { merge: true });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-white text-slate-900">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/:slug" element={<PublicProfile />} />
              <Route 
                path="/portal/*" 
                element={user ? <CreatorPortal /> : <Navigate to="/" />} 
              />
              <Route 
                path="/admin/*" 
                element={user ? <AdminPortal /> : <Navigate to="/" />} 
              />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
}
