import React, { useState } from 'react';
import { Sparkles, Activity, Bed, Droplets, Brain } from 'lucide-react';
import { AssessmentData } from '../types';

interface StabilityMatrixChartProps {
  data: AssessmentData;
  theme?: 'light' | 'dark';
}

interface DataPoint {
  day: string;
  sleep: number;
  water: number;
  stress: number;
  focus: number;
  overall: number;
}

export default function StabilityMatrixChart({ data, theme }: StabilityMatrixChartProps) {
  const isDark = theme === 'dark';
  const [activeSeries, setActiveSeries] = useState<'overall' | 'sleep' | 'water' | 'stress'>('overall');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Generate personalized 7-day historical details based on user profile metrics
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  
  // Base values from user's current assessment
  const baseSleep = data.sleep || 7.5;
  const baseWater = data.water || 8;
  const baseStressNum = data.stress === 'low' ? 90 : data.stress === 'moderate' ? 70 : data.stress === 'high' ? 45 : 25;
  const baseFocus = data.focusHours || 5;

  // Personalized offsets to create a realistic biometric fluctuation curve
  const fluctuations = [
    { sleep: -0.5, water: -1, stress: 5, focus: -1 }, // Mon
    { sleep: 0.3, water: 0, stress: -5, focus: 1 },  // Tue
    { sleep: -0.2, water: 1, stress: 10, focus: 0 },  // Wed
    { sleep: 0.5, water: -2, stress: -10, focus: 2 }, // Thu
    { sleep: -0.8, water: 2, stress: 15, focus: -2 }, // Fri
    { sleep: 1.2, water: 0, stress: -20, focus: -3 }, // Sat
    { sleep: 0.8, water: -1, stress: -15, focus: -1 }  // Sun
  ];

  const chartData: DataPoint[] = days.map((day, idx) => {
    const f = fluctuations[idx];
    const s = Math.max(5, Math.min(10, baseSleep + f.sleep));
    const w = Math.max(2, Math.min(12, baseWater + f.water));
    const st = Math.max(10, Math.min(100, baseStressNum + f.stress));
    const fo = Math.max(1, Math.min(10, baseFocus + f.focus));
    
    // Calculate overall index for that day
    const sleepScore = (s / 8) * 100;
    const waterScore = (w / 8) * 100;
    const focusScore = (fo / 6) * 100;
    const overallScore = Math.round((sleepScore + waterScore + st + focusScore) / 4);

    return {
      day,
      sleep: parseFloat(s.toFixed(1)),
      water: w,
      stress: Math.round(st),
      focus: fo,
      overall: Math.min(100, Math.max(30, overallScore))
    };
  });

  const getSeriesColor = (series: typeof activeSeries) => {
    switch (series) {
      case 'overall': return '#007AFF'; // Premium iOS Blue
      case 'sleep': return '#8B5CF6';   // Purple
      case 'water': return '#06B6D4';   // Cyan
      case 'stress': return '#F59E0B';  // Amber
    }
  };

  const getSeriesLabel = (series: typeof activeSeries) => {
    switch (series) {
      case 'overall': return 'Future Score Quality';
      case 'sleep': return 'Restorative Sleep';
      case 'water': return 'Water Intake';
      case 'stress': return 'Nervous Rhythm Calm';
    }
  };

  const getDayValue = (pt: DataPoint, type: typeof activeSeries) => {
    switch (type) {
      case 'overall': return pt.overall;
      case 'sleep': return Math.round((pt.sleep / 10) * 100);
      case 'water': return Math.round((pt.water / 12) * 100);
      case 'stress': return pt.stress; // stress score where higher = less stress/more calm
    }
  };

  const getDayDisplayValue = (pt: DataPoint, type: typeof activeSeries) => {
    switch (type) {
      case 'overall': return `${pt.overall}% Quality`;
      case 'sleep': return `${pt.sleep} hrs`;
      case 'water': return `${pt.water} glasses`;
      case 'stress': return `Calm index: ${pt.stress}/100`;
    }
  };

  // Convert points to SVG coords
  // SVG size is 350w x 120h
  const width = 350;
  const height = 110;
  const paddingLeft = 10;
  const paddingRight = 10;
  const paddingTop = 15;
  const paddingBottom = 15;

  const points = chartData.map((pt, idx) => {
    const val = getDayValue(pt, activeSeries); // 0 to 100
    const x = paddingLeft + (idx / (chartData.length - 1)) * (width - paddingLeft - paddingRight);
    // Invert Y coordinate because 0 is at top
    const y = height - paddingBottom - (val / 100) * (height - paddingTop - paddingBottom);
    return { x, y };
  });

  // Calculate SVG paths (smoothing using bezier curve strings or simple lines)
  let linePath = '';
  let areaPath = '';

  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Bezier curve approximation
      const prev = points[i - 1];
      const curr = points[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }
    
    areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingBottom} L ${points[0].x} ${height - paddingBottom} Z`;
  }

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Map mouseX to nearest point index
    const chartWidth = rect.width;
    const stepWidth = chartWidth / (chartData.length - 1);
    let idx = Math.round(mouseX / stepWidth);
    idx = Math.max(0, Math.min(chartData.length - 1, idx));

    setHoveredIndex(idx);
    setTooltipPos({
      x: (idx / (chartData.length - 1)) * 100, // percentage for alignment
      y: mouseY - 45
    });
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };

  const activeColor = getSeriesColor(activeSeries);

  return (
    <div className={`${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] p-6 shadow-sm space-y-4`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h3 className={`text-base font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>Lifestyle Stability Matrix</h3>
          <p className="text-xs text-slate-400 font-semibold">Interactive 7-day multi-stream stability tracking.</p>
        </div>

        {/* Small switches to toggle active view */}
        <div className={`flex items-center space-x-1 p-0.5 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-100'} rounded-xl border self-start`}>
          <button
            onClick={() => setActiveSeries('overall')}
            className={`p-1.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
              activeSeries === 'overall'
                ? isDark ? 'bg-slate-800 text-white shadow-sm' : 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-slate-500'
            }`}
            title="Future Score Metric"
          >
            <Activity className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveSeries('sleep')}
            className={`p-1.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
              activeSeries === 'sleep'
                ? isDark ? 'bg-slate-800 text-purple-400 shadow-sm' : 'bg-white text-purple-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-500'
            }`}
            title="Circadian Sleep Cycle"
          >
            <Bed className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveSeries('water')}
            className={`p-1.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
              activeSeries === 'water'
                ? isDark ? 'bg-slate-800 text-cyan-400 shadow-sm' : 'bg-white text-cyan-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-500'
            }`}
            title="Water Intake"
          >
            <Droplets className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setActiveSeries('stress')}
            className={`p-1.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
              activeSeries === 'stress'
                ? isDark ? 'bg-slate-800 text-amber-400 shadow-sm' : 'bg-white text-amber-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-500'
            }`}
            title="Stress Index"
          >
            <Brain className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas block */}
      <div className={`relative ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50/50 border-slate-100'} rounded-2xl p-4 border flex flex-col justify-between`}>
        <div className="relative w-full h-[155px]">
          
          {/* Guide level lines */}
          <div className="absolute inset-0 flex flex-col justify-between py-[15px] pointer-events-none opacity-20">
            <div className={`w-full border-t border-dashed ${isDark ? 'border-slate-700' : 'border-slate-300'}`} />
            <div className={`w-full border-t border-dashed ${isDark ? 'border-slate-700' : 'border-slate-300'}`} />
            <div className={`w-full border-t border-dashed ${isDark ? 'border-slate-700' : 'border-slate-300'}`} />
          </div>

          <svg 
            viewBox={`0 0 ${width} ${height}`} 
            className="w-full h-full cursor-crosshair select-none"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activeColor} stopOpacity="0.18" />
                <stop offset="100%" stopColor={activeColor} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Area path shading */}
            {areaPath && (
              <path 
                d={areaPath} 
                fill="url(#chartGradient)"
                className="transition-all duration-300"
              />
            )}

            {/* Interactive Grid lines (Y-levels) */}
            <line x1={paddingLeft} y1={height - paddingBottom} x2={width - paddingRight} y2={height - paddingBottom} stroke={isDark ? "#1f2937" : "#e2e8f0"} strokeWidth="1" />
            
            {/* Main curved path line */}
            {linePath && (
              <path 
                d={linePath} 
                fill="none" 
                stroke={activeColor} 
                strokeWidth="2.5" 
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            )}

            {/* Hover Vertical tracking guide line */}
            {hoveredIndex !== null && (
              <line
                x1={points[hoveredIndex].x}
                y1={paddingTop}
                x2={points[hoveredIndex].x}
                y2={height - paddingBottom}
                stroke={isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)"}
                strokeDasharray="3 3"
                strokeWidth="1.5"
              />
            )}

            {/* Regular quiet dots at coordinates */}
            {points.map((pt, idx) => (
              <circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r={hoveredIndex === idx ? "5" : "2"}
                fill={hoveredIndex === idx ? activeColor : isDark ? "#111827" : "#ffffff"}
                stroke={activeColor}
                strokeWidth={hoveredIndex === idx ? "2" : "1.5"}
                className="transition-all duration-150"
              />
            ))}
          </svg>

          {/* Handcraft dynamic HTML Hover Tooltip overlay popup */}
          {hoveredIndex !== null && (
            <div 
              style={{ 
                left: `${tooltipPos.x}%`, 
                transform: `translateX(-50%)`,
                top: `${tooltipPos.y}px`
              }} 
              className={`absolute z-20 pointer-events-none transition-all duration-100 ${
                isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-900 text-white border-slate-800'
              } border shadow-lg rounded-xl px-3 py-2 text-center flex flex-col items-center space-y-0.5`}
            >
              <span className="text-[8px] font-bold text-slate-400 font-mono tracking-widest">{chartData[hoveredIndex].day}</span>
              <strong style={{ color: activeColor }} className="text-[11px] font-black leading-none block">
                {getDayDisplayValue(chartData[hoveredIndex], activeSeries)}
              </strong>
              <div className="flex space-x-2 text-[7px] text-slate-400 font-bold uppercase mt-0.5 font-mono">
                <span>💤 {chartData[hoveredIndex].sleep}h</span>
                <span>💧 {chartData[hoveredIndex].water}w</span>
                <span>⚡ {chartData[hoveredIndex].stress}%</span>
              </div>
            </div>
          )}

        </div>

        {/* X axis level bottom label strings */}
        <div className="flex justify-between text-[8px] font-mono font-black text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 mt-1">
          {chartData.map((pt, idx) => (
            <span 
              key={idx} 
              className={`transition-colors duration-150 ${hoveredIndex === idx ? 'text-blue-500 font-black scale-110' : ''}`}
            >
              {pt.day}
            </span>
          ))}
        </div>
      </div>

      {/* Mini metric quick feedback indicators */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className={`p-2.5 rounded-xl border text-center transition-all ${
          isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-100'
        }`}>
          <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Stability Metric</span>
          <strong className={`block ${isDark ? 'text-white' : 'text-slate-800'} text-xs font-black mt-0.5 flex items-center justify-center space-x-1`}>
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>94.6% Stable</span>
          </strong>
        </div>
        
        <div className={`p-2.5 rounded-xl border text-center transition-all ${
          isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-100'
        }`}>
          <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Active Series</span>
          <strong style={{ color: activeColor }} className="block text-xs font-black mt-0.5 truncate">
            {getSeriesLabel(activeSeries)}
          </strong>
        </div>
      </div>
    </div>
  );
}
