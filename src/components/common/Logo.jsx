import React from 'react';

/**
 * Professional Loan & Finance Logo
 * Features a modern fintech mark: a geometric rounded emblem with an upward
 * credit trajectory, currency node, and stylized "L" monogram for lending & capital.
 */
export const Logo = ({
  size = 'md',
  showText = true,
  textColor = 'dark',
  subtitle = 'Admin Control',
  className = '',
}) => {
  // Dimensions based on size prop
  const iconSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-14 h-14 rounded-2xl',
    xl: 'w-16 h-16 rounded-2xl',
  };

  const textSizes = {
    sm: 'text-base font-extrabold',
    md: 'text-lg font-black',
    lg: 'text-2xl font-black',
    xl: 'text-3xl font-black',
  };

  const subSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-xs',
  };

  const isLightText = textColor === 'light';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Icon Mark */}
      <div
        className={`${iconSizes[size] || iconSizes.md} bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 flex items-center justify-center p-2 shadow-md shadow-blue-600/25 flex-shrink-0 transition-transform hover:scale-105 duration-200`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-xs"
        >
          {/* Subtle glow / accent circle representing digital finance capital */}
          <circle cx="25" cy="11" r="3.5" fill="#38bdf8" />
          
          {/* Bold stylized modern 'L' path with financial growth terminal */}
          <path
            d="M9 8C9 6.89543 9.89543 6 11 6H13.5C14.6046 6 15.5 6.89543 15.5 8V23C15.5 24.1046 16.3954 25 17.5 25H27C28.1046 25 29 25.8954 29 27V28C29 29.1046 28.1046 30 27 30H12C10.3431 30 9 28.6569 9 27V8Z"
            fill="#FFFFFF"
          />

          {/* Upward investment growth trending dynamic spark */}
          <path
            d="M19 17L26 10M26 10H20.5M26 10V15.5"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Lower financial stability bar node */}
          <circle cx="27" cy="27.5" r="1.5" fill="#93c5fd" />
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`${textSizes[size] || textSizes.md} tracking-tight ${
                isLightText ? 'text-white' : 'text-slate-900'
              }`}
            >
              Loan
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mb-0.5" />
          </div>
          {subtitle && (
            <span
              className={`block uppercase font-bold tracking-wider ${subSizes[size] || subSizes.md} ${
                isLightText ? 'text-blue-300' : 'text-blue-600'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
