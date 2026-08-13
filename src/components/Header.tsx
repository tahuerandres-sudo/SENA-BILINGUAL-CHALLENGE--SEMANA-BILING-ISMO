import React from 'react';
import { SenaLogo } from './SenaLogo';
import { Tv, Volume2, VolumeX, Shield, Trophy } from 'lucide-react';
import { soundFx } from '../utils/soundEffects';

interface HeaderProps {
  tvMode: boolean;
  onToggleTvMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAdmin: () => void;
  onGoHome: () => void;
  totalAttemptsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  tvMode,
  onToggleTvMode,
  soundEnabled,
  onToggleSound,
  onOpenAdmin,
  onGoHome,
  totalAttemptsCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-lg px-4 py-3 sm:px-8 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <button
          onClick={() => {
            soundFx.playClick();
            onGoHome();
          }}
          className="flex items-center gap-4 text-left focus:outline-none group cursor-pointer"
        >
          <SenaLogo className="h-12 sm:h-14" lightMode={true} />
          <div className="hidden sm:flex flex-col">
            <span className="text-xs uppercase font-extrabold text-gray-500 tracking-widest">
              Week of Bilingualism
            </span>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-[#39A900] group-hover:text-emerald-700 transition-colors leading-none">
              SENA BILINGUAL CHALLENGE
            </span>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Total Participants counter pill */}
          {totalAttemptsCount > 0 && (
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 rounded-full text-xs font-black text-[#FF6B00]">
              <Trophy className="w-4 h-4 text-[#FF6B00]" />
              <span>{totalAttemptsCount} Participants</span>
            </div>
          )}

          {/* TV Projection Mode Toggle Button */}
          <button
            onClick={() => {
              soundFx.playClick();
              onToggleTvMode();
            }}
            title={tvMode ? 'Disable TV Mode' : 'Enable TV Mode / Large Screen'}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tvMode
                ? 'bg-[#39A900] text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-600'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span className="hidden sm:inline">{tvMode ? 'TV Mode ON' : 'TV Mode'}</span>
          </button>

          {/* Sound FX Toggle Button */}
          <button
            onClick={() => {
              onToggleSound();
            }}
            title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            className={`p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-emerald-50 hover:bg-emerald-100 text-[#39A900] border border-emerald-200'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-400 border border-gray-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Admin Panel Button */}
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenAdmin();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-md shadow-orange-500/20 transition-all cursor-pointer"
          >
            <Shield className="w-4 h-4" />
            <span className="hidden md:inline">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};
