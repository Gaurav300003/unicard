import { Link } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, loginWithGoogle, logout } from '../firebase';
import { LogIn, LogOut, User, Shield } from 'lucide-react';

const ADMIN_EMAILS = ['pranavdorge@gmail.com'];

export default function Navbar() {
  const [user] = useAuthState(auth);
  const isAdmin = user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  return (
    <nav className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-100 bg-white/80 px-6 backdrop-blur-md">
      <Link to="/" className="flex items-center gap-1 text-2xl font-black tracking-tighter">
        <span className="text-slate-900">Uniq</span>
        <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">Card</span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            {isAdmin && (
              <Link 
                to="/admin" 
                className="flex items-center gap-2 rounded-full bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-600 transition-all hover:bg-purple-100"
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            )}
            <Link 
              to="/portal" 
              className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-200"
            >
              <User className="h-4 w-4" />
              Portal
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </>
        ) : (
          <button
            onClick={loginWithGoogle}
            className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-slate-800"
          >
            <LogIn className="h-4 w-4" />
            Login
          </button>
        )}
      </div>
    </nav>
  );
}
