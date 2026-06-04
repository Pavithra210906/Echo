import { ArrowLeft, Lock, CheckCircle, Shield, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { AssessmentData } from '../types';
import { queryMLPredictions } from '../ml_engine';

interface DemoResultsProps {
  data: AssessmentData;
  onUnlockFullReport: () => void;
  onBack: () => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function DemoResults({ data, onUnlockFullReport, onBack, theme }: DemoResultsProps) {
  const { score, burnout } = queryMLPredictions(data);

  const isDark = theme === 'dark';

  // Categorize
  const getScoreRating = (val: number) => {
    if (val >= 80) return { label: 'Excellent', color: 'text-emerald-500' };
    if (val >= 60) return { label: 'Good', color: 'text-blue-500' };
    return { label: 'Fair', color: 'text-amber-500' };
  };

  const getBurnoutRating = (val: number) => {
    if (val >= 70) return { label: 'Critical', color: 'text-red-500' };
    if (val >= 40) return { label: 'Moderate', color: 'text-amber-500' };
    return { label: 'Low', color: 'text-emerald-500' };
  };

  const scoreRating = getScoreRating(score);
  const burnoutRating = getBurnoutRating(burnout);

  // SVG calculations for gauges
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const scoreStrokeDashoffset = circumference - (score / 100) * circumference;
  const burnoutStrokeDashoffset = circumference - (burnout / 100) * circumference;

  return (
    <div className={`w-full ${isDark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC]' } min-h-screen flex flex-col justify-between font-sans py-10 px-6 transition-colors duration-300 animate-fade-in`} id="demo-results-component">
      {/* Header */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-start">
        <button
          onClick={onBack}
          className={`inline-flex items-center space-x-2 ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'} transition text-sm font-semibold cursor-pointer`}
        >
          <ArrowLeft className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>Back</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl w-full mx-auto my-auto space-y-8 py-6">
        <div className="text-center space-y-2">
          <h2 className={`text-3xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
            Here's your demo Future Score
          </h2>
          <p className="text-slate-400 text-xs font-semibold">
            Complete your profile to unlock your full report.
          </p>
        </div>

        {/* The 2x2 layout panel or columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT WIDGETS COLUMN (7 of 12) */}
          <div className="md:col-span-7 space-y-6 flex flex-col justify-between">
            {/* Split row for Gauges */}
            <div className="grid grid-cols-2 gap-4">
              
              {/* Score Meter Card */}
              <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200/60'} border rounded-[32px] p-6 flex flex-col items-center text-center space-y-4 shadow-sm`}>
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#94A3B8]">Future Score</span>
                
                {/* Ring SVG circle */}
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    {/* Background track */}
                    <circle cx="50" cy="50" r={radius} stroke={isDark ? "#1F2937" : "#F1F5F9"} strokeWidth="8" fill="transparent" />
                    {/* Active foreground */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      stroke="#007AFF"
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={scoreStrokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className={`absolute font-sans text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
                    {score}
                  </div>
                </div>

                <div className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {score}/100 • <span className={scoreRating.color}>{scoreRating.label}</span>
                </div>
              </div>

              {/* Burnout Risk Card */}
              <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200/60'} border rounded-[32px] p-6 flex flex-col items-center text-center space-y-4 shadow-sm`}>
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#94A3B8]">Future Risk</span>
                
                {/* Ring SVG circle */}
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    {/* Background track */}
                    <circle cx="50" cy="50" r={radius} stroke={isDark ? "#1F2937" : "#F1F5F9"} strokeWidth="8" fill="transparent" />
                    {/* Active foreground */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      stroke="#FAB005"
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={burnoutStrokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute font-sans text-2xl font-black text-rose-500 tracking-tight">
                    {burnout}%
                  </div>
                </div>

                <div className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {burnout}% • <span className={burnoutRating.color}>{burnoutRating.label}</span>
                </div>
              </div>

            </div>

            {/* Sparkline Future Trend widget (Apple Health styled) */}
            <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200/60'} border rounded-[24px] p-5 flex items-center justify-between shadow-sm`}>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#94A3B8] block">Future Trend</span>
                <span className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} flex items-center space-x-1.5`}>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>Improving Trajectory</span>
                </span>
                <span className="text-[10px] text-slate-400 font-semibold block">Compound biometrics projections indicate growth capacity.</span>
              </div>
              
              {/* Apple style sparkline graph placeholder SVG (upward trend) */}
              <div className="w-24 h-10">
                <svg viewBox="0 0 100 30" className="w-full h-full">
                  <path
                    d="M 10 25 L 25 22 L 40 23 L 55 18 L 70 12 L 85 8 L 95 4"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="95" cy="4" r="3.5" fill="#10B981" />
                </svg>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: LOCKED FULL SECTIONS (5 of 12) */}
          <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200/60'} border rounded-[32px] p-6 flex flex-col justify-between relative shadow-sm overflow-hidden min-h-[300px]`}>
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-[#94A3B8] block mb-4">Locked Advanced Insights</span>
            
            {/* Blur locked categories list container */}
            <div className="space-y-3 filter blur-[2px] pointer-events-none opacity-50">
              
              {/* Item 1 */}
              <div className={`flex items-center justify-between p-3 border ${isDark ? 'border-slate-800' : 'border-slate-100'} rounded-xl`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-7 h-7 rounded-lg ${isDark ? 'bg-indigo-950/40 text-indigo-400' : 'bg-indigo-50 text-indigo-600'} flex items-center justify-center`}>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>Future Projection</span>
                </div>
                <span className="text-xs font-bold text-slate-400">Locked</span>
              </div>

              {/* Item 2 */}
              <div className={`flex items-center justify-between p-3 border ${isDark ? 'border-slate-800' : 'border-slate-100'} rounded-xl`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-7 h-7 rounded-lg ${isDark ? 'bg-teal-950/40 text-teal-400' : 'bg-teal-50 text-teal-600'} flex items-center justify-center`}>
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>Personalized Habits</span>
                </div>
                <span className="text-xs font-bold text-slate-400">Locked</span>
              </div>

              {/* Item 3 */}
              <div className={`flex items-center justify-between p-3 border ${isDark ? 'border-slate-800' : 'border-slate-100'} rounded-xl`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-7 h-7 rounded-lg ${isDark ? 'bg-rose-950/40 text-rose-400' : 'bg-rose-50 text-rose-600'} flex items-center justify-center`}>
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>Future Score History</span>
                </div>
                <span className="text-xs font-bold text-slate-400">Locked</span>
              </div>

            </div>

            {/* Lock central overlay banner */}
            <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center text-center p-6 ${isDark ? 'bg-slate-900/80' : 'bg-white/70'} backdrop-blur-[1px]`}>
              <div className={`w-10 h-10 rounded-2xl ${isDark ? 'bg-blue-950/50 text-blue-400' : 'bg-blue-50 text-[#007AFF]'} flex items-center justify-center shadow-sm mb-3`}>
                <Lock className="w-4.5 h-4.5" />
              </div>
              <h4 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>Unlock Premium Longevity Metrics</h4>
              <p className="text-[10px] text-slate-400 font-semibold max-w-xs mt-1">
                Complete your dashboard setup to access trajectory models, daily trackers, and active habit formulas.
              </p>
            </div>

          </div>

        </div>

        {/* Big Action bottom button (Conversion) */}
        <div className="max-w-md mx-auto pt-4 space-y-4 text-center">
          <button
            id="demo-results-cta-signup"
            onClick={onUnlockFullReport}
            className="w-full bg-[#007AFF] hover:bg-blue-600 active:bg-blue-700 text-white text-xs font-bold py-4 px-6 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Unlock Full Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center justify-center space-x-1">
            <Shield className="w-3.5 h-3.5 text-slate-300 mr-1" />
            <span>🔒 Your data is private and secure. We'll carry your score over.</span>
          </span>
        </div>

      </div>

      {/* Footer standard spacing */}
      <footer className="py-2" />
    </div>
  );
}
