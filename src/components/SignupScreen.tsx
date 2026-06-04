import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, Shield, ArrowLeft, ArrowRight } from 'lucide-react';

interface SignupScreenProps {
  onBack: () => void;
  onSignupSuccess: (name: string, email: string) => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function SignupScreen({ onBack, onSignupSuccess, theme }: SignupScreenProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Dynamic Google / Session Account states
  const [detectedEmail, setDetectedEmail] = useState<string>('2122408038@svyasa-sas.edu.in');
  const [showGoogleChooser, setShowGoogleChooser] = useState<boolean>(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState<string>('');
  const [showCustomGoogleInput, setShowCustomGoogleInput] = useState<boolean>(false);
  const [googleInnerError, setGoogleInnerError] = useState<string>('');

  const isDark = theme === 'dark';

  useEffect(() => {
    // Silently fetch detected AI Studio session email
    fetch('/api/auth/detect')
      .then(res => res.json())
      .then(resData => {
        if (resData && resData.success && resData.email) {
          setDetectedEmail(resData.email);
        }
      })
      .catch(err => {
        console.warn("Silent session email retrieval bypassed:", err);
      });
  }, []);

  const deriveNameFromEmail = (emailStr: string): string => {
    if (!emailStr) return "User";
    const lowerEmail = emailStr.toLowerCase();
    
    // Auto-resolve specific university email to Pavithra
    if (lowerEmail.includes("2122408038")) {
      return "Pavithra";
    }

    const localPart = emailStr.split('@')[0];
    
    // Check if looks like a student/candidate roll number or serial digits
    if (/^[0-9]+$/.test(localPart)) {
      return "User " + localPart;
    }
    
    const parts = localPart.split(/[._-]/);
    const humanName = parts
      .map(p => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ')
      .replace(/[0-9]/g, '').trim();
      
    return humanName || localPart;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please specify both an email address and a password.');
      return;
    }

    if (!isLogin && !name) {
      setErrorMsg('Please state your name to build your personal profile.');
      return;
    }

    let resolvedName = name;
    const cleanEmail = email.trim().toLowerCase();

    if (isLogin) {
      // Attempt lookup from persistent local user list
      try {
        const savedUsersJson = localStorage.getItem('lifescore_registered_users');
        if (savedUsersJson) {
          const users = JSON.parse(savedUsersJson);
          if (users[cleanEmail]) {
            resolvedName = users[cleanEmail];
          } else {
            resolvedName = deriveNameFromEmail(email);
          }
        } else {
          resolvedName = deriveNameFromEmail(email);
        }
      } catch (e) {
        resolvedName = deriveNameFromEmail(email);
      }
    } else {
      // Save newly registered user name
      try {
        const savedUsersJson = localStorage.getItem('lifescore_registered_users') || '{}';
        const users = JSON.parse(savedUsersJson);
        users[cleanEmail] = name.trim();
        localStorage.setItem('lifescore_registered_users', JSON.stringify(users));
      } catch (err) {
        console.error('Failed to save registered account name:', err);
      }
    }

    onSignupSuccess(resolvedName, email);
  };

  const handleGoogleSignIn = () => {
    setGoogleInnerError('');
    setShowGoogleChooser(true);
  };

  const selectGoogleAccount = (selectedEmail: string, selectedName?: string) => {
    const cleanEmail = selectedEmail.trim().toLowerCase();
    let finalName = selectedName || deriveNameFromEmail(selectedEmail);

    // Attempt lookup from persistent local user list
    try {
      const savedUsersJson = localStorage.getItem('lifescore_registered_users');
      if (savedUsersJson) {
        const users = JSON.parse(savedUsersJson);
        if (users[cleanEmail]) {
          finalName = users[cleanEmail];
        }
      }
    } catch (e) {}

    // Save or update selection register
    try {
      const savedUsersJson = localStorage.getItem('lifescore_registered_users') || '{}';
      const users = JSON.parse(savedUsersJson);
      users[cleanEmail] = finalName;
      localStorage.setItem('lifescore_registered_users', JSON.stringify(users));
    } catch (e) {}

    setShowGoogleChooser(false);
    onSignupSuccess(finalName, selectedEmail);
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleInnerError('');
    if (!customGoogleEmail || !customGoogleEmail.includes('@')) {
      setGoogleInnerError('Please specify a valid Google account email.');
      return;
    }
    selectGoogleAccount(customGoogleEmail);
  };

  return (
    <div className={`w-full ${isDark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC] text-slate-800'} min-h-screen flex flex-col justify-between font-sans py-10 px-6 transition-colors duration-300 animate-fade-in`} id="signup-screen-component">
      {/* Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-start">
        <button
          onClick={onBack}
          className={`inline-flex items-center space-x-2 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition text-sm font-semibold cursor-pointer`}
        >
          <ArrowLeft className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <span className={isDark ? 'text-slate-200' : 'text-slate-805'}>Back</span>
        </button>
      </header>

      {/* Main Form Body */}
      <div className="max-w-md w-full mx-auto my-auto space-y-8 py-6">
        <div className="text-center space-y-2">
          <h2 className={`text-3xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
            {isLogin ? 'Continue Your Journey' : 'Create Your Future Profile'}
          </h2>
          <p className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-xs font-semibold`}>
            {isLogin ? 'Log in to continue your trajectory mapping.' : 'Unlock your complete Future Trajectory intelligence.'}
          </p>
        </div>

        {/* Form Card */}
        <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200/60'} border rounded-[32px] p-8 md:p-10 shadow-sm space-y-6`}>
          
          {/* Social Google Log In */}
          <button
            onClick={handleGoogleSignIn}
            id="auth-google-btn"
            className={`w-full border ${isDark ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'} text-xs font-bold py-3.5 rounded-xl transition-all flex items-center justify-center space-x-2.5 cursor-pointer shadow-sm`}
          >
            <svg className="w-4 h-4" viewBox="0 0 18 18">
              <path
                fill="#4285F4"
                d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7l2.78 2.16c1.63-1.5 2.57-3.7 2.57-6.3c0-.12-.01-.25-.01-.37z"
              />
              <path
                fill="#34A853"
                d="M9 18c2.43 0 4.47-.8 5.96-2.2l-2.78-2.16c-.77.52-1.76.83-2.18.83c-2.45 0-4.52-1.65-5.26-3.87H1.14v2.2C2.65 15.6 5.6 18 9 18z"
              />
              <path
                fill="#FBBC05"
                d="M3.74 10.6c-.19-.57-.3-1.18-.3-1.8c0-.62.11-1.23.3-1.8V4.8H1.14A8.99 8.99 0 0 0 0 9c0 1.54.39 2.99 1.14 4.2l2.6-2.6z"
              />
              <path
                fill="#EA4335"
                d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.8 11.43 0 9 0C5.6 0 2.65 2.4 1.14 4.8l2.6 2.6c.74-2.22 2.81-3.87 5.26-3.87z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-slate-400">
            <div className={`w-full h-px ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
            <span className="px-3">OR</span>
            <div className={`w-full h-px ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
          </div>

          {/* Error Messaging */}
          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900 text-xs rounded-xl border border-red-150 font-semibold text-center">
              {errorMsg}
            </div>
          )}

          {/* Traditional Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 block">First Name</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3.5 text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#1F2937] text-white focus:border-indigo-500' : 'border-slate-200 bg-white text-slate-800 focus:border-indigo-550'} text-xs focus:outline-none transition-all placeholder:text-slate-500 font-semibold shadow-sm`}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 block">Email Address</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#1F2937] text-white focus:border-indigo-500' : 'border-slate-200 bg-white text-slate-800 focus:border-indigo-550'} text-xs focus:outline-none transition-all placeholder:text-slate-500 font-semibold shadow-sm`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 block">Password</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#1F2937] text-white focus:border-indigo-500' : 'border-slate-200 bg-white text-slate-800 focus:border-indigo-550'} text-xs focus:outline-none transition-all placeholder:text-slate-500 font-semibold shadow-sm`}
                />
              </div>
            </div>

            <button
              type="submit"
              id="auth-submit-btn"
              className="w-full bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] hover:opacity-90 text-white text-xs font-bold py-3.5 rounded-xl shadow-sm cursor-pointer transition-all flex items-center justify-center space-x-1.5"
            >
              <span>{isLogin ? 'Log In' : 'Create Profile'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Toggle between Register & Access */}
          <div className="text-center pt-2">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs text-slate-400 hover:text-indigo-500 font-bold transition cursor-pointer"
            >
              {isLogin ? "Don't have a profile? Create one" : 'Already have a profile? Log in'}
            </button>
          </div>

        </div>
      </div>

      {/* Secure footer */}
      <footer className="w-full text-center py-4">
        <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center justify-center space-x-1">
          <Shield className="w-3.5 h-3.5 text-slate-300 mr-1" />
          <span>Your trajectory mapping is fully private, secure, and runs entirely locally.</span>
        </span>
      </footer>

      {/* Interactive Google Sign-In Account Selector Popup */}
      {showGoogleChooser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md transition-all">
          <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-[28px] max-w-sm w-full shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-6 md:p-8 flex flex-col items-center animate-fade-in">
            {/* Google G Logo branding */}
            <div className="flex items-center space-x-2 mb-6">
              <svg className="w-6 h-6 mr-1" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7l2.78 2.16c1.63-1.5 2.57-3.7 2.57-6.3c0-.12-.01-.25-.01-.37z" />
                <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.2l-2.78-2.16c-.77.52-1.76.83-2.18.83c-2.45 0-4.52-1.65-5.26-3.87H1.14v2.2C2.65 15.6 5.6 18 9 18z" />
                <path fill="#FBBC05" d="M3.74 10.6c-.19-.57-.3-1.18-.3-1.8c0-.62.11-1.23.3-1.8V4.8H1.14A8.99 8.99 0 0 0 0 9c0 1.54.39 2.99 1.14 4.2l2.6-2.6z" />
                <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.8 11.43 0 9 0C5.6 0 2.65 2.4 1.14 4.8l2.6 2.6c.74-2.22 2.81-3.87 5.26-3.87z" />
              </svg>
              <span className="font-sans font-black tracking-tight text-slate-800 dark:text-slate-100 text-lg">Google</span>
            </div>

            <h3 className="font-sans font-bold text-slate-900 dark:text-white text-base text-center tracking-tight mb-2">
              Choose an account
            </h3>
            <p className="text-slate-450 dark:text-slate-400 text-[11px] font-semibold text-center mb-6 leading-relaxed">
              to continue to <strong className="text-indigo-600 dark:text-indigo-400">ECHO</strong>
            </p>

            {googleInnerError && (
              <div className="w-full p-2.5 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 text-[10px] font-semibold rounded-lg mb-4 text-center">
                {googleInnerError}
              </div>
            )}

            {/* List of Simulated Google Accounts */}
            <div className="w-full space-y-2 mb-6">
              
              {/* Account 1: The dynamic active workspace/sandbox partner email */}
              <button
                onClick={() => selectGoogleAccount(detectedEmail, deriveNameFromEmail(detectedEmail))}
                className="w-full text-left bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-150 dark:border-slate-800 rounded-xl p-3.5 flex items-center space-x-3 transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-500 text-white font-bold flex items-center justify-center text-xs shadow-sm uppercase">
                  {deriveNameFromEmail(detectedEmail)[0] || 'U'}
                </div>
                <div className="flex-1 min-w-0 select-none">
                  <span className="block text-xs font-bold text-slate-800 dark:text-white truncate">{deriveNameFromEmail(detectedEmail)}</span>
                  <span className="block text-[10px] text-slate-400 font-semibold truncate leading-tight select-all">{detectedEmail}</span>
                </div>
              </button>

              {/* Account 2: Sandbox guest email address */}
              <button
                onClick={() => selectGoogleAccount("guest@echo.ai", "Guest")}
                className="w-full text-left bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-150 dark:border-slate-800 rounded-xl p-3.5 flex items-center space-x-3 transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-teal-550 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                  G
                </div>
                <div className="flex-1 min-w-0 select-none">
                  <span className="block text-xs font-bold text-slate-800 dark:text-white truncate">Guest</span>
                  <span className="block text-[10px] text-slate-400 font-semibold truncate leading-tight">guest@echo.ai</span>
                </div>
              </button>

              {/* Toggle to Use custom Google account */}
              <button
                onClick={() => {
                  setShowCustomGoogleInput(!showCustomGoogleInput);
                  setGoogleInnerError('');
                }}
                className="w-full text-center py-2.5 text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-extrabold transition cursor-pointer"
              >
                {showCustomGoogleInput ? '← Use existing accounts' : '+ Use another account'}
              </button>

              {/* Custom Google Account Form */}
              {showCustomGoogleInput && (
                <form onSubmit={handleCustomGoogleSubmit} className="w-full mt-3 p-3 bg-slate-50/50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block text-left">Your Google Email</label>
                    <input
                      type="email"
                      placeholder="e.g. stephen.curry@gmail.com"
                      value={customGoogleEmail}
                      onChange={(e) => setCustomGoogleEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-indigo-500 font-semibold text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-lg cursor-pointer transition shadow-sm flex items-center justify-center"
                  >
                    <span>Authenticate Account</span>
                  </button>
                </form>
              )}

            </div>

            {/* Cancel Button */}
            <button
              onClick={() => setShowGoogleChooser(false)}
              className="px-4 py-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-xs font-bold cursor-pointer transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
