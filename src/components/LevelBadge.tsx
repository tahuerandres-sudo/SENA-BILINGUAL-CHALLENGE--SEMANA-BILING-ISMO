import React from 'react';
import { PerformanceLevel } from '../types';
import { Trophy, Award, Medal, Compass, Star } from 'lucide-react';

interface LevelBadgeProps {
  level: PerformanceLevel;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showDetails?: boolean;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({
  level,
  size = 'md',
  showDetails = true
}) => {
  const getBadgeConfig = () => {
    switch (level) {
      case 'ENGLISH MASTER':
        return {
          title: 'ENGLISH MASTER',
          subtitle: '95% - 100% Accuracy',
          bgColor: 'bg-amber-50 border-amber-300 text-amber-900',
          gradientBg: 'from-amber-500 via-yellow-400 to-amber-600',
          textColor: 'text-amber-600',
          glow: 'shadow-lg shadow-amber-500/20 border-amber-400',
          Icon: Trophy,
          stars: 5,
          motto: 'Fluency Mastery!',
        };
      case 'ENGLISH PRO':
        return {
          title: 'ENGLISH PRO',
          subtitle: '80% - 94% Accuracy',
          bgColor: 'bg-emerald-50 border-emerald-300 text-emerald-900',
          gradientBg: 'from-[#39A900] via-emerald-400 to-emerald-600',
          textColor: 'text-[#39A900]',
          glow: 'shadow-lg shadow-emerald-500/20 border-[#39A900]',
          Icon: Award,
          stars: 4,
          motto: 'High Proficiency!',
        };
      case 'ENGLISH CHALLENGER':
        return {
          title: 'ENGLISH CHALLENGER',
          subtitle: '60% - 79% Accuracy',
          bgColor: 'bg-blue-50 border-blue-300 text-blue-900',
          gradientBg: 'from-blue-500 via-cyan-400 to-blue-600',
          textColor: 'text-blue-600',
          glow: 'shadow-lg shadow-blue-500/20 border-blue-400',
          Icon: Medal,
          stars: 3,
          motto: 'Great Skill!',
        };
      case 'ENGLISH EXPLORER':
      default:
        return {
          title: 'ENGLISH EXPLORER',
          subtitle: '0% - 59% Accuracy',
          bgColor: 'bg-purple-50 border-purple-300 text-purple-900',
          gradientBg: 'from-purple-500 via-fuchsia-400 to-indigo-600',
          textColor: 'text-purple-600',
          glow: 'shadow-lg shadow-purple-500/20 border-purple-400',
          Icon: Compass,
          stars: 2,
          motto: 'Keep Practicing!',
        };
    }
  };

  const config = getBadgeConfig();
  const IconComponent = config.Icon;

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${config.bgColor}`}>
        <IconComponent className="w-3.5 h-3.5" />
        {config.title}
      </span>
    );
  }

  if (size === 'md') {
    return (
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border ${config.bgColor} backdrop-blur-md`}>
        <div className={`p-1.5 rounded-lg bg-gradient-to-r ${config.gradientBg} text-slate-950 font-bold shadow`}>
          <IconComponent className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-sm tracking-wide">{config.title}</span>
          {showDetails && <span className="text-[11px] opacity-80">{config.subtitle}</span>}
        </div>
      </div>
    );
  }

  // Large & XL sizes for results & showcase
  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-3xl border-2 ${config.glow} bg-white text-gray-900 shadow-xl text-center relative overflow-hidden transition-all duration-300`}>
      {/* Background radial glow */}
      <div className={`absolute inset-0 bg-gradient-to-b ${config.gradientBg} opacity-5 pointer-events-none`} />

      {/* Main Icon Circle */}
      <div className={`w-20 h-20 rounded-2xl bg-gradient-to-tr ${config.gradientBg} p-0.5 shadow-md mb-4 flex items-center justify-center transform hover:scale-105 transition-transform`}>
        <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
          <IconComponent className={`w-10 h-10 ${config.textColor}`} />
        </div>
      </div>

      {/* Stars rating */}
      <div className="flex items-center gap-1 mb-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < config.stars ? 'text-amber-400 fill-amber-400' : 'text-gray-200'
            }`}
          />
        ))}
      </div>

      <h3 className={`text-2xl font-black tracking-wider uppercase ${config.textColor} mb-1`}>
        {config.title}
      </h3>

      <p className="text-gray-600 text-sm font-semibold mb-1">
        {config.motto}
      </p>

      {showDetails && (
        <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200 font-bold mt-1">
          {config.subtitle}
        </span>
      )}
    </div>
  );
};
