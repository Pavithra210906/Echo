import { useState } from 'react';
import { ArrowLeft, ArrowRight, Moon, Flame, Dumbbell, Zap, Glasses, Shield, Check, Monitor, Droplets } from 'lucide-react';
import { AssessmentData } from '../types';

interface GuestAssessmentProps {
  onBack: () => void;
  onSubmit: (data: AssessmentData) => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function GuestAssessment({ onBack, onSubmit, theme }: GuestAssessmentProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  const isDark = theme === 'dark';

  // Local state for each assessment parameter
  const [sleep, setSleep] = useState<number>(6.5);
  const [stress, setStress] = useState<'low' | 'moderate' | 'high' | 'critical'>('moderate');
  const [exercise, setExercise] = useState<'sedentary' | 'moderate' | 'active' | 'athletic'>('moderate');
  const [energy, setEnergy] = useState<'sluggish' | 'balanced' | 'energized'>('balanced');
  const [screenTime, setScreenTime] = useState<'low' | 'medium' | 'high' | 'excessive'>('medium');
  const [water, setWater] = useState<number>(5);

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Gather data and submit
      const finalizedData: AssessmentData = {
        sleep,
        stress,
        exercise,
        energy,
        screenTime,
        water,
      };
      onSubmit(finalizedData);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onBack();
    }
  };

  // Vertical steps items list with their icons
  const sidebarItems = [
    { id: 1, label: 'Sleep', icon: Moon },
    { id: 2, label: 'Stress', icon: Flame },
    { id: 3, label: 'Exercise', icon: Dumbbell },
    { id: 4, label: 'Energy', icon: Zap },
    { id: 5, label: 'Screen Time', icon: Monitor },
    { id: 6, label: 'Water Intake', icon: Droplets },
  ];

  return (
    <div className={`w-full ${isDark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC]' } min-h-screen flex flex-col justify-between font-sans py-8 px-6 transition-colors duration-300`} id="guest-assessment-component">
      {/* Top Header navbar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between pb-6">
        <span className={`font-sans font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>ECHO</span>
        <span className="text-xs font-semibold text-slate-400">Step {step} of {totalSteps}</span>
      </header>

      {/* Main split interactive card */}
      <div className={`max-w-4xl w-full mx-auto my-auto ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] p-8 md:p-10 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch min-h-[500px]`}>
        
        {/* LEFT COLUMN: ACTIVE STEP DETAILS & ILLUSTRATION GRAPHIC (8 of 12) */}
        <div className="md:col-span-8 flex flex-col justify-between space-y-8">
          
          <div className="space-y-6">
            {/* Dynamic Question Copy */}
            <div className="space-y-2">
              {step === 1 && (
                <>
                  <h3 className={`text-xl md:text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>
                    How many hours of sleep did you get last night?
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    This helps us understand your recovery and energy.
                  </p>
                </>
              )}
              {step === 2 && (
                <>
                  <h3 className={`text-xl md:text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>
                    How would you describe your baseline stress limits?
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    Measures nervous system tension and psychological load parameters.
                  </p>
                </>
              )}
              {step === 3 && (
                <>
                  <h3 className={`text-xl md:text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>
                    What is your physical movement level?
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    Cardiovascular stamina spikes protect the heart and burn stress.
                  </p>
                </>
              )}
              {step === 4 && (
                <>
                  <h3 className={`text-xl md:text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>
                    How acts your qualitative energy on waking?
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    Subjective alertness indicates sleep depth quality and metabolic recovery.
                  </p>
                </>
              )}
              {step === 5 && (
                <>
                  <h3 className={`text-xl md:text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>
                    What is your approximate screen time use?
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    Scrolling or passive screen allocation overstimulates the mind.
                  </p>
                </>
              )}
              {step === 6 && (
                <>
                  <h3 className={`text-xl md:text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight leading-tight`}>
                    What is your approximate daily water hydration?
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">
                    Helps optimize metabolic rates, joint health, and vascular viscosity.
                  </p>
                </>
              )}
            </div>

            {/* DYNAMIC SPHERE ARTWORK CENTRAL COMPONENT (Matching Screen 3) */}
            <div className="flex flex-col items-center justify-center py-4">
              <div className={`relative w-44 h-44 rounded-full flex flex-col items-center justify-center overflow-hidden shadow-inner border ${isDark ? 'border-slate-800 bg-gradient-to-b from-slate-900 to-[#131D33]' : 'border-slate-100 bg-gradient-to-b from-slate-50 to-white'}`}>
                
                {/* Embedded SVG Background depending on active parameter step */}
                {step === 1 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center opacity-90">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="41" fill="#0A192F" />
                      <circle cx="50" cy="50" r="32" fill="#172A45" />
                      <path d="M 50 24 A 26 26 0 1 0 76 50 A 20 20 0 1 1 50 24 Z" fill="#FFE082" />
                      <circle cx="28" cy="40" r="1.5" fill="white" opacity="0.8" />
                      <circle cx="68" cy="70" r="1" fill="white" opacity="0.6" />
                      <circle cx="34" cy="65" r="2" fill="white" opacity="0.9" />
                    </svg>
                  </div>
                )}

                {step === 2 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center opacity-90">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="41" fill={isDark ? "#2A1818" : "#FEF2F2"} />
                      <circle cx="50" cy="50" r="32" fill={isDark ? "#481E1E" : "#FEE2E2"} />
                      {/* Stress waves / Fire sparks */}
                      <path d="M 40 70 Q 50 30 60 70 Z" fill="#EF4444" opacity="0.8" />
                      <path d="M 45 70 Q 50 42 55 70 Z" fill="#F97316" opacity="0.9" />
                    </svg>
                  </div>
                )}

                {step === 3 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center opacity-90">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="41" fill={isDark ? "#0D2E20" : "#ECFDF5"} />
                      <polygon points="35,65 65,35 60,30 30,60" fill="#10B981" />
                      <circle cx="30" cy="60" r="6" fill="#047857" />
                      <circle cx="65" cy="35" r="6" fill="#047857" />
                    </svg>
                  </div>
                )}

                {step === 4 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center opacity-90">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="41" fill={isDark ? "#32250F" : "#FFFBEB"} />
                      <circle cx="50" cy="50" r="32" fill={isDark ? "#5D4518" : "#FEF3C7"} />
                      <polygon points="52,24 35,53 49,53 44,76 65,45 50,45" fill="#F59E0B" />
                    </svg>
                  </div>
                )}

                {step === 5 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center opacity-90">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="41" fill={isDark ? "#122543" : "#EFF6FF"} />
                      <rect x="30" y="30" width="40" height="30" rx="4" fill="#3B82F6" />
                      <rect x="35" y="35" width="30" height="20" rx="1" fill="#DBEAFE" />
                      <rect x="46" y="60" width="8" height="8" fill="#1E40AF" />
                    </svg>
                  </div>
                )}

                {step === 6 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center opacity-90">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="41" fill={isDark ? "#0A2035" : "#F0FDF4"} />
                      {/* Water droplets wave */}
                      <path d="M 10 50 Q 30 45 50 50 T 90 50 L 90 91 L 10 91 Z" fill="#38BDF8" opacity="0.6" />
                      <path d="M 10 55 Q 30 50 50 55 T 90 55 L 90 91 L 10 91 Z" fill="#0EA5E9" opacity="0.8" />
                    </svg>
                  </div>
                )}

                {/* Floating Metric Indicator State */}
                <div className="relative z-10 text-center space-y-1">
                  <span className={`block font-sans text-3xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight select-none`}>
                    {step === 1 && `${sleep}`}
                    {step === 2 && `${stress.toUpperCase()}`}
                    {step === 3 && `${exercise.toUpperCase()}`}
                    {step === 4 && `${energy.toUpperCase()}`}
                    {step === 5 && `${screenTime.toUpperCase()}`}
                    {step === 6 && `${water}`}
                  </span>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {step === 1 && 'hours'}
                    {step === 2 && 'stress status'}
                    {step === 3 && 'movement'}
                    {step === 4 && 'vitality level'}
                    {step === 5 && 'screen index'}
                    {step === 6 && 'glasses'}
                  </span>
                </div>
              </div>
            </div>

            {/* INTERACTIVE CONTROLS (Sliders or Option selectors depending on step) */}
            <div className="pt-2">
              {step === 1 && (
                <div className="space-y-3">
                  <input
                    type="range"
                    min="3"
                    max="10"
                    step="0.5"
                    value={sleep}
                    onChange={(e) => setSleep(parseFloat(e.target.value))}
                    className={`w-full h-1.5 ${isDark ? 'bg-slate-800' : 'bg-slate-100'} rounded-lg appearance-none cursor-pointer accent-[#007AFF]`}
                  />
                  {/* Tickmarks line */}
                  <div className="flex justify-between px-1 text-[10px] font-bold text-slate-400 font-mono">
                    <span>3</span>
                    <span>4</span>
                    <span>5</span>
                    <span>6</span>
                    <span>7</span>
                    <span>8</span>
                    <span>9</span>
                    <span>10</span>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-4 gap-2">
                  {(['low', 'moderate', 'high', 'critical'] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setStress(level)}
                      className={`py-3 text-center text-xs font-bold border rounded-xl capitalize transition-all cursor-pointer ${
                        stress === level
                          ? 'border-[#007AFF] bg-[#007AFF] text-white shadow-sm'
                          : isDark
                          ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-4 gap-2">
                  {(['sedentary', 'moderate', 'active', 'athletic'] as const).map((freq) => (
                    <button
                      key={freq}
                      onClick={() => setExercise(freq)}
                      className={`py-3 text-center text-xs font-bold border rounded-xl capitalize transition-all cursor-pointer ${
                        exercise === freq
                          ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                          : isDark
                          ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              )}

              {step === 4 && (
                <div className="grid grid-cols-3 gap-2">
                  {(['sluggish', 'balanced', 'energized'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setEnergy(lvl)}
                      className={`py-3 text-center text-xs font-bold border rounded-xl capitalize transition-all cursor-pointer ${
                        energy === lvl
                          ? 'border-blue-500 bg-blue-500 text-white shadow-sm'
                          : isDark
                          ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              )}

              {step === 5 && (
                <div className="grid grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'excessive'] as const).map((dur) => (
                    <button
                      key={dur}
                      onClick={() => setScreenTime(dur)}
                      className={`py-3 text-center text-xs font-bold border rounded-xl capitalize transition-all cursor-pointer ${
                        screenTime === dur
                          ? 'border-orange-500 bg-orange-500 text-white shadow-sm'
                          : isDark
                          ? 'border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {dur === 'low' && '<2h'}
                      {dur === 'medium' && '2-4h'}
                      {dur === 'high' && '4-7h'}
                      {dur === 'excessive' && '8h+'}
                    </button>
                  ))}
                </div>
              )}

              {step === 6 && (
                <div className="space-y-3">
                  <input
                    type="range"
                    min="2"
                    max="12"
                    step="1"
                    value={water}
                    onChange={(e) => setWater(parseInt(e.target.value))}
                    className={`w-full h-1.5 ${isDark ? 'bg-slate-800' : 'bg-slate-100'} rounded-lg appearance-none cursor-pointer accent-[#007AFF]`}
                  />
                  <div className="flex justify-between px-1 text-[10px] font-bold text-slate-400 font-mono">
                    <span>2 (depleted)</span>
                    <span>4</span>
                    <span>6</span>
                    <span>8 (optimal)</span>
                    <span>10</span>
                    <span>12</span>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Action controller buttons */}
          <div className={`flex items-center justify-between pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'} w-full`}>
            <button
              onClick={prevStep}
              className={`inline-flex items-center space-x-1.5 text-slate-400 ${isDark ? 'hover:text-slate-200' : 'hover:text-slate-850'} transition text-xs font-bold cursor-pointer`}
            >
              <span>Back</span>
            </button>
            <button
              onClick={nextStep}
              id="assessment-btn-next"
              className="bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-bold py-3 px-6 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              <span>Next</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: PROGRESS SIDEBAR CHECKS LIST (4 of 12) (Matching Screen 3 right tracker panel) */}
        <div className={`md:col-span-4 ${isDark ? 'bg-slate-900/40 border-slate-800/80' : 'bg-slate-50/60 border-slate-100'} border rounded-[24px] p-6 flex flex-col justify-center space-y-4`}>
          <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 block mb-2">Assessment steps</span>
          
          <div className="space-y-3">
            {sidebarItems.map((item) => {
              const IconComp = item.icon;
              const isActive = step === item.id;
              const isCompleted = step > item.id;

              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    isActive
                      ? isDark
                        ? 'bg-slate-800 border-slate-700 text-white'
                        : 'bg-white border-slate-200 shadow-sm text-slate-950'
                      : 'border-transparent text-slate-400'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        isActive
                          ? isDark ? 'bg-blue-950/40 text-blue-400' : 'bg-blue-50 text-[#007AFF]'
                          : isCompleted
                          ? isDark ? 'bg-emerald-950/40 text-emerald-400' : 'bg-emerald-50 text-emerald-500'
                          : 'bg-transparent text-slate-500'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <span className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-705'}`}>{item.label}</span>
                  </div>

                  {/* Status Indicator */}
                  {isCompleted ? (
                    <span className="text-emerald-500"><Check className="w-4 h-4 stroke-[3]" /></span>
                  ) : isActive ? (
                    <div className="w-1.5 h-1.5 rounded-full bg-[#007AFF]" />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Subtle footer */}
      <footer className="w-full text-center py-4">
        <span className="text-[10px] font-bold text-slate-400">
          🔒 Your assessment parameters are secure-stored on device offline.
        </span>
      </footer>
    </div>
  );
}
