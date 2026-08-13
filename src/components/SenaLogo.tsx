import React from 'react';

interface SenaLogoProps {
  className?: string;
  showText?: boolean;
  lightMode?: boolean;
}

export const SenaLogo: React.FC<SenaLogoProps> = ({
  className = 'h-12',
  showText = true,
  lightMode = false
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* SENA Logo Emblem - Clean vector SVG */}
      <svg
        viewBox="0 0 200 200"
        className="h-full w-auto aspect-square drop-shadow-sm"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Circle background */}
        <circle cx="100" cy="100" r="95" fill="#39A900" />
        
        {/* Inner white shield / figure symbol */}
        <circle cx="100" cy="52" r="22" fill="#FFFFFF" />
        <path
          d="M100 80C72 80 50 96 50 120V145C50 148 52 150 55 150H145C148 150 150 148 150 145V120C150 96 128 80 100 80Z"
          fill="#FFFFFF"
        />
        {/* Gear / Cog / Orbit accent lines */}
        <path
          d="M38 100C38 65.7 65.7 38 100 38C134.3 38 162 65.7 162 100"
          stroke="#003366"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M162 100C162 134.3 134.3 162 100 162C65.7 162 38 134.3 38 100"
          stroke="#003366"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="12 12"
        />
      </svg>

      {showText && (
        <div className="flex flex-col justify-center leading-none">
          <span className={`font-black text-xl tracking-tight ${lightMode ? 'text-slate-900' : 'text-white'}`}>
            SENA
          </span>
          <span className={`text-[10px] uppercase font-bold tracking-wider ${lightMode ? 'text-emerald-700' : 'text-emerald-300'}`}>
            Bilingualism
          </span>
        </div>
      )}
    </div>
  );
};
