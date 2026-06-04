import { ArrowLeft, User, Check, Shield } from 'lucide-react';
import EchoLogo from './EchoLogo';

interface PathSelectionProps {
  onBack: () => void;
  onSelectPath: (path: 'guest' | 'signup') => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function PathSelection({ onBack, onSelectPath, theme }: PathSelectionProps) {
  const isDark = theme === 'dark';

  return (
    <div className={`w-full ${isDark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC] text-slate-800'} min-h-screen flex flex-col justify-between font-sans py-10 px-6 transition-colors duration-300`} id="path-selection-container">
      {/* Top Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <button
          onClick={onBack}
          className={`inline-flex items-center space-x-2 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition text-sm font-semibold cursor-pointer`}
        >
          <ArrowLeft className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>Back</span>
        </button>
        <EchoLogo size={28} showText={true} theme={isDark ? 'dark' : 'light'} />
      </header>

      {/* Main Body */}
      <div className="max-w-2xl w-full mx-auto my-auto py-8 text-center space-y-12">
        <div className="space-y-3">
          <h2 className={`font-sans text-3xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
            Begin Future Mapping
          </h2>
          <p className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-xs font-semibold`}>
            Start your ECHO journey in the way that works best for your trajectory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-xl mx-auto pt-4">
          
          {/* Card A: Try as Guest / Preview */}
          <div className={`${isDark ? 'bg-[#111827] border-slate-800 hover:border-indigo-900' : 'bg-white border-slate-200/60'} border rounded-[32px] p-8 flex flex-col justify-between items-center text-center space-y-8 shadow-sm transition-all duration-300`}>
            <div className="flex flex-col items-center space-y-4">
              <div className={`w-12 h-12 rounded-2xl ${isDark ? 'bg-indigo-950/35 text-indigo-400' : 'bg-indigo-50 text-indigo-650'} flex items-center justify-center`}>
                <User className="w-6 h-6" />
              </div>
              <h3 className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Preview Your Future</h3>
              
              {/* Bullet Points */}
              <ul className="space-y-2.5 text-left pt-2">
                <li className={`flex items-center space-x-2 text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span className="text-indigo-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  <span>Quick trajectory assessment</span>
                </li>
                <li className={`flex items-center space-x-2 text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span className="text-indigo-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  <span>No profile account required</span>
                </li>
                <li className={`flex items-center space-x-2 text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span className="text-indigo-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  <span>Transient preview signals</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectPath('guest')}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 px-4 rounded-xl transition-all cursor-pointer shadow-sm"
            >
              Preview Your Future
            </button>
          </div>

          {/* Card B: Create Account */}
          <div className={`${isDark ? 'bg-[#111827] border-slate-800 hover:border-violet-900' : 'bg-white border-slate-200/60'} border rounded-[32px] p-8 flex flex-col justify-between items-center text-center space-y-8 shadow-sm transition-all duration-300`}>
            <div className="flex flex-col items-center space-y-4">
              <div className={`w-12 h-12 rounded-2xl ${isDark ? 'bg-violet-950/35 text-violet-400' : 'bg-violet-50 text-violet-605'} flex items-center justify-center`}>
                <User className="w-6 h-6" />
              </div>
              <h3 className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Create Profile</h3>
              
              {/* Bullet Points */}
              <ul className="space-y-2.5 text-left pt-2">
                <li className={`flex items-center space-x-2 text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span className="text-violet-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  <span>Complete Trajectory Dashboard</span>
                </li>
                <li className={`flex items-center space-x-2 text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span className="text-violet-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  <span>Future simulator & timeline</span>
                </li>
                <li className={`flex items-center space-x-2 text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span className="text-violet-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  <span>Letters from Future You</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectPath('signup')}
              className="w-full bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] hover:opacity-90 text-white text-xs font-bold py-3 px-4 rounded-xl transition-all cursor-pointer shadow-sm"
            >
              Create Your Future Profile
            </button>
          </div>

        </div>
      </div>

      {/* Secure footer */}
      <footer className="w-full text-center py-4">
        <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center justify-center space-x-1">
          <Shield className="w-3.5 h-3.5 text-slate-300 mr-1" />
          <span>Your trajectory mapping parameters are fully private, sovereign, and run entirely locally.</span>
        </span>
      </footer>
    </div>
  );
}
