import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosClient.js';

const AuthForm = () => {
   const [isLogin, setIsLogin] = useState(true);
   const [username, setUsername] = useState('');
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState('');

   const navigate = useNavigate();

   useEffect(() => {
      try {
         const raw = localStorage.getItem('user');
         if (raw && raw !== 'undefined' && raw !== 'null') {
            const parsed = JSON.parse(raw);
            if (parsed?.id || parsed?._id || parsed?.email) {
               navigate('/dashboard', { replace: true });
            }
         }
      } catch {
         localStorage.removeItem('user');
         localStorage.removeItem('token');
      }
   }, [navigate]);

   const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError('');

      try {
         const endpoint = isLogin ? '/auth/login' : '/auth/signup';
         const payload = isLogin
            ? { email: email.trim(), password }
            : { username: username.trim(), email: email.trim(), password };

         const { data } = await API.post(endpoint, payload);

         const token = data?.token || data?.data?.token;
         const rawUser = data?.user || data?.data?.user || data?.data || {};
         const normalizedUser = {
            id: rawUser.id || rawUser._id || '',
            username: rawUser.username || username.trim() || email.split('@')[0],
            email: rawUser.email || email.trim(),
            role: rawUser.role || 'listener',
         };

         if (token) localStorage.setItem('token', token);
         localStorage.setItem('user', JSON.stringify(normalizedUser));

         navigate('/dashboard', { replace: true });
      } catch (err) {
         setError(err.response?.data?.message || 'Authentication failed. Please try again.');
      } finally {
         setLoading(false);
      }
   };

   return (
      <div
         className="min-h-screen w-full bg-cover bg-center flex items-center justify-center p-4 bg-zinc-950"
         style={{
            backgroundImage:
               "linear-gradient(rgba(10, 10, 14, 0.6), rgba(10, 10, 14, 0.72)), url('https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1920&q=80')",
         }}
      >
         <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white text-center mb-6">
               {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>

            {error && (
               <div className="mb-4 text-xs bg-red-500/20 border border-red-400/50 text-red-200 px-3.5 py-2.5 rounded-xl text-center">
                  {error}
               </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
               {!isLogin && (
                  <div>
                     <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                        Username
                     </label>
                     <input
                        type="text"
                        name="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="DJ baddie"
                        required={!isLogin}
                        className="w-full bg-white text-slate-900 rounded-xl px-4 py-2.5 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                     />
                  </div>
               )}

               <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                     Email
                  </label>
                  <input
                     type="email"
                     name="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     placeholder="baddie@gmail.com"
                     required
                     className="w-full bg-white text-slate-900 rounded-xl px-4 py-2.5 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
               </div>

               <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                     Password
                  </label>
                  <input
                     type="password"
                     name="password"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     placeholder="••••••••"
                     required
                     className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400"
                  />
               </div>

               <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer disabled:opacity-50 mt-2"
               >
                  {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
               </button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-5">
               {isLogin ? "Don't have an account? " : 'Already have an account? '}
               <button
                  type="button"
                  onClick={() => {
                     setIsLogin(!isLogin);
                     setError('');
                  }}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
               >
                  {isLogin ? 'Sign Up' : 'Login'}
               </button>
            </p>
         </div>
      </div>
   );
};

export default AuthForm;