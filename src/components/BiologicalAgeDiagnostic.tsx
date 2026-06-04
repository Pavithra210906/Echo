import React, { useState, useMemo } from 'react';
import { Heart, Sparkles, TrendingDown, TrendingUp, Info, HelpCircle, Activity, Hourglass, Zap, ShieldAlert, BadgeCheck } from 'lucide-react';
import { AssessmentData } from '../types';

interface BiologicalAgeDiagnosticProps {
  data: AssessmentData;
  theme?: 'light' | 'dark';
}

export default function BiologicalAgeDiagnostic({ data, theme }: BiologicalAgeDiagnosticProps) {
  const isDark = theme === 'dark';
  
  // Interactive Custom Dial States
  const [chronologicalAge, setChronologicalAge] = useState<number>(35);
  
  // Custom Biometric Add-on Toggles representing modern longevity science factors
  const [nadPrecursor, setNadPrecursor] = useState<boolean>(false); // NAD+ / NMN
  const [calorieRestriction, setCalorieRestriction] = useState<boolean>(false); // Autophagy Activation
  const [coldPlunge, setColdPlunge] = useState<boolean>(false); // Cold Shock Proteins
  const [circadianBlocker, setCircadianBlocker] = useState<boolean>(false); // Melatonin Wave Aligners

  // Dynamically compute the baseline offset from the assessment data
  const baseOffset = useMemo(() => {
    let offset = 0;
    
    // Sleep contribution
    if (data.sleep >= 7.5 && data.sleep <= 8.5) {
      offset -= 3.2; // optimal sleep reduces bio age
    } else if (data.sleep < 6) {
      offset += 4.5; // sleep deprivation ages cells
    } else if (data.sleep < 7) {
      offset += 1.8;
    }

    // Stress contribution (cortisol speedup)
    if (data.stress === 'low') {
      offset -= 2.0;
    } else if (data.stress === 'high') {
      offset += 3.5;
    } else if (data.stress === 'critical') {
      offset += 5.8;
    }

    // Exercise contribution
    if (data.exercise === 'athletic') {
      offset -= 4.0;
    } else if (data.exercise === 'active') {
      offset -= 2.5;
    } else if (data.exercise === 'sedentary') {
      offset += 4.2;
    }

    // Screen exposure
    if (data.screenTime === 'low') {
      offset -= 1.0;
    } else if (data.screenTime === 'excessive') {
      offset += 3.0;
    }

    // Water/Hydration cell volume
    if (data.water >= 8) {
      offset -= 1.5;
    } else if (data.water < 5) {
      offset += 2.0;
    }

    return offset;
  }, [data]);

  // Compute total modifier offsets from custom scientific toggles
  const dynamicModifiers = useMemo(() => {
    let offset = 0;
    if (nadPrecursor) offset -= 1.8;       // Sirtuin enzyme cofactors
    if (calorieRestriction) offset -= 2.2; // AMPK Autophagy stimulation
    if (coldPlunge) offset -= 1.2;         // Brown adipose thermogenesis activation
    if (circadianBlocker) offset -= 0.8;     // Pineal sleep cycle alignment
    return offset;
  }, [nadPrecursor, calorieRestriction, coldPlunge, circadianBlocker]);

  // Final Biological Age
  const biologicalAge = useMemo(() => {
    const rawAge = chronologicalAge + baseOffset + dynamicModifiers;
    // Biological age can't be impossibly lower or higher than safe bounds
    return parseFloat(Math.max(18, Math.min(chronologicalAge + 12, rawAge)).toFixed(1));
  }, [chronologicalAge, baseOffset, dynamicModifiers]);

  const ageDelta = parseFloat((chronologicalAge - biologicalAge).toFixed(1));
  const isOptimal = ageDelta > 0;

  // Pace of Senescence (Aging Speed)
  // Standard rate is 1.0 biological year per chronological year.
  const pacingRate = useMemo(() => {
    const baselineFactor = 1.0;
    const computedFactor = baselineFactor + (baseOffset + dynamicModifiers) / 25;
    return parseFloat(Math.max(0.65, Math.min(1.45, computedFactor)).toFixed(2));
  }, [baseOffset, dynamicModifiers]);

  // Biological aging speed category prediction
  const biologicalClassification = useMemo(() => {
    if (pacingRate < 0.8) return { label: 'Optimal Trajectory', desc: 'Outstanding habits are slowing your biological clock down.', color: 'text-emerald-500' };
    if (pacingRate < 1.0) return { label: 'Balanced / Healthy Track', desc: 'Healthy balance, minimal stress impact on biological aging.', color: 'text-indigo-500' };
    if (pacingRate < 1.15) return { label: 'Typical Time Pace', desc: 'Normal chronological pacing. Simple improvements can elevate your score.', color: 'text-slate-500' };
    return { label: 'Accelerated Aging Risk', desc: 'Sustained fatigue indicators suggest faster biological pacing. Boost simple habits soon!', color: 'text-rose-500' };
  }, [pacingRate]);

  return (
    <div className={`border rounded-[32px] p-6 shadow-sm space-y-6 transition-all duration-300 ${
      isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'
    }`} id="biological-wellness-age-deconstructor">
      
      {/* Top Header Panel */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center">
            <Hourglass className="w-3.5 h-3.5 text-blue-500 mr-1 animate-spin-slow" />
            AI Biological Age Estimator
          </span>
          <h3 className={`font-sans font-black text-lg ${isDark ? 'text-white' : 'text-slate-950'} leading-snug mt-1`}>
            AI Biological Age Clock
          </h3>
        </div>
        
        <span className={`text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wide border ${
          isOptimal 
            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50' 
            : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-450'
        }`}>
          {isOptimal ? `${ageDelta} Years Saved` : `+${Math.abs(ageDelta)} Year Delta`}
        </span>
      </div>

      {/* Main Dual Dials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left Side: Drag Dial Indicator for Chronological age */}
        <div className="md:col-span-5 space-y-4">
          <div className="space-y-1">
            <label className={`text-xs font-black ${isDark ? 'text-slate-300' : 'text-slate-700'} block`}>
              Chronological Age: <span className="font-mono text-base text-blue-600 font-black">{chronologicalAge} years</span>
            </label>
            <p className="text-[10px] text-slate-400 font-semibold">Slide to set your current clock age.</p>
          </div>

          <div className="relative py-2 flex items-center">
            <input
              type="range"
              min="18"
              max="90"
              value={chronologicalAge}
              onChange={(e) => setChronologicalAge(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
            />
          </div>

          {/* Core dynamic age offsets based on lifestyle list */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-4 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-2.5 text-xs text-slate-500 font-semibold">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-1">Wellness Focus Offsets</span>
            
            <div className="flex justify-between items-center">
              <span>Restorative Sleep Impact (Sleep)</span>
              <span className={baseOffset < 0 ? 'text-emerald-600 font-mono font-bold' : 'text-rose-500 font-mono font-bold'}>
                {baseOffset < 0 ? '-3.2 yr' : '+4.5 yr'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span>Stress Level Impact (Stress)</span>
              <span className={data.stress === 'low' ? 'text-emerald-600 font-mono font-bold' : 'text-rose-500 font-mono font-bold'}>
                {data.stress === 'low' || data.stress === 'moderate' ? '-2.0 yr' : '+4.8 yr'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span>Physical Movement Impact (Exercise)</span>
              <span className={data.exercise === 'athletic' || data.exercise === 'active' ? 'text-emerald-600 font-mono font-bold' : 'text-rose-500 font-mono font-bold'}>
                {data.exercise === 'athletic' ? '-4.0 yr' : data.exercise === 'active' ? '-2.5 yr' : '+4.2 yr'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Visual Double Circle Biological Age and Aging Pacing */}
        <div className="md:col-span-7 flex flex-col items-center justify-center p-6 bg-slate-50/70 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800 rounded-3xl relative overflow-hidden">
          
          <div className="flex items-center space-x-8">
            <div className="text-center space-y-1">
              <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">Biological Age</span>
              <div className="text-5xl font-black text-rose-600 dark:text-rose-400 tracking-tighter">
                {biologicalAge}
              </div>
              <span className="block text-[9px] text-slate-400 font-bold">Years Biological</span>
            </div>

            {/* Glowing vertical connector strip */}
            <div className="h-10 w-0.5 bg-slate-200 dark:bg-slate-800" />

            <div className="text-center space-y-1">
              <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">Pace of Aging</span>
              <div className={`text-4xl font-black tracking-tight ${pacingRate < 1 ? 'text-emerald-600' : 'text-amber-500'}`}>
                {pacingRate}x
              </div>
              <span className="block text-[9px] text-slate-400 font-bold">Years aged per cal year</span>
            </div>
          </div>

          {/* Aging Pacing Classifier */}
          <div className="mt-5 text-center border-t border-slate-100 dark:border-slate-800 pt-3.5 space-y-1 max-w-sm">
            <strong className={`block text-xs font-black ${biologicalClassification.color} uppercase tracking-wide flex items-center justify-center space-x-1`}>
              {pacingRate < 1.0 ? <BadgeCheck className="w-4 h-4 text-emerald-500" /> : <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />}
              <span>{biologicalClassification.label}</span>
            </strong>
            <p className="text-[10px] text-slate-400 font-semibold leading-normal">
              {biologicalClassification.desc}
            </p>
          </div>

        </div>

      </div>

      {/* Longevity Modifiers & Longevity Hacks Sliders */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-850">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-indigo-700 dark:text-blue-400 uppercase tracking-wide mb-3">
          <Zap className="w-4 h-4 text-blue-500 animate-pulse" />
          <span>Interactive Habit Boosters (Simulate Advanced Micro-Habits)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          
          <button
            onClick={() => setNadPrecursor(prev => !prev)}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              nadPrecursor
                ? 'bg-blue-50 border-blue-200 text-blue-900 shadow-sm dark:bg-slate-900/80 dark:border-blue-900/60'
                : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50 dark:bg-transparent dark:border-slate-800 dark:text-slate-400'
            }`}
          >
            <div className="flex justify-between items-start">
              <strong className="block text-xs font-black">Cellular Recharge</strong>
              <input type="checkbox" checked={nadPrecursor} readOnly className="w-3.5 h-3.5" />
            </div>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5 font-semibold">Stamina support and daily systemic focus. [Age: -1.8y]</p>
          </button>

          <button
            onClick={() => setCalorieRestriction(prev => !prev)}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              calorieRestriction
                ? 'bg-blue-50 border-blue-200 text-blue-900 shadow-sm dark:bg-slate-900/80 dark:border-blue-900/60'
                : 'bg-white border-slate-100 text-slate-650 hover:bg-slate-50 dark:bg-transparent dark:border-slate-800 dark:text-slate-400'
            }`}
          >
            <div className="flex justify-between items-start">
              <strong className="block text-xs font-black">Structured Fasting</strong>
              <input type="checkbox" checked={calorieRestriction} readOnly className="w-3.5 h-3.5" />
            </div>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5 font-semibold">Intermittent routines that clear sluggishness. [Age: -2.2y]</p>
          </button>

          <button
            onClick={() => setColdPlunge(prev => !prev)}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              coldPlunge
                ? 'bg-blue-50 border-blue-200 text-blue-900 shadow-sm dark:bg-slate-900/80 dark:border-blue-900/60'
                : 'bg-white border-slate-100 text-slate-650 hover:bg-slate-50 dark:bg-transparent dark:border-slate-800 dark:text-slate-400'
            }`}
          >
            <div className="flex justify-between items-start">
              <strong className="block text-xs font-black">Cold Shower Reset</strong>
              <input type="checkbox" checked={coldPlunge} readOnly className="w-3.5 h-3.5" />
            </div>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5 font-semibold">Builds physical resistance against tension. [Age: -1.2y]</p>
          </button>

          <button
            onClick={() => setCircadianBlocker(prev => !prev)}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              circadianBlocker
                ? 'bg-blue-50 border-blue-200 text-blue-900 shadow-sm dark:bg-slate-900/80 dark:border-blue-900/60'
                : 'bg-white border-slate-100 text-slate-650 hover:bg-slate-50 dark:bg-transparent dark:border-slate-800 dark:text-slate-400'
            }`}
          >
            <div className="flex justify-between items-start">
              <strong className="block text-xs font-black">Screen-Free Evening</strong>
              <input type="checkbox" checked={circadianBlocker} readOnly className="w-3.5 h-3.5" />
            </div>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5 font-semibold">Guards rest quality from late screen lights. [Age: -0.8y]</p>
          </button>

        </div>
      </div>
      
    </div>
  );
}
