import React, { useState, useMemo } from 'react';
import { Heart, Activity, Sliders, TrendingUp, Sparkles } from 'lucide-react';

interface TrajectoryChartProps {
  baselineScore: number;
  simulatedScore: number;
  baselineBurnout: number;
  simulatedBurnout: number;
  baselineAge: number;
  simulatedAge: number;
  theme?: 'light' | 'dark';
}

export default function TrajectoryChart({
  baselineScore,
  simulatedScore,
  baselineBurnout,
  simulatedBurnout,
  baselineAge,
  simulatedAge,
  theme
}: TrajectoryChartProps) {
  const isDark = theme === 'dark';
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const years = ['Initial', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'];

  // Calculate points dynamically for the line
  // Standard Drift model gradually decays over 5 years due to natural decline / lifestyle impact.
  const standardPoints = useMemo(() => {
    const points: { label: string; score: number; age: number; burnout: number }[] = [];
    const scoreDecayRate = 1.8; // Lose average points over 5 years without intervention
    const ageIncrease = 1.0; 
    const burnoutRise = 3.5;

    for (let i = 0; i <= 5; i++) {
      points.push({
        label: years[i],
        score: Math.max(25, Math.min(100, Math.round(baselineScore - (i * scoreDecayRate)))),
        age: Math.round(baselineAge + i), // standard biological clock ages +1 year annually
        burnout: Math.round(baselineBurnout + (i * burnoutRise))
      });
    }
    return points;
  }, [baselineScore, baselineAge, baselineBurnout]);

  // Simulated active path adapts based on user slider adjustments, projecting compounding bio-improvement or decay
  const simulatedPoints = useMemo(() => {
    const points: { label: string; score: number; age: number; burnout: number }[] = [];
    // Calculate final delta
    const deltaScore = simulatedScore - baselineScore;
    const deltaAge = simulatedAge - baselineAge;
    const deltaBurnout = simulatedBurnout - baselineBurnout;

    for (let i = 0; i <= 5; i++) {
      const stepFactor = i / 5;
      const easecompounding = stepFactor * stepFactor; // compounding effect over time

      points.push({
        label: years[i],
        score: Math.max(20, Math.min(100, Math.round(baselineScore + (deltaScore * easecompounding)))),
        age: Math.round(baselineAge + (i) + (deltaAge * easecompounding)), // simulated age change
        burnout: Math.max(0, Math.min(100, Math.round(baselineBurnout + (deltaBurnout * easecompounding))))
      });
    }
    return points;
  }, [baselineScore, simulatedScore, baselineAge, simulatedAge, baselineBurnout, simulatedBurnout]);

  // Dimension scaling for 400w x 140h SVG viewport
  const width = 400;
  const height = 130;
  const paddingX = 15;
  const paddingBottom = 15;
  const paddingTop = 15;

  const standardCoords = standardPoints.map((pt, idx) => {
    const x = paddingX + (idx / 5) * (width - 2 * paddingX);
    const y = height - paddingBottom - (pt.score / 100) * (height - paddingTop - paddingBottom);
    return { x, y };
  });

  const simulatedCoords = simulatedPoints.map((pt, idx) => {
    const x = paddingX + (idx / 5) * (width - 2 * paddingX);
    const y = height - paddingBottom - (pt.score / 100) * (height - paddingTop - paddingBottom);
    return { x, y };
  });

  // Compose SVG paths
  const makePathString = (coords: { x: number; y: number }[]) => {
    if (coords.length === 0) return '';
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const standardPath = makePathString(standardCoords);
  const simulatedPath = makePathString(simulatedCoords);
  
  // Fill under active simulated path
  let simulatedAreaPath = '';
  if (simulatedCoords.length > 0) {
    simulatedAreaPath = `${simulatedPath} L ${simulatedCoords[simulatedCoords.length - 1].x} ${height - paddingBottom} L ${simulatedCoords[0].x} ${height - paddingBottom} Z`;
  }

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const canvasWidth = rect.width;
    const stepWidth = canvasWidth / 5;
    let idx = Math.round((mouseX - (paddingX / width) * canvasWidth) / stepWidth);
    idx = Math.max(0, Math.min(5, idx));

    setHoveredIdx(idx);
    setTooltipPos({
      x: (idx / 5) * 100, // percentage for tooltip placement
      y: mouseY - 60
    });
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
  };

  const hasImproved = simulatedScore > baselineScore;

  return (
    <div className={`space-y-4`}>
      {/* 5-Year Trajectory chart visual canvas card */}
      <div className={`bg-slate-50/50 rounded-2xl p-4 border border-slate-150 relative overflow-hidden`}>
        
        {/* Dynamic Embedded Legend and indicators info */}
        <div className="flex justify-between items-center text-[8px] font-mono font-black text-slate-400 mb-2">
          <span className="flex items-center space-x-1.5 uppercase tracking-wide">
            <Activity className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            <span>Interactive Longevity Path</span>
          </span>
          <div className="flex space-x-3">
            <span className="flex items-center space-x-1">
              <span className="w-1.5 h-1.5 bg-slate-300 border border-slate-400 rounded-full" />
              <span>Standard Drift</span>
            </span>
            <span className="flex items-center space-x-1 text-[#007AFF]">
              <span className="w-1.5 h-1.5 bg-[#007AFF] rounded-full" />
              <span>Active Simulation</span>
            </span>
          </div>
        </div>

        {/* SVG Component */}
        <div className="relative w-full h-[150px]">
          
          {/* Subtle horizontal grid lines */}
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
              <linearGradient id="simulatedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#007AFF" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#007AFF" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Simulated Active Curve Background Shading */}
            {simulatedAreaPath && (
              <path 
                d={simulatedAreaPath} 
                fill="url(#simulatedGradient)"
                className="transition-all duration-300"
              />
            )}

            {/* Standard Drift Curve (Dotted Gray Line style) */}
            {standardPath && (
              <path 
                d={standardPath} 
                fill="none" 
                stroke="#cbd5e1" 
                strokeWidth="1.5" 
                strokeDasharray="4 4" 
                className="opacity-75 transition-all duration-300"
              />
            )}

            {/* Active Simulated Line (Thicker solid Blue Line style) */}
            {simulatedPath && (
              <path 
                d={simulatedPath} 
                fill="none" 
                stroke="#007AFF" 
                strokeWidth="2.5" 
                strokeLinecap="round"
                className="transition-all duration-300 animate-pulse-slow"
              />
            )}

            {/* Hover Guides (Vertical pointer line) */}
            {hoveredIdx !== null && (
              <line
                x1={simulatedCoords[hoveredIdx].x}
                y1={paddingTop}
                x2={simulatedCoords[hoveredIdx].x}
                y2={height - paddingBottom}
                stroke={isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)"}
                strokeDasharray="2 2"
                strokeWidth="1.5"
              />
            )}

            {/* Data point indicators */}
            {simulatedCoords.map((pt, idx) => {
              const stdPt = standardCoords[idx];
              const isSelected = hoveredIdx === idx;
              return (
                <g key={idx}>
                  {/* Standard point circle */}
                  <circle
                    cx={stdPt.x}
                    cy={stdPt.y}
                    r="2.5"
                    fill={isDark ? "#111827" : "#ffffff"}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                  />
                  {/* Simulated point circle */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? "5.5" : "3.5"}
                    fill={isSelected ? "#007AFF" : "#007AFF"}
                    stroke={isSelected ? "#ffffff" : "transparent"}
                    strokeWidth={isSelected ? "2" : "0"}
                    className="transition-all duration-150"
                  />
                </g>
              );
            })}
          </svg>

          {/* Interactive Floating Detail Panel overlay popup */}
          {hoveredIdx !== null && (
            <div 
              style={{ 
                left: `${tooltipPos.x}%`, 
                transform: `translateX(-50%)`,
                top: `${tooltipPos.y}px`
              }} 
              className={`absolute z-20 pointer-events-none transition-all duration-100 ${
                isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-950 text-white border-slate-800'
              } border shadow-xl rounded-2xl p-3 min-w-[170px] space-y-1.5`}
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-1">
                <span className="text-[9px] font-black font-mono text-slate-400 tracking-wider">
                  {years[hoveredIdx].toUpperCase()} FORECAST
                </span>
                <span className="text-[8px] bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded-full uppercase leading-none">
                  {hasImproved ? 'Elevated' : 'Stable'}
                </span>
              </div>

              {/* Data points stack */}
              <div className="space-y-1 text-[10px]">
                <div className="flex justify-between font-bold">
                  <span className="text-slate-400">Future Score:</span>
                  <span className="text-white flex items-center space-x-1">
                    <span className="text-[8px] text-slate-400 line-through mr-1">{standardPoints[hoveredIdx].score}</span>
                    <span className="text-indigo-400 font-extrabold">{simulatedPoints[hoveredIdx].score} pts</span>
                  </span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-slate-400">Trajectory Age:</span>
                  <span className="text-white flex items-center space-x-1">
                    <span className="text-[8px] text-slate-400 line-through mr-1">{standardPoints[hoveredIdx].age} yr</span>
                    <span className="text-emerald-400 font-extrabold">{simulatedPoints[hoveredIdx].age} yrs</span>
                  </span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-slate-400">Future Risk:</span>
                  <span className="text-white flex items-center space-x-1">
                    <span className="text-[8px] text-slate-400 line-through mr-1">{standardPoints[hoveredIdx].burnout}%</span>
                    <span className="text-orange-400 font-extrabold">{simulatedPoints[hoveredIdx].burnout}%</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Absolute floating left overlay title badge */}
          <div className="absolute top-2 left-2 bg-indigo-50 border border-indigo-150 rounded-lg px-2.5 py-1 text-[9px] font-extrabold text-indigo-700 shadow-sm flex items-center space-x-1.5">
            <Heart className="w-3.5 h-3.5 shrink-0 text-[#007AFF]" />
            <span>Predicted Healthy Years: <strong className="font-extrabold text-[#007AFF]">{hasImproved ? `+${((simulatedScore - baselineScore) * 0.14).toFixed(1)} years` : '0.0 years'}</strong></span>
          </div>

        </div>

        {/* Timeline Bottom Axis Marks */}
        <div className="flex justify-between text-[8px] font-mono font-black text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800 mt-1">
          {years.map((y, idx) => (
            <span 
              key={idx} 
              className={`transition-all duration-150 ${hoveredIdx === idx ? 'text-blue-500 font-extrabold scale-110' : ''}`}
            >
              {y}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
