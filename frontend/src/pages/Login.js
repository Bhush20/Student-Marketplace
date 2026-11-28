import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e, customEmail, customPassword) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    const loginEmail = customEmail || email;
    const loginPassword = customPassword || password;

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/dashboard');
      } else {
        setError(data.msg || 'Invalid college email or password');
      }
    } catch (err) {
      console.error('Error logging in:', err);
      setError('Unable to reach the server. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  // One-click demo credentials for quick presentation showcase
  const fillDemoStudent = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    handleLogin(null, demoEmail, 'password123');
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Icon */}
        <div className="w-14 h-14 rounded-2xl bg-black text-white flex items-center justify-center mx-auto mb-4 shadow-lg">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-black text-gray-950 tracking-tight">
          IIIT Pune <span className="text-indigo-600">CampusMart</span>
        </h2>
        <p className="mt-1 text-sm text-gray-500 font-medium">
          Official Marketplace for IIIT Pune Students
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl shadow-xl border border-gray-100">
          
          <div className="mb-6">
            <h3 className="text-xl font-black text-gray-900">Student Sign In</h3>
            <p className="text-xs text-gray-400 mt-0.5">Use your official IIIT Pune student email</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={(e) => handleLogin(e)}>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                IIIT Pune College Email
              </label>
              <input
                type="email"
                placeholder="112415084@cse.iiitp.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-black transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-black transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-gray-800 text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In to IIIT Pune CampusMart'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Login Shortcut */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <div className="flex items-center gap-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Instant Demo Student Sign-In</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoStudent('112415084@cse.iiitp.ac.in')}
                className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors text-left"
              >
                <div className="truncate">Bhushan (CSE)</div>
                <div className="text-[10px] text-indigo-500 font-normal">MIS: 112415084</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemoStudent('112415050@ece.iiitp.ac.in')}
                className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors text-left"
              >
                <div className="truncate">Aarav (ECE)</div>
                <div className="text-[10px] text-gray-500 font-normal">Roll: 112415050</div>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-gray-500 font-medium">
            New IIIT Pune student?{' '}
            <Link to="/register" className="text-black font-bold hover:underline">
              Create student account
            </Link>
          </div>

        </div>

        {/* Trust Footer */}
        <div className="mt-6 text-center text-xs text-gray-400 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
          Restricted exclusively to IIIT Pune students & faculty (@...iiitp.ac.in).
        </div>
      </div>
    </div>
  );
};

export default Login;