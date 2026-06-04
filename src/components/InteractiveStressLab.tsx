import React, { useState, useEffect, useRef } from 'react';
import { Brain, Heart, Zap, Sparkles, Timer, Play, Square, Activity, Info, Trophy, RotateCcw } from 'lucide-react';
import { AssessmentData } from '../types';

interface InteractiveStressLabProps {
  data: AssessmentData;
  theme?: 'light' | 'dark';
}

export default function InteractiveStressLab({ data, theme }: InteractiveStressLabProps) {
  const isDark = theme === 'dark';
  const [labTab, setLabTab] = useState<'coherence' | 'reaction'>('coherence');

  // Coherence Session State
  const [coherenceActive, setCoherenceActive] = useState<boolean>(false);
  const [breathePhase, setBreathePhase] = useState<'inhale' | 'hold-in' | 'exhale' | 'hold-out'>('inhale');
  const [breatheProgress, setBreatheProgress] = useState<number>(0); // 0 to 100%
  const [simulatedHR, setSimulatedHR] = useState<number>(72);
  const [coherenceScore, setCoherenceScore] = useState<number>(45);
  const [sessionTime, setSessionTime] = useState<number>(0);
  const [inhaleCount, setInhaleCount] = useState<number>(0);

  // SVG Waveform Graph State
  const [wavePoints, setWavePoints] = useState<number[]>(Array(50).fill(50));
  const wavePointsRef = useRef<number[]>(Array(50).fill(50));

  // Reaction Game State
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [gameStage, setGameStage] = useState<'idle' | 'waiting' | 'glowing' | 'clicked'>('idle');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [averageReaction, setAverageReaction] = useState<number[]>([]);
  const [gameStateMsg, setGameStateMsg] = useState<string>('Test your stress-regulated neuro-response time.');
  const [bestScore, setBestScore] = useState<number | null>(null);
  const stimulusTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // --- COHERENCE SIMULATED SIGNAL INTERACTION ---
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (coherenceActive) {
      interval = setInterval(() => {
        // Dynamic seconds tracker
        setSessionTime(prev => prev + 1);

        // Breathing cycle: cycle of 16 seconds (Inhale 4s, Hold 4s, Exhale 4s, Hold 4s)
        setBreatheProgress(prev => {
          const next = prev + 6.25; // Steps of 6.25% per second (1/16)
          if (next >= 100) {
            return 0;
          }
          return next;
        });
      }, 1000);
    } else {
      setBreatheProgress(0);
      setBreathePhase('inhale');
    }
    return () => clearInterval(interval);
  }, [coherenceActive]);

  // Determine breathing phrase and sync simulated HRV metrics
  useEffect(() => {
    if (!coherenceActive) return;

    // 0-25%: Inhale, 25-50%: Hold, 50-75%: Exhale, 75-100%: Hold
    if (breatheProgress < 25) {
      setBreathePhase('inhale');
      setSimulatedHR(prev => Math.min(84, prev + 1.5)); // Heart rate accelerates slightly with inhale
    } else if (breatheProgress < 50) {
      setBreathePhase('hold-in');
      setSimulatedHR(prev => Math.max(76, prev - 0.5));
    } else if (breatheProgress < 75) {
      setBreathePhase('exhale');
      setSimulatedHR(prev => Math.max(62, prev - 2)); // Heart rate decelerates on exhale (parasympathetic tone)
    } else {
      setBreathePhase('hold-out');
      setSimulatedHR(prev => Math.min(68, prev + 0.8));
    }

    if (breatheProgress === 0) {
      setInhaleCount(c => c + 1);
    }

    // Direct Coherence Scores up based on how long sessions have run
    setCoherenceScore(prev => {
      const target = 94; // Perfect sinusoidal coordination state
      const rate = 1.2;
      return Math.min(target, Math.round(prev + rate));
    });
  }, [breatheProgress, coherenceActive]);

  // Waveform Graph Generator - updates 20 times per second for dynamic real-time oscilloscope feedback
  useEffect(() => {
    const timer = setInterval(() => {
      let nextY = 50;

      if (coherenceActive) {
        // Calculate dynamic wave amplitude
        const time = Date.now() / 320;
        const breathingFactor = breathePhase === 'inhale' ? 1.5 : breathePhase === 'exhale' ? -1.5 : 0.2;
        
        // Coherent Sinusoidal rhythm
        const hrvSignal = Math.sin(time) * 18 * (coherenceScore / 60);
        const baselineFluctuation = Math.sin(time * 0.1) * 4;
        const heartBeatSpike = (Date.now() % 800 < 60) ? -24 : 0; // Simulated pulse beat spike
        nextY = 50 + hrvSignal + baselineFluctuation + heartBeatSpike;
      } else {
        // Random jagged/erratic cortisol stress wave baseline
        const time = Date.now() / 200;
        const chaos = Math.sin(time) * 8 + Math.cos(time * 2.3) * 6 + (Math.random() - 0.5) * 4;
        const heartBeatSpike = (Date.now() % 1000 < 80) ? -20 : 0; 
        nextY = 60 + chaos + heartBeatSpike;
      }

      // Roll points left
      const points = [...wavePointsRef.current];
      points.shift();
      points.push(nextY);
      wavePointsRef.current = points;
      setWavePoints(points);
    }, 50);

    return () => clearInterval(timer);
  }, [coherenceActive, breathePhase, coherenceScore]);

  // Reset coherence session metrics
  const resetCoherence = () => {
    setCoherenceActive(false);
    setSessionTime(0);
    setInhaleCount(0);
    setCoherenceScore(45);
    setSimulatedHR(72);
  };


  // --- STRESS REACTION REACTION-TIME EXPERIMENT ---
  const startReactionTest = () => {
    if (stimulusTimerRef.current) clearTimeout(stimulusTimerRef.current);
    setGameActive(true);
    setGameStage('waiting');
    setReactionTime(null);
    setGameStateMsg('Focus on the biometric buffer pad below. Press as soon as it flashes emerald green!');

    // Random trigger delay between 1.5 and 5 seconds
    const randomDelay = Math.random() * 3500 + 1500;
    stimulusTimerRef.current = setTimeout(() => {
      setGameStage('glowing');
      startTimeRef.current = Date.now();
    }, randomDelay);
  };

  const pressMainPad = () => {
    if (gameStage === 'idle') {
      startReactionTest();
      return;
    }

    if (gameStage === 'waiting') {
      // Too early! Cortisol spike!
      if (stimulusTimerRef.current) clearTimeout(stimulusTimerRef.current);
      setGameStage('idle');
      setGameStateMsg('Trigger error! Clicked too early. This stimulates sympathetic tension. Take a deep breath and retry!');
      return;
    }

    if (gameStage === 'glowing') {
      const duration = Date.now() - startTimeRef.current;
      setReactionTime(duration);
      setAverageReaction(prev => [...prev, duration]);
      setGameStage('clicked');
      setBestScore(prev => prev === null || duration < prev ? duration : prev);

      let evaluation = '';
      if (duration < 200) {
        evaluation = 'Excellent response time! Exceptional mental focus and low fatigue. Estimated Focus Age: 18.';
      } else if (duration < 280) {
        evaluation = 'Centered and calm. Sound cognitive focus. Estimated Focus Age: 25 - 32.';
      } else if (duration < 380) {
        evaluation = 'Standard reaction speed. Normal daily tiredness level. Estimated Focus Age: 38 - 45.';
      } else {
        evaluation = 'Delayed response. High fatigue indicators detected. Let\'s do a quick breathing exercise to reset.';
      }
      setGameStateMsg(`Response captured: ${duration} ms! ${evaluation}`);
    }

    if (gameStage === 'clicked') {
      // Restart next trial
      startReactionTest();
    }
  };

  const abandonTest = () => {
    if (stimulusTimerRef.current) clearTimeout(stimulusTimerRef.current);
    setGameActive(false);
    setGameStage('idle');
    setReactionTime(null);
    setGameStateMsg('Test your stress-regulated neuro-response time.');
  };

  const getCoherenceGrade = () => {
    if (coherenceScore > 88) return 'Excellent';
    if (coherenceScore > 75) return 'Stable & Balanced';
    if (coherenceScore > 60) return 'Moderate Restorative';
    return 'Tense / Needs Rest';
  };

  // Convert array averages
  const computedAvg = averageReaction.length > 0 
    ? Math.round(averageReaction.reduce((a, b) => a + b, 0) / averageReaction.length) 
    : null;

  return (
    <div className={`border rounded-[32px] p-6 shadow-sm space-y-6 transition-colors duration-300 ${
      isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'
    }`} id="longevity-realtime-interactive-stress-lab">
      
      {/* Header telemetry info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-indigo-600 dark:text-blue-400">
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest font-mono">Real-Time Biofeedback Laboratory</span>
          </div>
          <h3 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>
            Vagal Tone & Cardiac Coherence Lab
          </h3>
          <p className="text-xs text-slate-400 font-semibold max-w-xl">
            Directly stabilize sympathetic overdrive. Toggle realtime visualizer tabs to calibrate neuro-cardiac resilience variables.
          </p>
        </div>

        {/* Small tabs button switch */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl space-x-1 shrink-0 self-start md:self-auto">
          <button
            onClick={() => setLabTab('coherence')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              labTab === 'coherence'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-505 text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Cardiac Coherence
          </button>
          <button
            onClick={() => setLabTab('reaction')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              labTab === 'reaction'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-505 text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Neuro-Reaction Test
          </button>
        </div>
      </div>

      {/* --- TAB A: CARDIAC COHERENCE BREATH SYNCHRONIZER --- */}
      {labTab === 'coherence' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left: Dynamic interactive coach illustration */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-50/70 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850 rounded-2xl relative h-[280px] overflow-hidden">
            
            {/* Visual breathing guide helper bubble */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              
              {/* Concentric outer circle expanding in real-time */}
              <div 
                style={{
                  transform: `scale(${
                    coherenceActive 
                      ? breathePhase === 'inhale' 
                        ? 1.0 + (breatheProgress / 25) * 1.1 // expands
                        : breathePhase === 'hold-in' 
                        ? 2.1 // holds
                        : breathePhase === 'exhale' 
                        ? 2.1 - ((breatheProgress - 50) / 25) * 1.1 // contracts
                        : 1.0 // holds at low
                      : 1.0
                  })`,
                  transition: coherenceActive ? 'transform 1s linear' : 'transform 0.5s ease',
                  opacity: coherenceActive ? 0.08 : 0.03
                }}
                className="w-24 h-24 rounded-full bg-[#007AFF] pointer-events-none"
              />

              <div 
                style={{
                  transform: `scale(${
                    coherenceActive 
                      ? breathePhase === 'inhale' 
                        ? 1.0 + (breatheProgress / 25) * 0.7 
                        : breathePhase === 'hold-in' 
                        ? 1.7 
                        : breathePhase === 'exhale' 
                        ? 1.7 - ((breatheProgress - 50) / 25) * 0.7 
                        : 1.0 
                      : 1.0
                  })`,
                  transition: coherenceActive ? 'transform 1s linear' : 'transform 0.5s ease',
                  opacity: coherenceActive ? 0.15 : 0.06
                }}
                className="w-24 h-24 rounded-full bg-indigo-500 pointer-events-none absolute"
              />

              {/* Central instruction text focus area */}
              <div 
                style={{
                  transform: `scale(${
                    coherenceActive 
                      ? breathePhase === 'inhale' 
                        ? 1.0 + (breatheProgress / 25) * 0.2
                        : breathePhase === 'hold-in' 
                        ? 1.2
                        : breathePhase === 'exhale' 
                        ? 1.2 - ((breatheProgress - 50) / 25) * 0.2
                        : 1.0
                      : 1.0
                  })`,
                  transition: coherenceActive ? 'transform 1s linear' : 'transform 0.3s ease'
                }}
                className="w-20 h-20 rounded-full bg-white dark:bg-slate-850 shadow-md border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center z-10"
              >
                {!coherenceActive ? (
                  <Heart className="w-7 h-7 text-indigo-500 animate-pulse" />
                ) : (
                  <div className="space-y-0.5">
                    <span className="block text-[8px] font-black uppercase text-slate-400 font-mono">
                      {breathePhase === 'inhale' && 'Inhale'}
                      {breathePhase === 'hold-in' && 'Hold'}
                      {breathePhase === 'exhale' && 'Exhale'}
                      {breathePhase === 'hold-out' && 'Rest'}
                    </span>
                    <strong className="block text-xs font-black text-[#007AFF] font-mono leading-none">
                      {breathePhase === 'inhale' && '4 sec'}
                      {breathePhase === 'hold-in' && '4 sec'}
                      {breathePhase === 'exhale' && '4 sec'}
                      {breathePhase === 'hold-out' && '4 sec'}
                    </strong>
                  </div>
                )}
              </div>

            </div>

            {/* Bottom active indicators and controls */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-20">
              <div className="text-[10px] font-mono font-bold text-slate-400">
                {coherenceActive ? (
                  <span className="flex items-center text-emerald-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-1.5 animate-ping" />
                    Pacing Active
                  </span>
                ) : (
                  <span>Ready to start</span>
                )}
              </div>
              <div className="flex space-x-2">
                {!coherenceActive ? (
                  <button
                    onClick={() => { setCoherenceActive(true); setCoherenceScore(45); }}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-[#007AFF] hover:bg-blue-600 text-white rounded-xl text-xs font-extrabold cursor-pointer transition shadow"
                  >
                    <Play className="w-3 h-3" />
                    <span>Start Pacer</span>
                  </button>
                ) : (
                  <button
                    onClick={resetCoherence}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-650 text-red-600 rounded-xl text-xs font-extrabold cursor-pointer transition"
                  >
                    <Square className="w-3 h-3" />
                    <span>Stop Pacer</span>
                  </button>
                )}
              </div>
            </div>

            {/* Top absolute indicator for cycle details */}
            {coherenceActive && (
              <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm border border-slate-800 text-[9px] text-[#007AFF] font-black font-mono px-2 py-0.5 rounded">
                Cycle Step: {Math.floor((breatheProgress / 100) * 16)}s / 16s
              </div>
            )}

          </div>

          {/* Right: Dynamic oscillograph waveform SVG feed and bio-score indicators */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Dynamic Oscillograph SVG Display */}
            <div className="p-4 bg-slate-950 dark:bg-black rounded-2xl border border-slate-800 relative overflow-hidden h-[150px]">
              
              {/* Waveform labels */}
              <div className="absolute top-2 left-3 flex justify-between items-center right-3 z-10">
                <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest flex items-center">
                  <Activity className="w-3 h-3 mr-1 text-slate-400" />
                  Stress & Pulse Rhythm Visualizer
                </span>
                <span className={`text-[8px] font-mono font-black ${coherenceActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {coherenceActive ? 'Rhythm State: Calm & Stable' : 'Rhythm State: Higher stress pattern'}
                </span>
              </div>

              {/* Real-Time SVG Path graph line */}
              <svg viewBox="0 0 400 100" className="w-full h-full" preserveAspectRatio="none">
                {/* Zero baseline dotted helper */}
                <line x1="0" y1="50" x2="400" y2="50" stroke="#1e293b" strokeDasharray="3 3"/>
                
                {/* Actual vector coordinate trail */}
                <path
                  d={`M ${wavePoints.map((val, idx) => `${(idx / 49) * 400} ${val}`).join(' L ')}`}
                  fill="none"
                  stroke={coherenceActive ? '#10b981' : '#f59e0b'}
                  strokeWidth="2.1"
                  className="transition-all duration-75"
                />

                {/* Shaded baseline fill */}
                <path
                  d={`M 0 100 L ${wavePoints.map((val, idx) => `${(idx / 49) * 400} ${val}`).join(' L ')} L 400 100 Z`}
                  fill={coherenceActive ? '#10b981' : '#f59e0b'}
                  fillOpacity="0.04"
                  className="transition-all duration-75"
                />

                {/* Signal indicator pulse dot */}
                {wavePoints.length > 0 && (
                  <circle cx="400" cy={wavePoints[wavePoints.length - 1]} r="4" fill={coherenceActive ? '#34d399' : '#f59e0b'} />
                )}
              </svg>

              <div className="absolute bottom-2 right-3">
                <span className="text-[9px] font-mono font-black text-slate-500">
                  Interactive Guide Rate: Stable 6 breaths/min
                </span>
              </div>

            </div>

            {/* Simulated indicators */}
            <div className="grid grid-cols-3 gap-3">
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-150'} text-center`}>
                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono">Heart Rate</span>
                <strong className={`block text-lg font-black mt-0.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  {coherenceActive ? Math.round(simulatedHR) : '72'} <span className="text-[10px] font-normal text-slate-400">bpm</span>
                </strong>
              </div>
              
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-150'} text-center`}>
                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono">Pace Match Score</span>
                <strong className={`block text-lg font-black mt-0.5 ${coherenceActive ? 'text-emerald-500' : 'text-orange-500'}`}>
                  {coherenceScore}%
                </strong>
              </div>

              <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-150'} text-center`}>
                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono">Calmness level</span>
                <strong className={`block text-lg font-black mt-0.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  {getCoherenceGrade()}
                </strong>
              </div>
            </div>

            {/* Feedback info box */}
            <div className={`p-3.5 rounded-2xl ${isDark ? 'bg-indigo-950/20 text-indigo-300 border-indigo-900/40' : 'bg-indigo-50 text-indigo-800 border-indigo-150'} border text-xs`}>
              <div className="flex items-start space-x-2">
                <Info className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
                <div className="space-y-1 font-semibold leading-normal">
                  <p>
                    <strong>Why this works:</strong> Regular slow breathing at 6 cycles per minute balances your nervous system and builds resilience. This directly helps lower stress markers, protect sleep depth, and improve your Future Score trajectory.
                  </p>
                  {coherenceActive && (
                    <p className="text-emerald-600 dark:text-emerald-400 italic text-[11px] font-bold">
                      🔥 Outstanding. You have finalized {inhaleCount} full calm breathing cycles! Total rest pacing: {sessionTime} seconds.
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* --- TAB B: STRESS REACTION REACTION-TIME EXPERIMENT --- */}
      {labTab === 'reaction' && (
        <div className="space-y-6">
          <div className={`p-4 rounded-2xl border ${isDark ? 'border-slate-800 bg-slate-900/30' : 'border-slate-150 bg-slate-50/50'} flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
            <div className="space-y-1">
              <h4 className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} flex items-center space-x-1.5`}>
                <Brain className="w-4 h-4 text-pink-500" />
                <span>Stress Reaction & Focus Game</span>
              </h4>
              <p className="text-xs text-slate-400 font-semibold">
                Tap/click the pad below ONLY when it flashes bright green. Tracks reaction time to evaluate fatigue levels and focus stamina.
              </p>
            </div>
            
            <div className="flex gap-2 shrink-0">
              {gameActive && (
                <button
                  onClick={abandonTest}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-[#505] text-slate-500 dark:text-slate-300 hover:text-red-500 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Reset Game
                </button>
              )}
            </div>
          </div>

          {/* Interactive Tap Area Panel */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* The main button controller */}
            <div className="md:col-span-6 flex flex-col items-center">
              <button
                onClick={pressMainPad}
                className={`w-full max-w-sm h-[200px] rounded-3xl border-2 transition-all duration-100 flex flex-col items-center justify-center space-y-3 shadow-lg cursor-pointer ${
                  gameStage === 'idle' 
                    ? 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-800 hover:scale-[1.02]' 
                    : gameStage === 'waiting' 
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-400 animate-pulse' 
                    : gameStage === 'glowing' 
                    ? 'bg-emerald-500 border-emerald-400 text-white shadow-emerald-500/20 hover:scale-[0.98]' 
                    : 'bg-indigo-600 border-indigo-500 text-white shadow-indigo-600/20'
                }`}
              >
                {gameStage === 'idle' && (
                  <>
                    <Zap className="w-12 h-12 text-blue-500" />
                    <div className="text-center px-4">
                      <strong className={`block text-sm font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>Click to Start Game</strong>
                      <span className="block text-[10px] text-slate-400 mt-1 font-semibold leading-tight">Measures your mental response speed instantly</span>
                    </div>
                  </>
                )}

                {gameStage === 'waiting' && (
                  <>
                    <Timer className="w-12 h-12 text-amber-500 animate-spin" />
                    <div className="text-center px-4">
                      <strong className="block text-sm font-black text-amber-600 dark:text-amber-400">Wait for Green Flash...</strong>
                      <span className="block text-[10px] text-slate-400 mt-1 font-semibold leading-tight">Be ready to click the moment it triggers!</span>
                    </div>
                  </>
                )}

                {gameStage === 'glowing' && (
                  <>
                    <Trophy className="w-14 h-14 text-white animate-bounce" />
                    <div className="text-center px-4">
                      <strong className="block text-[15px] font-black tracking-wider uppercase">TAP NOW!</strong>
                      <span className="block text-xs font-mono font-bold text-emerald-100 mt-0.5">SPEED MATTERS</span>
                    </div>
                  </>
                )}

                {gameStage === 'clicked' && (
                  <>
                    <Activity className="w-12 h-12 text-white animate-pulse" />
                    <div className="text-center px-4">
                      <strong className="block text-sm font-black">Score Logged: {reactionTime} ms!</strong>
                      <span className="block text-[10px] text-indigo-100 mt-1 font-semibold">Click again to re-check response speed</span>
                    </div>
                  </>
                )}
              </button>
            </div>

            {/* Metrics Breakdown */}
            <div className="md:col-span-6 space-y-4">
              
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-150'} space-y-3`}>
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider font-mono">Focus Scoresheet</span>
                
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Latest Round</span>
                    <strong className={`text-xl font-mono font-black ${isDark ? 'text-white' : 'text-slate-850'} block mt-0.5`}>
                      {reactionTime !== null ? `${reactionTime} ms` : '—'}
                    </strong>
                  </div>

                  <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Best Reaction Time</span>
                    <strong className="text-xl font-mono font-black text-emerald-500 block mt-0.5">
                      {bestScore !== null ? `${bestScore} ms` : '—'}
                    </strong>
                  </div>
                </div>

                {averageReaction.length > 0 && (
                  <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-850 space-y-1">
                    <div className="flex justify-between text-[9px] font-black font-mono text-slate-400 uppercase">
                      <span>Rounds Completed: {averageReaction.length}</span>
                      <span className="text-blue-500">Avg response time: {computedAvg} ms</span>
                    </div>
                    {/* Tiny microbar representing response speed mapping */}
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${Math.min(100, Math.max(10, 100 - ((computedAvg || 300) - 150) / 3))}%` }}
                        className="h-full bg-gradient-to-r from-orange-400 to-emerald-500 transition-all duration-300" 
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Status Message */}
              <div className={`p-4 rounded-2xl border ${
                reactionTime && reactionTime < 240 
                  ? 'bg-emerald-50 text-emerald-850 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-300' 
                  : 'bg-indigo-50 text-indigo-850 border-indigo-150 dark:bg-slate-900/40 dark:text-indigo-200'
              } text-xs leading-relaxed font-semibold`}>
                <div className="flex items-start space-x-2">
                  <Play className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
                  <span>{gameStateMsg}</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
