import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { auth, loginWithGoogle } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

const ADMIN_EMAILS = ['pranavdorge@gmail.com'];

export default function LandingPage() {
  const [user] = useAuthState(auth);
  const isAdmin = user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  return (
    <div className="relative flex min-h-[calc(100vh-64px)] flex-col items-center justify-center overflow-hidden px-4 py-20 text-center">
      {/* Background elements */}
      <div className="absolute top-0 -z-10 h-full w-full bg-white">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-100/50 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl"
      >
        <div className="mb-8 flex justify-center">
          <div className="flex items-center gap-2 text-4xl font-black tracking-tighter">
            <span className="text-slate-900">Uniq</span>
            <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">Card</span>
          </div>
        </div>

        <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-7xl">
          Build your digital <br />
          <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">Identity</span> — not just <br />
          content.
        </h1>

        <p className="mb-10 text-lg leading-relaxed text-slate-500 md:text-xl">
          Your card. Your story. Your assistant. <br />
          Turn your name into a system that builds credibility, attracts <br />
          opportunities, and earns for you — 24x7.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          {user ? (
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                to="/portal"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
              >
                Go to Portal <ArrowRight className="h-5 w-5" />
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2 rounded-full bg-slate-900 px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                >
                  Admin Portal <ArrowRight className="h-5 w-5" />
                </Link>
              )}
            </div>
          ) : (
            <button
              onClick={loginWithGoogle}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
            >
              Create Your UniqCard <ArrowRight className="h-5 w-5" />
            </button>
          )}
          <button className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-8 py-4 font-bold text-slate-600 transition-all hover:bg-slate-50">
            Join Waitlist <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
