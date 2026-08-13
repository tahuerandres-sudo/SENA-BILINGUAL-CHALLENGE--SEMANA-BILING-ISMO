import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QuizAttempt } from '../types';
import { LevelBadge } from './LevelBadge';
import { generateCertificatePDF } from '../utils/certificateGenerator';
import { soundFx } from '../utils/soundEffects';
import { Download, RefreshCw, Award, CheckCircle2, User, Building, Hash, Zap, Target, Home, BookOpen } from 'lucide-react';

interface ResultScreenProps {
  attempt: QuizAttempt;
  onRestart: () => void;
  onGoHome?: () => void;
  tvMode: boolean;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  attempt,
  onRestart,
  onGoHome,
  tvMode,
}) => {
  useEffect(() => {
    // Play celebratory sound
    soundFx.playFanfare();

    // Trigger confetti explosion
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#39A900', '#FF6B00', '#2563EB', '#10B981', '#F59E0B'],
      });
    } catch {
      // ignore
    }
  }, []);

  const handleDownloadPDF = () => {
    soundFx.playClick();
    generateCertificatePDF(attempt);
  };

  return (
    <div className={`max-w-3xl mx-auto px-4 py-8 text-center transition-all ${tvMode ? 'scale-105' : ''}`}>
      {/* Celebration / Finish Header */}
      <div className="mb-6">
        <span className="px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-white font-extrabold text-xs sm:text-sm tracking-widest uppercase inline-block mb-3 shadow">
          SENA BILINGUAL CHALLENGE
        </span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none mb-2 drop-shadow">
          {attempt.incorrectAnswers >= 3 ? 'CHALLENGE COMPLETED!' : 'CONGRATULATIONS!'}
        </h1>
        <p className="text-yellow-300 font-black text-lg sm:text-2xl uppercase tracking-wide drop-shadow-sm">
          Score Earned: {attempt.score} PTS • Level {attempt.level}
        </p>
      </div>

      {/* Level Badge Highlight Card */}
      <div className="mb-8">
        <LevelBadge level={attempt.level} size="xl" />
      </div>

      {/* Participant Results Summary Card */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-2xl text-gray-900 text-left mb-8 relative">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            {attempt.photoUrl ? (
              <img
                src={attempt.photoUrl}
                alt={attempt.fullName}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-[#39A900] shadow-md shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#39A900] shrink-0">
                <User className="w-8 h-8" />
              </div>
            )}
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-gray-900">
                {attempt.fullName}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 font-medium flex items-center gap-2 mt-0.5">
                <Building className="w-3.5 h-3.5 text-[#39A900]" />
                <span>{attempt.program}</span>
                {attempt.fichaNumber && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5 text-gray-400" /> Group ID: {attempt.fichaNumber}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <span className="px-3.5 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-black text-[#39A900]">
            {attempt.participantType === 'Aprendiz' ? 'Apprentice' : 'Instructor'}
          </span>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Points Earned
            </span>
            <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-black text-[#FF6B00]">
              <Zap className="w-5 h-5 fill-[#FF6B00]" />
              <span>{attempt.score} pts</span>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Correct Answers
            </span>
            <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-black text-[#39A900]">
              <CheckCircle2 className="w-5 h-5" />
              <span>{attempt.correctAnswers}/{attempt.totalQuestions}</span>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Accuracy
            </span>
            <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-black text-blue-600">
              <Target className="w-5 h-5" />
              <span>{attempt.accuracy}%</span>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Level Achieved
            </span>
            <div className="flex items-center gap-1.5 text-sm font-black text-purple-700">
              <Award className="w-5 h-5 text-purple-600" />
              <span className="truncate">{attempt.level.replace('ENGLISH ', '')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        {/* DOWNLOAD CERTIFICATE BUTTON */}
        <button
          onClick={handleDownloadPDF}
          className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-black text-base sm:text-lg rounded-2xl shadow-xl shadow-orange-500/30 transform hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
        >
          <Download className="w-6 h-6" />
          <span>DOWNLOAD CERTIFICATE ({attempt.score} PTS)</span>
        </button>

        {/* CHOOSE ANOTHER PROGRAM BUTTON */}
        <button
          onClick={() => {
            soundFx.playClick();
            onRestart();
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-gray-100 text-gray-900 font-black text-base rounded-2xl border border-gray-300 shadow-md transition-all cursor-pointer"
        >
          <BookOpen className="w-5 h-5 text-[#39A900]" />
          <span>CHOOSE ANOTHER PROGRAM</span>
        </button>

        {/* MAIN MENU / HOME BUTTON */}
        {onGoHome && (
          <button
            onClick={() => {
              soundFx.playClick();
              onGoHome();
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-white/20 hover:bg-white/30 text-white font-black text-base rounded-2xl border border-white/40 shadow-md transition-all cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>MAIN MENU</span>
          </button>
        )}
      </div>
    </div>
  );
};

