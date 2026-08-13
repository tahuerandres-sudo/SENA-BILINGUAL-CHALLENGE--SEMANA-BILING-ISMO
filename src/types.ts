export type ParticipantType = 'Aprendiz' | 'Instructor';

export interface Participant {
  id: string;
  fullName: string;
  participantType: ParticipantType;
  program: string;
  fichaNumber?: string;
  photoUrl?: string;
  registeredAt: string;
}

export type VocabularyCategory = 'Technical' | 'SENA' | 'Workplace';

export interface VocabularyItem {
  id: string;
  program: string; // 'Gestión Contable', 'Mesa y Bar', 'SENA_GENERAL', 'WORKPLACE', etc.
  category: VocabularyCategory;
  spanishWord: string;
  englishWord: string;
  customDistractorsES?: string[];
  customDistractorsEN?: string[];
}

export type QuestionType = 'ES_TO_EN' | 'EN_TO_ES';

export interface Question {
  id: string;
  type: QuestionType;
  promptWord: string;
  correctAnswer: string;
  options: string[]; // 4 options
  category: VocabularyCategory;
  originalSpanish: string;
  originalEnglish: string;
}

export type PerformanceLevel = 
  | 'ENGLISH EXPLORER'
  | 'ENGLISH CHALLENGER'
  | 'ENGLISH PRO'
  | 'ENGLISH MASTER';

export interface QuizAttempt {
  id: string;
  participantId: string;
  fullName: string;
  participantType: ParticipantType;
  program: string;
  fichaNumber?: string;
  photoUrl?: string;
  date: string;
  timestamp: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  accuracy: number; // 0 - 100
  level: PerformanceLevel;
}

export interface ProgramInfo {
  id: string;
  name: string;
  isCustom?: boolean;
}

export interface AdminStats {
  totalParticipants: number;
  totalApprentices: number;
  totalInstructors: number;
  totalProgramsCount: number;
  averageScore: number;
  averageAccuracy: number;
  topProgramByParticipation: string;
  topProgramByScore: string;
  explorersCount: number;
  challengersCount: number;
  prosCount: number;
  mastersCount: number;
}
