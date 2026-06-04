import { useState } from 'react';
import { ArrowLeft, ArrowRight, BrainCircuit, Shield, Dumbbell, Award, Leaf } from 'lucide-react';
import { AssessmentData } from '../types';

interface OnboardingScreenProps {
  userName: string;
  onSubmit: (data: AssessmentData) => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function OnboardingScreen({ userName, onSubmit, theme }: OnboardingScreenProps) {
  const [activeCategory, setActiveCategory] = useState<'physical' | 'mental' | 'habits' | 'productivity'>('physical');

  const isDark = theme === 'dark';

  // Multi-category states
  // Physical health
  const [sleep, setSleep] = useState(7.5);
  const [exercise, setExercise] = useState<AssessmentData['exercise']>('active');
  const [water, setWater] = useState(8);

  // Mental wellness
  const [stress, setStress] = useState<AssessmentData['stress']>('moderate');
  const [mindfulness, setMindfulness] = useState<AssessmentData['mindfulness']>('occasional');
  const [energy, setEnergy] = useState<AssessmentData['energy']>('balanced');

  // Lifestyle habits
  const [screenTime, setScreenTime] = useState<AssessmentData['screenTime']>('medium');
  const [dietQuality, setDietQuality] = useState<'poor' | 'average' | 'excellent'>('excellent');

  // Productivity
  const [focusHours, setFocusHours] = useState(5);
  const [socialConnection, setSocialConnection] = useState<'isolated' | 'moderate' | 'connected'>('connected');

  const handleNext = () => {
    if (activeCategory === 'physical') {
      setActiveCategory('mental');
    } else if (activeCategory === 'mental') {
      setActiveCategory('habits');
    } else if (activeCategory === 'habits') {
      setActiveCategory('productivity');
    } else {
      // Completed, package assessment and pass back
      const packaged: AssessmentData = {
        sleep,
        exercise,
        water,
        stress,
        mindfulness,
        energy,
        screenTime,
        dietQuality,
        focusHours,
        socialConnection,
      };
      onSubmit(packaged);
    }
  };

  const handleBack = () => {
    if (activeCategory === 'mental') {
      setActiveCategory('physical');
    } else if (activeCategory === 'habits') {
      setActiveCategory('mental');
    } else if (activeCategory === 'productivity') {
      setActiveCategory('habits');
    }
  };

  return (
    <div className={`w-full ${isDark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC]' } min-h-screen flex flex-col justify-between font-sans py-8 px-6 transition-colors duration-300 animate-fade-in`} id="onboarding-screen-component">
      {/* Top Header navbar */}
      <header className="max-w-2xl w-full mx-auto flex items-center justify-between pb-6">
        <span className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>ECHO</span>
        <span className="text-xs font-bold text-slate-400">Welcome, {userName || 'Friend'}</span>
      </header>

      {/* Main split interactive card */}
      <div className={`max-w-2xl w-full mx-auto my-auto ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] p-8 md:p-10 shadow-sm space-y-6`}>
        
        {/* Header Progress step selector */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>Let's build your profile</h3>
            <p className="text-xs text-slate-400 font-semibold">Tell us a bit about your lifestyle to configure your dashboard.</p>
          </div>
          
          {/* Steps tabs indicators */}
          <div className={`grid grid-cols-4 gap-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-100'} p-1 rounded-xl border`}>
            <button
              onClick={() => setActiveCategory('physical')}
              className={`py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                activeCategory === 'physical'
                  ? isDark
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                    : 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                  : 'text-slate-400 hover:text-slate-500'
              }`}
            >
              Physical
            </button>
            <button
              onClick={() => setActiveCategory('mental')}
              className={`py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                activeCategory === 'mental'
                  ? isDark
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                    : 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                  : 'text-slate-400 hover:text-slate-500'
              }`}
            >
              Mental
            </button>
            <button
              onClick={() => setActiveCategory('habits')}
              className={`py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                activeCategory === 'habits'
                  ? isDark
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                    : 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                  : 'text-slate-400 hover:text-slate-500'
              }`}
            >
              Habits
            </button>
            <button
              onClick={() => setActiveCategory('productivity')}
              className={`py-2 text-center rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                activeCategory === 'productivity'
                  ? isDark
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                    : 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                  : 'text-slate-400 hover:text-slate-500'
              }`}
            >
              Work
            </button>
          </div>
        </div>

        {/* Content Box */}
        <div className="min-h-[260px] flex flex-col justify-center py-2">
          
          {/* Category: PHYSICAL */}
          {activeCategory === 'physical' && (
            <div className="space-y-5">
              <div className="flex items-center space-x-2 text-blue-500 font-bold text-xs tracking-wider uppercase">
                <Dumbbell className="w-4 h-4" />
                <span>1. Physical Rejuvenation</span>
              </div>

              <div className="space-y-4">
                {/* Sleep Hours Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-405">
                    <span>Sleep Duration</span>
                    <span className="text-[#007AFF] font-black">{sleep} hours</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="10"
                    step="0.5"
                    value={sleep}
                    onChange={(e) => setSleep(parseFloat(e.target.value))}
                    className={`w-full h-1.5 ${isDark ? 'bg-slate-800' : 'bg-slate-100'} rounded-lg appearance-none cursor-pointer accent-[#007AFF]`}
                  />
                </div>

                {/* Water Hydration */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-405">
                    <span>Daily Water Intake</span>
                    <span className="text-[#007AFF] font-black">{water} glasses</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={water}
                    onChange={(e) => setWater(parseInt(e.target.value))}
                    className={`w-full h-1.5 ${isDark ? 'bg-slate-800' : 'bg-slate-100'} rounded-lg appearance-none cursor-pointer accent-[#007AFF]`}
                  />
                </div>

                {/* Exercise */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-405 block">Weekly Exercise Pacing</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(['sedentary', 'moderate', 'active', 'athletic'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setExercise(lvl)}
                        className={`py-2.5 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          exercise === lvl
                            ? 'border-[#007AFF] bg-[#007AFF] text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Category: MENTAL */}
          {activeCategory === 'mental' && (
            <div className="space-y-5">
              <div className="flex items-center space-x-2 text-indigo-500 font-bold text-xs tracking-wider uppercase">
                <BrainCircuit className="w-4 h-4" />
                <span>2. Mental Wellbeing</span>
              </div>

              <div className="space-y-4">
                {/* Energy awakening */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-450 block">Awakening Energy State</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['sluggish', 'balanced', 'energized'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setEnergy(lvl)}
                        className={`py-2.5 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          energy === lvl
                            ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stress level */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-450 block">Baseline Stress Level</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(['low', 'moderate', 'high', 'critical'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setStress(lvl)}
                        className={`py-2.5 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          stress === lvl
                            ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mindfulness */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-450 block">Mindfulness Practice</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['none', 'occasional', 'daily'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setMindfulness(lvl)}
                        className={`py-2.5 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          mindfulness === lvl
                            ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Category: LIFESTYLE HABITS */}
          {activeCategory === 'habits' && (
            <div className="space-y-5">
              <div className="flex items-center space-x-2 text-emerald-500 font-bold text-xs tracking-wider uppercase">
                <Leaf className="w-4 h-4" />
                <span>3. Nourishment & Digital Habits</span>
              </div>

              <div className="space-y-4">
                {/* Screen Time allocations */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-450 block">Daily Screen Time Bounds</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(['low', 'medium', 'high', 'excessive'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setScreenTime(lvl)}
                        className={`py-2.5 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          screenTime === lvl
                            ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl === 'low' && '<2h'}
                        {lvl === 'medium' && '2-4h'}
                        {lvl === 'high' && '4-7h'}
                        {lvl === 'excessive' && '8h+'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Diet Quality */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-450 block">Diet Quality</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['poor', 'average', 'excellent'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDietQuality(lvl)}
                        className={`py-3 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          dietQuality === lvl
                            ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Category: PRODUCTIVITY */}
          {activeCategory === 'productivity' && (
            <div className="space-y-5">
              <div className="flex items-center space-x-2 text-amber-500 font-bold text-xs tracking-wider uppercase">
                <Award className="w-4 h-4" />
                <span>4. High-Focus Performance & Socials</span>
              </div>

              <div className="space-y-4">
                {/* Focus hours slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-450">
                    <span>Daily Deep Work Duration</span>
                    <span className="text-amber-500 font-black">{focusHours} hours</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={focusHours}
                    onChange={(e) => setFocusHours(parseInt(e.target.value))}
                    className={`w-full h-1.5 ${isDark ? 'bg-slate-800' : 'bg-slate-100'} rounded-lg appearance-none cursor-pointer accent-amber-500`}
                  />
                </div>

                {/* Social connection */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-455 block">External Community Support Level</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['isolated', 'moderate', 'connected'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSocialConnection(lvl)}
                        className={`py-3 text-center font-bold text-xs rounded-xl border capitalize transition-all cursor-pointer ${
                          socialConnection === lvl
                            ? 'border-amber-600 bg-amber-500 text-white shadow-sm'
                            : isDark
                            ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Dynamic bottom controls */}
        <div className={`flex items-center justify-between border-t ${isDark ? 'border-slate-800' : 'border-slate-100'} pt-6 mt-4`}>
          <button
            onClick={handleBack}
            disabled={activeCategory === 'physical'}
            className={`inline-flex items-center space-x-1 text-slate-400 hover:text-slate-800 transition text-xs font-bold cursor-pointer ${activeCategory === 'physical' ? 'opacity-30 cursor-not-allowed' : ''}`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            onClick={handleNext}
            id="onboarding-btn-next"
            className="inline-flex items-center space-x-1.5 bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold py-3 px-6 rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <span>{activeCategory === 'productivity' ? 'Map Your Future Trajectory' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Secure footer */}
      <footer className="w-full text-center py-4">
        <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center justify-center space-x-1">
          <Shield className="w-3.5 h-3.5 text-slate-300 mr-1" />
          <span>Your data is private and secure. We never sell your data.</span>
        </span>
      </footer>
    </div>
  );
}
