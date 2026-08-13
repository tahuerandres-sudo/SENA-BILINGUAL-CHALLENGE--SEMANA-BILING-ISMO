import React from 'react';
import { Play, Sparkles, Award, Tv, Users, Target, BookOpen } from 'lucide-react';
import { SenaLogo } from './SenaLogo';
import { LevelBadge } from './LevelBadge';
import { soundFx } from '../utils/soundEffects';

interface WelcomeScreenProps {
  onStart: () => void;
  tvMode: boolean;
  totalAttempts: number;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  tvMode,
  totalAttempts,
}) => {
  return (
    <div className={`flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8 text-center transition-all ${tvMode ? 'scale-105' : ''}`}>
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/20 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Hero Card */}
      <div className="max-w-4xl w-full bg-white rounded-3xl p-6 sm:p-12 shadow-2xl relative overflow-hidden text-gray-900 border border-white/40">
        {/* Top Institutional Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#39A900] text-xs sm:text-sm font-extrabold tracking-wide uppercase mb-6">
          <Sparkles className="w-4 h-4 text-[#39A900] animate-pulse" />
          <span>Week of Bilingualism</span>
        </div>

        {/* Big SENA Logo */}
        <div className="flex justify-center mb-4">
          <SenaLogo className="h-20 sm:h-24" showText={false} lightMode={true} />
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none mb-3 text-gray-900">
          SENA BILINGUAL <span className="text-[#39A900]">CHALLENGE</span>
        </h1>

        {/* Slogan */}
        <p className="text-lg sm:text-2xl font-black text-[#FF6B00] tracking-wide uppercase mb-8">
          “Choose your program. Test your English. Win your prize!”
        </p>

        <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto mb-8 font-semibold leading-relaxed">
          Test your skills in the gamified technical English vocabulary competition for SENA apprentices and instructors. Answer up to 100 questions (12s per question) and earn your official digital certificate!
        </p>

        {/* Primary START CHALLENGE Button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={() => {
              soundFx.playClick();
              onStart();
            }}
            className="group relative inline-flex items-center justify-center gap-4 px-8 sm:px-14 py-5 sm:py-6 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-black text-xl sm:text-2xl rounded-2xl shadow-xl shadow-orange-500/30 transform hover:-translate-y-1 hover:scale-105 active:translate-y-0 transition-all cursor-pointer overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <Play className="w-8 h-8 fill-white text-white" />
            <span className="tracking-wider uppercase">START CHALLENGE</span>
          </button>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-[#39A900] shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-gray-900 mb-0.5">Technical Vocabulary</h4>
              <p className="text-xs text-gray-500 font-medium">Tailored to your training program (60% Technical, 20% SENA, 20% Workplace).</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-orange-100 text-[#FF6B00] shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-gray-900 mb-0.5">Official PDF Certificate</h4>
              <p className="text-xs text-gray-500 font-medium">Download your institutional diploma with photo and score upon completion.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600 shrink-0">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-gray-900 mb-0.5">Stand / TV Screen</h4>
              <p className="text-xs text-gray-500 font-medium">Interface optimized for display during Bilingualism Week.</p>
            </div>
          </div>
        </div>

        {/* Level Ranks Preview Row */}
        <div className="pt-6 border-t border-gray-100">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-4">
            Performance Levels
          </span>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            <LevelBadge level="ENGLISH EXPLORER" size="sm" />
            <LevelBadge level="ENGLISH CHALLENGER" size="sm" />
            <LevelBadge level="ENGLISH PRO" size="sm" />
            <LevelBadge level="ENGLISH MASTER" size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
};
