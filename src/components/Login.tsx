import React, { useState } from 'react';
import { Lock, User, Shield, ArrowRight, Loader2, AlertCircle, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

interface LoginProps {
  onLogin: (user: any) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [loginMode, setLoginMode] = useState<'credentials' | 'pin'>('pin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Local Auth for POS terminal
      const res = await fetch('/api/users');
      const users = await res.json();
      
      let user;
      if (loginMode === 'credentials') {
        user = users.find((u: any) => u.username === username && u.password === password);
      } else {
        user = users.find((u: any) => u.pin_code === pin);
      }

      if (user) {
        onLogin(user);
      } else {
        setError(loginMode === 'credentials' ? 'Invalid username or password' : 'Invalid PIN code');
        if (loginMode === 'pin') setPin('');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        // Use a small timeout to let the UI update before submitting
        setTimeout(() => {
          const submitBtn = document.querySelector('button[type="submit"]') as HTMLButtonElement;
          if (submitBtn) submitBtn.click();
        }, 100);
      }
    }
  };

  const handleCloudLogin = async () => {
    if (!username.includes('@')) {
      setError('Please enter your email for cloud access');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await signInWithEmailAndPassword(auth, username, password);
      onLogin({
        id: result.user.uid,
        username: result.user.email?.split('@')[0] || 'Cloud User',
        role: 'admin',
        name: result.user.displayName || result.user.email,
        isCloud: true
      });
    } catch (err: any) {
      setError(err.message || 'Cloud authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-card p-8 rounded-[40px] shadow-2xl border border-on-surface/10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={32} />
          </div>
          <h1 className="text-3xl font-bold">Ordino-Retail</h1>
          <p className="text-on-surface/60 mt-2">Sign in to your POS terminal</p>
        </div>

        <div className="flex p-1 bg-on-surface/5 rounded-2xl mb-8">
          <button 
            onClick={() => { setLoginMode('pin'); setError(''); }}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${loginMode === 'pin' ? 'bg-primary text-on-primary shadow-lg' : 'opacity-50 hover:opacity-100'}`}
          >
            PIN Login
          </button>
          <button 
            onClick={() => { setLoginMode('credentials'); setError(''); }}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${loginMode === 'credentials' ? 'bg-primary text-on-primary shadow-lg' : 'opacity-50 hover:opacity-100'}`}
          >
            User/Pass
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <AnimatePresence mode="wait">
            {loginMode === 'credentials' ? (
              <motion.div
                key="credentials"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 opacity-70">Username or Email</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={20} />
                    <input 
                      type="text" 
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full pl-12 pr-5 py-4 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                      placeholder="Enter username"
                      required={loginMode === 'credentials'}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 opacity-70">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={20} />
                    <input 
                      type="password" 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-12 pr-5 py-4 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                      placeholder="Enter password"
                      required={loginMode === 'credentials'}
                    />
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="pin"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="flex justify-center gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div 
                      key={i}
                      className={`w-12 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${
                        pin.length > i ? 'border-primary bg-primary/5' : 'border-on-surface/10 bg-on-surface/5'
                      }`}
                    >
                      {pin[i] ? '•' : ''}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handlePinInput(num.toString())}
                      className="h-16 rounded-2xl bg-on-surface/5 hover:bg-on-surface/10 active:scale-95 transition-all text-xl font-bold"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPin('')}
                    className="h-16 rounded-2xl bg-red-500/10 text-red-500 hover:bg-red-500/20 active:scale-95 transition-all text-sm font-bold"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePinInput('0')}
                    className="h-16 rounded-2xl bg-on-surface/5 hover:bg-on-surface/10 active:scale-95 transition-all text-xl font-bold"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => setPin(prev => prev.slice(0, -1))}
                    className="h-16 rounded-2xl bg-on-surface/5 hover:bg-on-surface/10 active:scale-95 transition-all text-xl font-bold"
                  >
                    ⌫
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-sm font-bold"
            >
              <AlertCircle size={18} />
              {error}
            </motion.div>
          )}

          <div className="flex flex-col gap-3">
            <button 
              type="submit"
              disabled={loading || (loginMode === 'pin' && pin.length < 4)}
              className="w-full py-4 bg-primary text-on-primary rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:brightness-110 transition-all shadow-xl shadow-primary/20 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Terminal Sign In'}
              {!loading && <ArrowRight size={20} />}
            </button>

            {loginMode === 'credentials' && (
              <button 
                type="button"
                onClick={handleCloudLogin}
                disabled={loading}
                className="w-full py-4 bg-secondary/10 text-secondary rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-secondary/20 transition-all disabled:opacity-50"
              >
                Cloud Dashboard
              </button>
            )}
          </div>
        </form>

        <div className="mt-8 pt-8 border-t border-on-surface/10 text-center">
          <p className="text-xs text-on-surface/40 uppercase tracking-widest font-bold">
            Secure Terminal Access
          </p>
        </div>
      </motion.div>
    </div>
  );
}
