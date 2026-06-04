import { useState } from 'react';
import { Activity, ShieldCheck, Flame, TrendingUp, Sparkles, User, BrainCircuit, ArrowRight, Sun, Moon, X, BookOpen, Heart, Info, Calendar } from 'lucide-react';
import EchoLogo from './EchoLogo';

interface LandingPageProps {
  onGetStarted: () => void;
  onNavigateToDashboard: () => void;
  isLoggedIn: boolean;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function LandingPage({ onGetStarted, onNavigateToDashboard, isLoggedIn, theme, toggleTheme }: LandingPageProps) {
  const isDark = theme === 'dark';
  const [activeModal, setActiveModal] = useState<'how_it_works' | 'science' | 'about' | 'blog' | null>(null);

  return (
    <div className={`w-full ${isDark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC]' } min-h-screen font-sans transition-colors duration-300`} id="landing-page-container">
      {/* Premium Minimal Navigation Banner */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between bg-transparent">
        <EchoLogo size={36} showText={true} theme={isDark ? 'dark' : 'light'} />
        
        <nav className="hidden md:flex items-center space-x-8">
          <button
            onClick={() => setActiveModal('how_it_works')}
            className={`text-xs font-semibold ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition cursor-pointer bg-transparent border-none outline-none`}
          >
            How It Works
          </button>
          <button
            onClick={() => setActiveModal('science')}
            className={`text-xs font-semibold ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition cursor-pointer bg-transparent border-none outline-none`}
          >
            Science
          </button>
          <button
            onClick={() => setActiveModal('about')}
            className={`text-xs font-semibold ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition cursor-pointer bg-transparent border-none outline-none`}
          >
            About
          </button>
          <button
            onClick={() => setActiveModal('blog')}
            className={`text-xs font-semibold ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition cursor-pointer bg-transparent border-none outline-none`}
          >
            Blog
          </button>
        </nav>

        <div className="flex items-center space-x-3">
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
              title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          )}

          {isLoggedIn ? (
            <button
              onClick={onNavigateToDashboard}
              className={`flex items-center space-x-1.5 ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700' : 'bg-slate-900 hover:bg-slate-800 text-white'} text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm transition-all cursor-pointer`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
          ) : (
            <button
              onClick={onGetStarted}
              className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-955 text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
            >
              Get Started
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h1 className={`text-4xl sm:text-5xl md:text-6xl font-extrabold ${isDark ? 'text-slate-55' : 'text-slate-900'} tracking-tight leading-[1.1]`}>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#3B82F6]">ECHO</span>
            <span className="block text-2xl sm:text-3xl md:text-3xl font-bold mt-2 text-indigo-500">
              Your future self is calling back.
            </span>
          </h1>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'} max-w-md leading-relaxed font-semibold`}>
            Discover where your habits are leading. Explore alternate futures. Receive personalized messages from the person you're becoming.
          </p>
          <div className="pt-4 flex flex-wrap gap-4">
            <button
              id="landing-cta-start"
              onClick={onGetStarted}
              className="bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] hover:opacity-90 text-white text-xs font-black px-8 py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all text-center flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Begin Future Mapping</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onGetStarted}
              className={`text-xs font-black px-6 py-4 rounded-xl border transition-all text-center flex items-center justify-center space-x-2 cursor-pointer ${
                isDark 
                  ? 'border-slate-800 bg-slate-900/50 text-slate-300 hover:bg-slate-850 hover:text-white' 
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>Preview Your Future</span>
            </button>
          </div>
        </div>

        {/* Hero Scenic Hiking Ascent Trajectory Illustration (Matching Screen 1) */}
        <div className="lg:col-span-6 flex justify-center">
          <div className={`relative ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] shadow-sm p-6 w-full max-w-md aspect-[4/3] overflow-hidden flex flex-col justify-between`}>
            <div className="absolute inset-0 z-0">
              {/* Beautiful custom vector illustration representing the winding health road with a hiker and rising sun */}
              <svg viewBox="0 0 400 300" className="w-full h-full object-cover">
                <defs>
                  {/* Sunset/Glow gradient */}
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? "#1E1B4B" : "#EFF6FF"} />
                    <stop offset="60%" stopColor={isDark ? "#0F172A" : "#DBEAFE"} stopOpacity="0.4" />
                    <stop offset="100%" stopColor={isDark ? "#0B0F19" : "#FFFFFF"} stopOpacity="0" />
                  </linearGradient>
                  {/* Mountain pathway ridge gradients */}
                  <linearGradient id="mountainGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.1" />
                  </linearGradient>
                  <linearGradient id="sunGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Sky bg */}
                <rect width="400" height="300" fill="url(#skyGrad)" />

                {/* Sun rising in focal point */}
                <circle cx="280" cy="120" r="45" fill={isDark ? "#F59E0B" : "#FFE082"} opacity={isDark ? "0.4" : "0.6"} />
                <circle cx="280" cy="120" r="70" fill="url(#sunGlow)" />

                {/* Left mountain layer */}
                <path d="M -20 300 L -20 180 Q 80 200 150 250 L 150 300 Z" fill="#93C5FD" opacity="0.15" />
                
                {/* Right mountain ridge */}
                <path d="M 420 300 L 420 150 Q 300 200 220 280 L 220 300 Z" fill="url(#mountainGrad)" />

                {/* The beautifully illustrated Winding Pathway from the bottom left corner to the sun sunrise top right */}
                {/* It winds gracefully, expanding as it gets closer */}
                <path
                  d="M 40 300 C 60 270, 100 260, 140 230 C 180 200, 200 180, 220 160 C 240 140, 260 135, 280 120 C 290 110, 310 110, 320 115"
                  fill="none"
                  stroke={isDark ? "#334155" : "#E2E8F0"}
                  strokeWidth="24"
                  strokeLinecap="round"
                />
                <path
                  d="M 40 300 C 60 270, 100 260, 140 230 C 180 200, 200 180, 220 160 C 240 140, 260 135, 280 120 C 290 110, 310 110, 320 115"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="1 15"
                />

                {/* Little secondary pathway branch */}
                <path
                  d="M 140 230 C 160 215, 165 190, 190 180"
                  fill="none"
                  stroke={isDark ? "#475569" : "#CBD5E1"}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />

                {/* Mountain hiker silhouette walking upwards, looking back at the sun */}
                <g transform="translate(145, 185) scale(0.12)">
                  {/* Hiker body container */}
                  <circle cx="100" cy="50" r="18" fill={isDark ? "#F8FAFC" : "#1E293B"} /> {/* head */}
                  <rect x="75" y="72" width="50" height="85" rx="15" fill={isDark ? "#F8FAFC" : "#1E293B"} /> {/* backpack & torso */}
                  <rect x="73" y="80" width="12" height="60" rx="6" fill={isDark ? "#F8FAFC" : "#1E293B"} transform="rotate(20 73 80)" /> {/* arm 1 */}
                  <rect x="115" y="80" width="12" height="60" rx="6" fill={isDark ? "#F8FAFC" : "#1E293B"} transform="rotate(-15 115 80)" /> {/* arm 2 with stick */}
                  <rect x="83" y="150" width="14" height="65" rx="5" fill={isDark ? "#F8FAFC" : "#1E293B"} /> {/* leg 1 */}
                  <rect x="103" y="150" width="14" height="65" rx="5" fill={isDark ? "#F8FAFC" : "#1E293B"} transform="rotate(15 103 150)" /> {/* leg 2 */}
                  {/* Hiking pole stick */}
                  <line x1="125" y1="60" x2="135" y2="215" stroke={isDark ? "#94A3B8" : "#475569"} strokeWidth="4" />
                </g>

                {/* Gentle background trees silhouette */}
                <polygon points="50,290 40,310 60,310" fill="#10B981" opacity="0.4" />
                <polygon points="55,285 47,305 63,305" fill="#10B981" opacity="0.3" />
                <polygon points="120,240 115,255 125,255" fill="#059669" opacity="0.4" />
                <polygon points="260,170 255,183 265,183" fill={isDark ? "#F8FAFC" : "#1E293B"} opacity="0.2" />

                {/* Beautiful dynamic UI overlays to emphasize tech */}
                <rect x="250" y="200" width="120" height="50" rx="16" fill={isDark ? "#1F2937" : "white"} stroke={isDark ? "#374151" : "none"} strokeWidth="1" filter="drop-shadow(0 4px 12px rgba(15,23,42,0.06))" />
                <text x="265" y="218" className="font-sans text-[10px] font-bold" fill={isDark ? "#E2E8F0" : "#1E293B"}>Trajectory</text>
                <text x="265" y="235" className="font-sans text-xs font-black fill-emerald-500">↑ Compound +24%</text>

                <rect x="30" y="80" width="110" height="42" rx="14" fill={isDark ? "#1F2937" : "white"} stroke={isDark ? "#374151" : "none"} strokeWidth="1" filter="drop-shadow(0 4px 12px rgba(15,23,42,0.06))" />
                <text x="45" y="98" className="font-sans text-[9px] font-bold" fill={isDark ? "#9CA3AF" : "#94A3B8"}>Future Score™</text>
                <text x="45" y="113" className="font-sans text-sm font-bold" fill={isDark ? "#F3F4F6" : "#1E293B"}>72 / 100 Trajectory</text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits section with 3 cards matching Screen 1 bottom layout */}
      <section className="bg-transparent py-14 px-6" id="benefits">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {/* Action Card 1 */}
            <div className={`p-8 rounded-3xl ${isDark ? 'bg-[#111827] border-slate-800 hover:border-indigo-900' : 'bg-white border-slate-200/60 hover:border-indigo-100'} border transition-all flex flex-col items-start text-left space-y-4`}>
              <div className={`w-10 h-10 rounded-xl ${isDark ? 'bg-[#7C3AED]/20 text-[#7C3AED]' : 'bg-indigo-50 text-[#7C3AED]'} flex items-center justify-center`}>
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Future Score Engine</h3>
              <p className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-xs leading-relaxed font-semibold`}>
                Get your comprehensive Future Score powered by advanced trajectory intelligence.
              </p>
            </div>

            {/* Action Card 2 */}
            <div className={`p-8 rounded-3xl ${isDark ? 'bg-[#111827] border-slate-800 hover:border-blue-900' : 'bg-white border-slate-200/60 hover:border-blue-100'} border transition-all flex flex-col items-start text-left space-y-4`}>
              <div className={`w-10 h-10 rounded-xl ${isDark ? 'bg-blue-950/40 text-[#3B82F6]' : 'bg-blue-50 text-[#3B82F6]'} flex items-center justify-center`}>
                <Flame className="w-5 h-5" />
              </div>
              <h3 className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-800'}`}>Future Risk Alerts</h3>
              <p className={`${isDark ? 'text-slate-400' : 'text-slate-505'} text-xs leading-relaxed font-semibold`}>
                Identify burnouts, trajectory drag, and fatigue blocks before they accumulate.
              </p>
            </div>

            {/* Action Card 3 */}
            <div className={`p-8 rounded-3xl ${isDark ? 'bg-[#111827] border-slate-800 hover:border-violet-900' : 'bg-white border-slate-200/60 hover:border-violet-100'} border transition-all flex flex-col items-start text-left space-y-4`}>
              <div className={`w-10 h-10 rounded-xl ${isDark ? 'bg-violet-950/40 text-[#7C3AED]' : 'bg-violet-50 text-[#7C3AED]'} flex items-center justify-center`}>
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Future Self Reflections</h3>
              <p className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-xs leading-relaxed font-semibold`}>
                Receive private letters and guiding reflections from the person you are becoming.
              </p>
            </div>

          </div>

          <div className="text-center mt-12">
            <span className="text-xs font-semibold text-slate-400">
              Science-backed. Privacy-first. You're in control.
            </span>
          </div>
        </div>
      </section>

      {/* Dynamic Slide-in / Popup Informational Modals */}
      {activeModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveModal(null)}
        >
          <div 
            className={`w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl border transition-all duration-300 relative ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {activeModal === 'how_it_works' && (
              <div className="space-y-6">
                <div className="space-y-1 font-sans">
                  <div className="flex items-center space-x-2 text-blue-500">
                    <BrainCircuit className="w-5 h-5" />
                    <span className="text-[10px] uppercase font-mono font-black tracking-wider">Predictive Path Process</span>
                  </div>
                  <h3 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
                    How The ECHO System Works
                  </h3>
                  <p className="text-xs text-slate-400">
                    Your personal lifestyle inputs are distilled into an easy-to-understand future trajectory.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start space-x-3.5">
                    <span className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-[#007AFF] flex items-center justify-center text-xs font-black shrink-0">1</span>
                    <div className="space-y-0.5">
                      <strong className={`block text-sm ${isDark ? 'text-slate-200' : 'text-slate-900'} font-bold`}>Multifactor Lifestyle Assessment</strong>
                      <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                        Input metrics encompassing sleep patterns, moderate physical exercise, evening screen limits, and daily water hydration.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-650 dark:text-blue-400 flex items-center justify-center text-xs font-black shrink-0">2</span>
                    <div className="space-y-0.5">
                      <strong className={`block text-sm ${isDark ? 'text-slate-200' : 'text-slate-900'} font-bold`}>Real-Time Stress & Focus Training</strong>
                      <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                        Enter the Lifestyle Labs. Practice paced respiration drills and test your reaction times with our tactile focus game.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center text-xs font-black shrink-0">3</span>
                    <div className="space-y-0.5">
                      <strong className={`block text-sm ${isDark ? 'text-slate-200' : 'text-slate-900'} font-bold`}>Custom Active Habit Streaks</strong>
                      <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                        Maintain baseline daily rituals (supplements, steps, hydration) to compounding score improvements and boost your future self trajectory over time.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button 
                    onClick={() => { setActiveModal(null); onGetStarted(); }}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] hover:opacity-90 text-white rounded-xl text-xs font-black cursor-pointer transition shadow"
                  >
                    Map Your Future Now
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'science' && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-indigo-600 dark:text-blue-400">
                    <Heart className="w-5 h-5 text-[#007AFF]" />
                    <span className="text-[10px] uppercase font-mono font-black tracking-wider">Lifestyle & Trajectory Research</span>
                  </div>
                  <h3 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
                    The Longevity Science
                  </h3>
                  <p className="text-xs text-slate-400">
                    Translating physical rest, habit patterns, and cognitive stress levels into simple future predictions.
                  </p>
                </div>

                <div className="space-y-3.5 pt-2 max-h-[350px] overflow-y-auto pr-1">
                  <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-950' : 'bg-slate-50'} border border-slate-100 dark:border-slate-850 space-y-1`}>
                    <strong className={`block text-xs font-bold ${isDark ? 'text-slate-200':'text-slate-900'}`}>1. Healthy Habits and Life Projections</strong>
                    <p className="text-xs text-slate-400 leading-normal">
                      Your biological age varies based on daily sleep, hydration, and movement. Studies show consistent exercise and mindful screen boundaries protect critical pathways, keeping you younger and more energetic.
                    </p>
                  </div>

                  <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-950' : 'bg-slate-50'} border border-slate-100 dark:border-slate-850 space-y-1`}>
                    <strong className={`block text-xs font-bold ${isDark ? 'text-slate-200':'text-slate-900'}`}>2. Stress Resilience & Focus</strong>
                    <p className="text-xs text-slate-400 leading-normal">
                      Paced breathing exercises quiet your nervous system and increase heart rate adaptability. High score ratios represent flexible stress pathways, translating directly to higher energy, focus, and burnout prevention.
                    </p>
                  </div>

                  <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-950' : 'bg-slate-50'} border border-slate-100 dark:border-slate-850 space-y-1`}>
                    <strong className={`block text-xs font-bold ${isDark ? 'text-slate-200':'text-slate-900'}`}>3. Mindful Tech Rest Windows</strong>
                    <p className="text-xs text-slate-400 leading-normal">
                      Exposing the mind to persistent notifications and synthetic blue light before sleep triggers modern cognitive strain. Consistent screen-off windows block digital fatigue and protect overnight restorative rest.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-extrabold rounded-xl cursor-pointer transition"
                  >
                    Close Sheet
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'about' && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
                    <Info className="w-5 h-5 text-[#7C3AED]" />
                    <span className="text-[10px] uppercase font-mono font-black tracking-wider">Privacy & Trust Mission</span>
                  </div>
                  <h3 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
                    About ECHO
                  </h3>
                  <p className="text-xs text-slate-400">
                    A personalized, fully local intelligence portal keeping you in complete control of your future self signals.
                  </p>
                </div>

                <div className="space-y-4 pt-2 text-xs text-slate-450 dark:text-slate-400 font-semibold leading-relaxed">
                  <p>
                    ECHO was launched by a team of futurists, cognitive design researchers, and AI engineers who realized that standard life tracking is overly retrospective. Instead of looking back with regret, ECHO helps you receive signals and messages from your future self dynamically before habit trajectories harden.
                  </p>
                  <p>
                    Our absolute core value is <strong>Autonomous Sincerity</strong>. Typical wearable fitness trackers sync your micro-habits, biometrics, and physical details directly to centralized corporate databases.
                  </p>
                  <p>
                     With ECHO, your future mapping, custom simulator models, and self reflections run <strong>entirely inside your local browser container</strong>. Your private parameters never leave your local device.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-white rounded-xl text-xs font-extrabold cursor-pointer transition shadow"
                  >
                    Got It, Thanks!
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'blog' && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-indigo-500">
                    <BookOpen className="w-5 h-5 text-[#3B82F6]" />
                    <span className="text-[10px] uppercase font-mono font-black tracking-wider">Future Self Foresights</span>
                  </div>
                  <h3 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
                    ECHO Research Feed
                  </h3>
                  <p className="text-xs text-slate-400">
                    Deconstruct high level concepts into quick practical future design rules.
                  </p>
                </div>

                <div className="space-y-3 pt-2 max-h-[350px] overflow-y-auto pr-1">
                  
                  {/* Article 1 */}
                  <div className={`p-4 rounded-2xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-100 bg-slate-50/50'} space-y-2`}>
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono">
                      <span className="text-indigo-500 flex items-center">
                        <Sparkles className="w-3 h-3 mr-1" /> COMPOUNDS
                      </span>
                      <span>JUNE 2026 • 5 MIN READ</span>
                    </div>
                    <strong className={`block text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      NAD+ Biology, Sirtuins & Epigenetic Restoration
                    </strong>
                    <p className="text-xs text-slate-400 leading-normal">
                      NAD+ declines dramatically as we age. Supplementation of precursor cofactors like NMN paired with cellular clearing can activate AMPK and trigger robust cellular autophagy.
                    </p>
                  </div>

                  {/* Article 2 */}
                  <div className={`p-4 rounded-2xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-100 bg-slate-50/50'} space-y-2`}>
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono">
                      <span className="text-orange-500 flex items-center">
                        <Flame className="w-3 h-3 mr-1" /> PHYSIOLOGY
                      </span>
                      <span>MAY 2026 • 4 MIN READ</span>
                    </div>
                    <strong className={`block text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Why HRV is Your Ultimate Wearable Metric
                    </strong>
                    <p className="text-xs text-slate-400 leading-normal">
                      Most people look at pulse rate, but the variation between beats (HRV) is far more indicative of biological age. Higher variation signals an agile cardiac system prepared to handle neuro-fatigue elegantly.
                    </p>
                  </div>

                  {/* Article 3 */}
                  <div className={`p-4 rounded-2xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-100 bg-slate-50/50'} space-y-2`}>
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono">
                      <span className="text-emerald-600 flex items-center">
                        <Activity className="w-3 h-3 mr-1" /> DIURNAL CLOCK
                      </span>
                      <span>APRIL 2026 • 3 MIN READ</span>
                    </div>
                    <strong className={`block text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Circadian Blue Blocking: The Melatonin Wave Rule
                    </strong>
                    <p className="text-xs text-slate-400 leading-normal">
                      Exposing the retina to synthetic photons (phones, tablets, computer monitors) triggers stress responses before sleeping. Maintain rigid dark boundaries for deep sleep optimization.
                    </p>
                  </div>

                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-extrabold rounded-xl cursor-pointer transition"
                  >
                    Back to Landing
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
