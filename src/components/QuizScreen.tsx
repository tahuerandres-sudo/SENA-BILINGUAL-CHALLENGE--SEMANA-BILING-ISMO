import React, { useState, useEffect } from 'react';
import { Question, Participant } from '../types';
import { soundFx } from '../utils/soundEffects';
import { Award, Zap, CheckCircle2, XCircle, ArrowRight, Timer, Heart, Flag } from 'lucide-react';

interface QuizScreenProps {
  participant: Participant;
  questions: Question[];
  onQuizComplete: (score: number, correctAnswers: number, incorrectAnswers: number) => void;
  tvMode: boolean;
}

const QUESTION_TIME_LIMIT = 12; // 12 seconds per question
const MAX_LIVES = 3;

const MOTIVATIONAL_MESSAGES = [
  'Let’s start!',
  'Good job!',
  'Excellent!',
  'Keep going!',
  'Almost there!',
  'Great job!',
  'You can do it!',
  'Awesome work!'
];

export const QuizScreen: React.FC<QuizScreenProps> = ({
  participant,
  questions,
  onQuizComplete,
  tvMode,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ isCorrect: boolean; text: string; isGameOver?: boolean } | null>(null);
  const [motivationalMessage, setMotivationalMessage] = useState('Let’s start!');

  // 12-second timer
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    // Pick motivational message based on progress
    if (currentIndex === 0) setMotivationalMessage('Let’s start!');
    else if (currentIndex === Math.floor(questions.length / 2)) setMotivationalMessage('Halfway there! Keep going!');
    else if (currentIndex === questions.length - 1) setMotivationalMessage('Almost there! Final question!');
    else {
      const msg = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
      setMotivationalMessage(msg);
    }
  }, [currentIndex, questions.length]);

  // Reset timer on question index change
  useEffect(() => {
    setTimeLeft(QUESTION_TIME_LIMIT);
  }, [currentIndex]);

  // Timer interval
  useEffect(() => {
    if (isAnswered) return;

    if (timeLeft <= 0) {
      // Time expired!
      setIsAnswered(true);
      soundFx.playIncorrect();
      const newIncorrect = incorrectCount + 1;
      const newLives = lives - 1;
      setIncorrectCount(newIncorrect);
      setLives(newLives);

      const isGameOver = newLives <= 0;
      setFeedbackMessage({
        isCorrect: false,
        text: isGameOver
          ? 'Time expired! You lost all 3 lives. Generating results and certificate...'
          : 'Time expired! (12s)',
        isGameOver,
      });

      const autoAdvanceTimer = setTimeout(() => {
        if (isGameOver) {
          onQuizComplete(score, correctCount, newIncorrect);
        } else {
          advanceToNextQuestion(score, correctCount, newIncorrect, newLives);
        }
      }, 1600);

      return () => clearTimeout(autoAdvanceTimer);
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, currentIndex, score, correctCount, incorrectCount, lives]);

  // Keyboard shortcut listener (1-6 or A-F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnswered) return;
      const key = e.key.toUpperCase();
      let optionIndex = -1;
      if (key === '1' || key === 'A') optionIndex = 0;
      if (key === '2' || key === 'B') optionIndex = 1;
      if (key === '3' || key === 'C') optionIndex = 2;
      if (key === '4' || key === 'D') optionIndex = 3;
      if (key === '5' || key === 'E') optionIndex = 4;
      if (key === '6' || key === 'F') optionIndex = 5;

      if (optionIndex >= 0 && optionIndex < currentQuestion.options.length) {
        handleOptionSelect(currentQuestion.options[optionIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, currentQuestion]);

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;

    setSelectedOption(option);
    setIsAnswered(true);

    const isCorrect = option === currentQuestion.correctAnswer;

    if (isCorrect) {
      soundFx.playCorrect();
      const newScore = score + 10;
      const newCorrect = correctCount + 1;
      setScore(newScore);
      setCorrectCount(newCorrect);
      setFeedbackMessage({ isCorrect: true, text: 'Correct! +10 points' });

      setTimeout(() => {
        advanceToNextQuestion(newScore, newCorrect, incorrectCount, lives);
      }, 1600);
    } else {
      soundFx.playIncorrect();
      const newIncorrect = incorrectCount + 1;
      const newLives = lives - 1;
      setIncorrectCount(newIncorrect);
      setLives(newLives);

      const isGameOver = newLives <= 0;
      setFeedbackMessage({
        isCorrect: false,
        text: isGameOver
          ? 'Incorrect answer! You lost all 3 lives. Generating results and certificate...'
          : 'Incorrect! 0 points',
        isGameOver,
      });

      setTimeout(() => {
        if (isGameOver) {
          onQuizComplete(score, correctCount, newIncorrect);
        } else {
          advanceToNextQuestion(score, correctCount, newIncorrect, newLives);
        }
      }, 1600);
    }
  };

  const advanceToNextQuestion = (
    currentScore: number,
    currentCorrect: number,
    currentIncorrect: number,
    currentLives: number
  ) => {
    setSelectedOption(null);
    setIsAnswered(false);
    setFeedbackMessage(null);

    if (currentLives <= 0) {
      onQuizComplete(currentScore, currentCorrect, currentIncorrect);
    } else if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Completed all questions
      onQuizComplete(currentScore, currentCorrect, currentIncorrect);
    }
  };

  const handleEarlyFinish = () => {
    if (window.confirm('Do you want to finish the challenge now and view your certificate with your current score?')) {
      onQuizComplete(score, correctCount, incorrectCount);
    }
  };

  const progressPercentage = Math.round(((currentIndex + 1) / questions.length) * 100);
  const timerPercentage = Math.max(0, Math.min(100, Math.round((timeLeft / QUESTION_TIME_LIMIT) * 100)));

  return (
    <div className={`max-w-5xl mx-auto px-4 py-6 flex flex-col justify-between min-h-[calc(100vh-100px)] ${tvMode ? 'scale-105' : ''}`}>
      {/* Top Header Controls & Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-3 text-sm font-bold text-white flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-black uppercase text-xs sm:text-sm shadow">
              QUESTION {currentIndex + 1} OF {questions.length}
            </span>
            {/* Lives Hearts */}
            <div className="flex items-center gap-1 bg-black/20 px-3 py-1 rounded-full border border-white/20">
              {[...Array(MAX_LIVES)].map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${
                    i < lives ? 'text-red-400 fill-red-500 animate-pulse' : 'text-gray-400 opacity-40'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Early finish button */}
            <button
              onClick={handleEarlyFinish}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/30 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Finish challenge and get certificate with current score"
            >
              <Flag className="w-3.5 h-3.5 text-yellow-300" />
              <span className="hidden sm:inline">Finish Challenge</span>
            </button>

            {/* 12s Countdown Pill */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-black text-sm sm:text-base shadow-lg transition-all ${
              timeLeft <= 3 ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-gray-900 border border-white/50'
            }`}>
              <Timer className={`w-5 h-5 ${timeLeft <= 3 ? 'text-white' : 'text-[#FF6B00]'}`} />
              <span>{timeLeft}s</span>
            </div>

            <div className="flex items-center gap-2 bg-white px-5 py-2 rounded-full text-[#FF6B00] font-black text-base sm:text-lg shadow-xl border border-orange-100">
              <Zap className="w-5 h-5 text-[#FF6B00] fill-[#FF6B00]" />
              <span>Score: {score}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Timer Progress */}
        <div className="space-y-1.5 mb-6">
          <div className="w-full bg-black/10 h-3 rounded-full overflow-hidden p-0.5 border border-white/20">
            <div
              className="bg-white h-full rounded-full transition-all duration-500 shadow"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {/* 12s Timer Line */}
          <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${timeLeft <= 3 ? 'bg-red-400' : 'bg-amber-300'}`}
              style={{ width: `${timerPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-gray-900 border border-gray-100 relative my-auto">
        {/* Question Type Indicator */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <span className="px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#39A900] font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4" />
            {currentQuestion.type === 'ES_TO_EN' ? 'SPANISH → ENGLISH' : 'ENGLISH → SPANISH'}
          </span>

          <span className="text-xs font-bold text-gray-500">
            12s per question • 6 options • 3 lives
          </span>
        </div>

        {/* Prompt Word */}
        <div className="text-center mb-6">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-2">
            {currentQuestion.type === 'ES_TO_EN' ? 'What is the English translation for?' : 'What does this word mean in Spanish?'}
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight">
            “{currentQuestion.promptWord}”
          </h2>
        </div>

        {/* 6 Answer Options Grid (A, B, C, D, E, F) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {currentQuestion.options.map((option, idx) => {
            const letter = String.fromCharCode(65 + idx); // A, B, C, D, E, F
            let btnStyle = 'bg-white border-2 border-gray-200 hover:border-[#FF6B00] hover:bg-[#FF6B00]/5 text-gray-900 font-extrabold';

            if (isAnswered) {
              if (option === currentQuestion.correctAnswer) {
                btnStyle = 'bg-emerald-50 border-2 border-[#39A900] text-emerald-950 font-black ring-2 ring-[#39A900]';
              } else if (option === selectedOption) {
                btnStyle = 'bg-red-50 border-2 border-red-500 text-red-950 font-black ring-2 ring-red-500';
              } else {
                btnStyle = 'bg-gray-50 border-2 border-gray-100 text-gray-400 opacity-50';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionSelect(option)}
                disabled={isAnswered}
                className={`flex items-center gap-3 p-4 sm:p-5 rounded-2xl font-black text-left text-sm sm:text-base transition-all cursor-pointer transform active:scale-95 shadow-sm ${btnStyle}`}
              >
                <span className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${
                  isAnswered && option === currentQuestion.correctAnswer
                    ? 'bg-[#39A900] text-white'
                    : isAnswered && option === selectedOption
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {letter}
                </span>

                <span className="flex-1 leading-snug">{option}</span>

                {isAnswered && option === currentQuestion.correctAnswer && (
                  <CheckCircle2 className="w-5 h-5 text-[#39A900] shrink-0" />
                )}
                {isAnswered && option === selectedOption && option !== currentQuestion.correctAnswer && (
                  <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Overlay Banner */}
        {feedbackMessage && (
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between transition-all animate-bounce ${
              feedbackMessage.isCorrect
                ? 'bg-emerald-50 border-[#39A900] text-emerald-900'
                : 'bg-red-50 border-red-400 text-red-900'
            }`}
          >
            <div className="flex items-center gap-3">
              {feedbackMessage.isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-[#39A900] shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-red-500 shrink-0" />
              )}
              <div>
                <span className="font-black text-base sm:text-lg block">{feedbackMessage.text}</span>
                {!feedbackMessage.isCorrect && (
                  <span className="text-xs text-gray-700 font-semibold">
                    Correct answer: <strong className="text-[#39A900] font-black">{currentQuestion.correctAnswer}</strong>
                  </span>
                )}
              </div>
            </div>

            {!feedbackMessage.isGameOver && (
              <button
                onClick={() => advanceToNextQuestion(score, correctCount, incorrectCount, lives)}
                className="px-4 py-2 bg-gray-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Participant Footer Status */}
      <div className="flex items-center justify-between text-xs text-white/90 pt-4 border-t border-white/20 font-bold">
        <div>
          Participant: <strong className="text-white font-black">{participant.fullName}</strong> ({participant.participantType === 'Aprendiz' ? 'Apprentice' : 'Instructor'})
        </div>
        <div>
          Program: <strong className="text-white font-black">{participant.program}</strong>
        </div>
      </div>
    </div>
  );
};

