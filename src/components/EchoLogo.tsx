import React from 'react';

interface EchoLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  theme?: 'light' | 'dark';
  vertical?: boolean;
}

export default function EchoLogo({ className = '', size = 32, showText = true, theme, vertical = false }: EchoLogoProps) {
  const isDark = theme === 'dark';
  
  return (
    <div className={`flex items-center select-none ${vertical ? 'flex-col justify-center' : 'space-x-2'} ${className}`}>
      {/* Dynamic vector icon exactly expressing the uploaded branding logo */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="echoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" /> {/* Violet/Purple */}
            <stop offset="100%" stopColor="#3B82F6" /> {/* Electric Blue */}
          </linearGradient>
        </defs>

        {/* The Outer open C-shaped arc */}
        <path
          d="M 85 30 A 42 42 0 1 0 85 90"
          stroke="url(#echoGrad)"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />

        {/* The profile silhouette overlaid on the left side */}
        <path
          d="M 39 31
             C 45 31, 54 36, 56.5 42
             C 58 45.5, 55 49, 58.5 52
             C 60 53, 62 53.5, 61 55
             C 60 56.5, 58 57, 59 58.2
             C 60 59.5, 61 60, 60.5 61.2
             C 59 63.5, 56 63.5, 57 66
             C 58 68.5, 56.5 71.5, 51 75
             C 42 83, 31 82.5, 27 72
             C 22.5 62.5, 27 44, 39 31 Z"
          fill="url(#echoGrad)"
          className="opacity-20 dark:opacity-30"
        />

        {/* Crisp premium profile line overlay */}
        <path
          d="M 38 33
             C 44 36, 50 41, 52.5 46
             C 54 49, 53.5 51.5, 55.5 53
             C 57.5 55, 59.5 55.5, 58.5 57
             C 57.5 58.5, 54 59.5, 55 61.5
             C 56 63.5, 54 66, 49.5 69"
          stroke="url(#echoGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Closed meditative eye reflecting mindfulness/future mapping */}
        <path
          d="M 40 49 C 42 51.5, 45 51.5, 47 49"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-slate-900 dark:stroke-white"
        />

        {/* 3 concentric soundwaves / signal paths on the right (The Echo) */}
        {/* Wave 1: Inner Wave */}
        <path
          d="M 76 49 A 14 14 0 0 1 76 71"
          stroke="url(#echoGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Wave 2: Middle Wave */}
        <path
          d="M 88 41 A 26 26 0 0 1 88 79"
          stroke="url(#echoGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />

        {/* Wave 3: Outer Wave */}
        <path
          d="M 100 33 A 38 38 0 0 1 100 87"
          stroke="url(#echoGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
      </svg>

      {showText && (
        <div className={`leading-none flex flex-col ${vertical ? 'mt-4 items-center' : 'ml-1 items-start'}`}>
          <span className={`font-sans font-extrabold tracking-[0.25em] ${vertical ? 'text-4xl pr-0 text-transparent bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#3B82F6]' : 'text-lg text-slate-900 dark:text-white'}`}>
            ECHO
          </span>
          {vertical && (
            <span className="text-xs text-indigo-400 font-bold mt-2 tracking-widest uppercase">
              Your future self is calling back.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
