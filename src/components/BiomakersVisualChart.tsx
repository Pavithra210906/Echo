import { useState } from 'react';
import { Activity, Sparkles, TrendingUp, ShieldAlert, Check } from 'lucide-react';
import { AssessmentData } from '../types';

interface BiomakersVisualChartProps {
  data: AssessmentData;
  theme?: 'light' | 'dark';
}

export default function BiomakersVisualChart({ data, theme }: BiomakersVisualChartProps) {
  const isDark = theme === 'dark';
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Convert categories to numeric scales out of 100
  const sleepVal = data.sleep || 7.5;
  const sleepPercentage = Math.round((sleepVal / 10) * 100);

  const waterVal = data.water || 8;
  const waterPercentage = Math.round((waterVal / 12) * 100);

  const stressPercentage = data.stress === 'low' ? 95 : data.stress === 'moderate' ? 70 : data.stress === 'high' ? 40 : 15;
  const screenPercentage = data.screenTime === 'low' ? 95 : data.screenTime === 'medium' ? 70 : data.screenTime === 'high' ? 35 : 15;
  const focusPercentage = Math.round(((data.focusHours || 5) / 10) * 100);

  // Define metadata for each biometric category with Blue Zone peers comparison averages
  const metrics = [
    {
      id: 'sleep',
      alias: 'Sleep Pattern',
      title: 'Restorative Sleep quality',
      value: `${sleepVal} hr/day`,
      score: sleepPercentage,
      peerAverage: 88, // Blue Zone Average sleep score
      color: 'from-indigo-500 to-purple-500',
      textColor: 'text-purple-400',
      desc: 'Deep resting hours matched against healthy, high-energy benchmarks.'
    },
    {
      id: 'water',
      alias: 'Water Balance',
      title: 'Daily Hydration Intake',
      value: `${waterVal} gl/day`,
      score: waterPercentage,
      peerAverage: 82,
      color: 'from-blue-400 to-cyan-500',
      textColor: 'text-cyan-400',
      desc: 'Systemic hydration level based on daily water glass tracking.'
    },
    {
      id: 'stress',
      alias: 'Stress Resilience',
      title: 'Stress Adaptation Rate',
      value: `${data.stress} stress`,
      score: stressPercentage,
      peerAverage: 75,
      color: 'from-amber-400 to-orange-500',
      textColor: 'text-amber-400',
      desc: 'Your average nervous system resiliency and daily calm reserves.'
    },
    {
      id: 'screen',
      alias: 'Screen Boundaries',
      title: 'Digital Rest Habit',
      value: `${data.screenTime === 'low' ? '<2h' : data.screenTime === 'medium' ? '2-4h' : data.screenTime === 'high' ? '4-7h' : '8h+'} screen`,
      score: screenPercentage,
      peerAverage: 80,
      color: 'from-pink-500 to-rose-500',
      textColor: 'text-rose-400',
      desc: 'Evening device boundary habits that protect your mental energy.'
    },
    {
      id: 'focus',
      alias: 'Focus Pacing',
      title: 'Deep Focused Flow',
      value: `${data.focusHours || 5} hr/work`,
      score: focusPercentage,
      peerAverage: 70,
      color: 'from-emerald-400 to-teal-500',
      textColor: 'text-emerald-400',
      desc: 'Mental stamina rate and ability to stay focused without fatigue.'
    }
  ];

  return (
    <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] p-6 shadow-sm space-y-5`} id="biomarkers-visual-chart">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400">Lifestyle Dial</span>
          <h3 className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} flex items-center space-x-1.5`}>
            <Activity className="w-4.5 h-4.5 text-[#007AFF]" />
            <span>Lifestyle Habits Comparison</span>
          </h3>
          <p className="text-xs text-slate-400 font-semibold">Your habits compared directly to healthy high-performing peer benchmarks (solid vertical marker).</p>
        </div>

        <span className="text-[9px] bg-emerald-50 border border-emerald-100/50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 self-start sm:self-auto">
          Synced
        </span>
      </div>

      {/* Main Bar Chart Stack Container */}
      <div className="space-y-4 pt-1">
        {metrics.map((metric, idx) => {
          const isHovered = hoveredIdx === idx;
          const isOptimal = metric.score >= metric.peerAverage;

          return (
            <div 
              key={metric.id}
              className={`p-3.5 rounded-2xl border transition-all duration-200 ${
                isHovered
                  ? isDark 
                    ? 'bg-slate-900 border-slate-700 shadow-inner' 
                    : 'bg-slate-50 border-slate-250 shadow-inner'
                  : isDark
                    ? 'bg-slate-900/40 border-slate-800/80'
                    : 'bg-white border-slate-100'
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Header metrics */}
              <div className="flex justify-between items-start gap-2 mb-2">
                <div>
                  <span className="text-[8px] uppercase font-mono font-black text-[#94A3B8] block tracking-wide">{metric.alias}</span>
                  <strong className={`text-xs font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} capitalize`}>
                    {metric.title}
                  </strong>
                </div>
                <div className="text-right">
                  <span className={`text-[11px] font-black ${isDark ? 'text-slate-200' : 'text-slate-950'}`}>{metric.value}</span>
                  <span className="block text-[8px] font-mono font-bold text-slate-400">Active Score: {metric.score}%</span>
                </div>
              </div>

              {/* Graphical Segmented Progress bar */}
              <div className="relative h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden my-2">
                
                {/* 1. Blue Zone standard median marker region */}
                <div 
                  style={{ left: `${metric.peerAverage - 2}%` }}
                  className="absolute top-0 bottom-0 w-1 bg-yellow-500/80 z-10"
                  title={`Blue Zone Peer Average: ${metric.peerAverage}%`}
                />
                
                {/* 2. User active performance progress bar */}
                <div 
                  style={{ width: `${metric.score}%` }}
                  className={`absolute top-0 bottom-0 left-0 rounded-full bg-gradient-to-r ${metric.color} transition-all duration-500`}
                />
              </div>

              {/* Sub labels under line */}
              <div className="flex justify-between text-[8px] font-mono font-black text-slate-400">
                <span className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 inline-block" />
                  <span>Peer: {metric.peerAverage}%</span>
                </span>
                <span className={isOptimal ? 'text-emerald-500 flex items-center' : 'text-orange-400 flex items-center'}>
                  {isOptimal ? (
                    <>
                      <Check className="w-2.5 h-2.5 mr-0.5" />
                      <span>OPTIMAL PEER ZONE</span>
                    </>
                  ) : (
                    <span>DEFICIT GAP: -{metric.peerAverage - metric.score}%</span>
                  )}
                </span>
              </div>

              {/* Detailed narrative commentary on hover */}
              <div className={`transition-all duration-200 overflow-hidden ${
                isHovered ? 'max-h-16 opacity-100 mt-2.5 border-t border-slate-100 dark:border-slate-800 pt-2' : 'max-h-0 opacity-0 pointer-events-none'
              }`}>
                <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                  {metric.desc} <span className="text-slate-300 dark:text-slate-600">This directly feeds your composite Future Score model calculations.</span>
                </p>
              </div>

            </div>
          );
        })}
      </div>

      {/* Embedded Mini quick performance lifestyle widget */}
      <div className={`p-4 rounded-2xl ${isDark ? 'bg-indigo-950/20 border-indigo-900/35' : 'bg-indigo-50 border-indigo-100'} border flex items-center space-x-3.5`}>
        <div className={`p-2 rounded-xl bg-indigo-500 text-white`}>
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="font-sans">
          <h4 className={`text-xs font-black ${isDark ? 'text-slate-200' : 'text-slate-900'} leading-none`}>Habit Synergy Model</h4>
          <p className="text-[10px] text-slate-400 font-semibold leading-tight mt-1">
            Your lifestyle predictors are weighted based on continuous sleep, hydration profiles, and restorative screen habits.
          </p>
        </div>
      </div>
    </div>
  );
}
