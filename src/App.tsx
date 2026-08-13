import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { RegisterModal } from './components/RegisterModal';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { AdminDashboard } from './components/AdminDashboard';

import { Participant, Question, QuizAttempt, ProgramInfo } from './types';
import { getStoredPrograms, getStoredAttempts, saveAttempt, calculatePerformanceLevel } from './utils/storage';
import { generateQuizQuestions } from './utils/quizGenerator';
import { soundFx } from './utils/soundEffects';

type AppStep = 'welcome' | 'register' | 'quiz' | 'result';

export default function App() {
  const [step, setStep] = useState<AppStep>('welcome');

  // App settings
  const [tvMode, setTvMode] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Active quiz state
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeAttempt, setActiveAttempt] = useState<QuizAttempt | null>(null);

  // Dynamic lists from storage
  const [programs, setPrograms] = useState<ProgramInfo[]>([]);
  const [totalAttempts, setTotalAttempts] = useState<number>(0);

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = () => {
    const progs = getStoredPrograms();
    setPrograms(progs);
    const attempts = getStoredAttempts();
    setTotalAttempts(attempts.length);
  };

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    soundFx.setEnabled(nextState);
    if (nextState) soundFx.playClick();
  };

  const handleStartChallenge = () => {
    soundFx.playClick();
    setStep('register');
  };

  const handleRegisterComplete = (newParticipant: Participant) => {
    soundFx.playClick();
    setParticipant(newParticipant);

    // Generate 100 questions based on selected program
    const quizQuestions = generateQuizQuestions(newParticipant.program, 100);
    setQuestions(quizQuestions);

    setStep('quiz');
  };

  const handleQuizComplete = (score: number, correctAnswers: number, incorrectAnswers: number) => {
    if (!participant) return;

    const totalAttempted = Math.max(1, correctAnswers + incorrectAnswers);
    const accuracy = Math.round((correctAnswers / totalAttempted) * 100);
    const level = calculatePerformanceLevel(accuracy, score);

    const now = new Date();
    const formattedDate = now.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newAttempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      participantId: participant.id,
      fullName: participant.fullName,
      participantType: participant.participantType,
      program: participant.program,
      fichaNumber: participant.fichaNumber,
      photoUrl: participant.photoUrl,
      date: formattedDate,
      timestamp: Date.now(),
      totalQuestions: totalAttempted,
      correctAnswers,
      incorrectAnswers,
      score,
      accuracy,
      level,
    };

    // Persist attempt into LocalStorage / DB
    saveAttempt(newAttempt);
    setActiveAttempt(newAttempt);

    // Reload count
    setTotalAttempts((prev) => prev + 1);

    setStep('result');
  };

  const handleRestart = () => {
    soundFx.playClick();
    setParticipant(null);
    setQuestions([]);
    setActiveAttempt(null);
    setStep('register');
  };

  const handleGoHome = () => {
    setStep('welcome');
  };

  return (
    <div className={`min-h-screen bg-[#39A900] text-slate-900 font-sans selection:bg-[#FF6B00] selection:text-white flex flex-col transition-all duration-300 ${
      tvMode ? 'text-lg ring-8 ring-white/30' : ''
    }`}>
      {/* Header */}
      <Header
        tvMode={tvMode}
        onToggleTvMode={() => setTvMode(!tvMode)}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onGoHome={handleGoHome}
        totalAttemptsCount={totalAttempts}
      />

      {/* Main Container View */}
      <main className="flex-1 flex flex-col justify-center relative z-10">
        {step === 'welcome' && (
          <WelcomeScreen
            onStart={handleStartChallenge}
            tvMode={tvMode}
            totalAttempts={totalAttempts}
          />
        )}

        {step === 'register' && (
          <RegisterModal
            isOpen={true}
            onClose={handleGoHome}
            onRegisterComplete={handleRegisterComplete}
            availablePrograms={programs}
          />
        )}

        {step === 'quiz' && participant && questions.length > 0 && (
          <QuizScreen
            participant={participant}
            questions={questions}
            onQuizComplete={handleQuizComplete}
            tvMode={tvMode}
          />
        )}

        {step === 'result' && activeAttempt && (
          <ResultScreen
            attempt={activeAttempt}
            onRestart={handleRestart}
            onGoHome={handleGoHome}
            tvMode={tvMode}
          />
        )}
      </main>

      {/* Protected Admin Portal */}
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onDataChanged={loadStoredData}
      />
    </div>
  );
}
