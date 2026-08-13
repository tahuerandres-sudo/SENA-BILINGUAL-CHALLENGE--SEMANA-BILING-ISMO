import { QuizAttempt, VocabularyItem, ProgramInfo, AdminStats, PerformanceLevel } from '../types';
import { INITIAL_VOCABULARY, DEFAULT_PROGRAMS } from '../data/vocabularyBank';

const ATTEMPTS_KEY = 'sena_bilingual_quiz_attempts_v1';
const VOCABULARY_KEY = 'sena_bilingual_vocabulary_v1';
const PROGRAMS_KEY = 'sena_bilingual_programs_v1';
const ADMIN_PASSWORD_KEY = 'sena_bilingual_admin_pass_v1';

export function getAdminPassword(): string {
  if (typeof window === 'undefined') return 'sena2026';
  return localStorage.getItem(ADMIN_PASSWORD_KEY) || 'sena2026';
}

export function setAdminPassword(newPass: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ADMIN_PASSWORD_KEY, newPass);
}

export function getStoredPrograms(): ProgramInfo[] {
  if (typeof window === 'undefined') return DEFAULT_PROGRAMS;
  const stored = localStorage.getItem(PROGRAMS_KEY);
  if (!stored) {
    localStorage.setItem(PROGRAMS_KEY, JSON.stringify(DEFAULT_PROGRAMS));
    return DEFAULT_PROGRAMS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_PROGRAMS;
  }
}

export function savePrograms(programs: ProgramInfo[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PROGRAMS_KEY, JSON.stringify(programs));
}

export function getStoredVocabulary(): VocabularyItem[] {
  if (typeof window === 'undefined') return INITIAL_VOCABULARY;
  const stored = localStorage.getItem(VOCABULARY_KEY);
  if (!stored) {
    localStorage.setItem(VOCABULARY_KEY, JSON.stringify(INITIAL_VOCABULARY));
    return INITIAL_VOCABULARY;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_VOCABULARY;
  }
}

export function saveVocabulary(items: VocabularyItem[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(VOCABULARY_KEY, JSON.stringify(items));
}

export function getStoredAttempts(): QuizAttempt[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(ATTEMPTS_KEY);
  if (!stored) {
    // Seed initial mock attempts so stats look great on first launch
    const mockData = seedMockAttempts();
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(mockData));
    return mockData;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: QuizAttempt): void {
  const current = getStoredAttempts();
  const updated = [attempt, ...current];
  if (typeof window !== 'undefined') {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(updated));
  }
}

export function calculatePerformanceLevel(accuracyPercentage: number, score: number = 0): PerformanceLevel {
  if (score >= 800 || accuracyPercentage >= 90) return 'ENGLISH MASTER';
  if (score >= 500 || accuracyPercentage >= 75) return 'ENGLISH PRO';
  if (score >= 200 || accuracyPercentage >= 50) return 'ENGLISH CHALLENGER';
  return 'ENGLISH EXPLORER';
}

export function getAdminStats(): AdminStats {
  const attempts = getStoredAttempts();
  const totalParticipants = attempts.length;

  if (totalParticipants === 0) {
    return {
      totalParticipants: 0,
      totalApprentices: 0,
      totalInstructors: 0,
      totalProgramsCount: 0,
      averageScore: 0,
      averageAccuracy: 0,
      topProgramByParticipation: 'N/A',
      topProgramByScore: 'N/A',
      explorersCount: 0,
      challengersCount: 0,
      prosCount: 0,
      mastersCount: 0,
    };
  }

  const totalApprentices = attempts.filter(a => a.participantType === 'Aprendiz').length;
  const totalInstructors = attempts.filter(a => a.participantType === 'Instructor').length;

  const programsSet = new Set(attempts.map(a => a.program));
  const totalProgramsCount = programsSet.size;

  const sumScore = attempts.reduce((acc, a) => acc + a.score, 0);
  const sumAccuracy = attempts.reduce((acc, a) => acc + a.accuracy, 0);

  const averageScore = Math.round(sumScore / totalParticipants);
  const averageAccuracy = Math.round(sumAccuracy / totalParticipants);

  // Level counts
  let explorersCount = 0;
  let challengersCount = 0;
  let prosCount = 0;
  let mastersCount = 0;

  attempts.forEach(a => {
    if (a.level === 'ENGLISH MASTER') mastersCount++;
    else if (a.level === 'ENGLISH PRO') prosCount++;
    else if (a.level === 'ENGLISH CHALLENGER') challengersCount++;
    else explorersCount++;
  });

  // Program frequency & avg score per program
  const programCounts: Record<string, number> = {};
  const programScores: Record<string, { total: number; count: number }> = {};

  attempts.forEach(a => {
    programCounts[a.program] = (programCounts[a.program] || 0) + 1;

    if (!programScores[a.program]) {
      programScores[a.program] = { total: 0, count: 0 };
    }
    programScores[a.program].total += a.score;
    programScores[a.program].count += 1;
  });

  let topProgramByParticipation = 'N/A';
  let maxPart = 0;
  Object.entries(programCounts).forEach(([prog, count]) => {
    if (count > maxPart) {
      maxPart = count;
      topProgramByParticipation = prog;
    }
  });

  let topProgramByScore = 'N/A';
  let maxAvgScore = 0;
  Object.entries(programScores).forEach(([prog, data]) => {
    const avg = data.total / data.count;
    if (avg > maxAvgScore) {
      maxAvgScore = avg;
      topProgramByScore = prog;
    }
  });

  return {
    totalParticipants,
    totalApprentices,
    totalInstructors,
    totalProgramsCount,
    averageScore,
    averageAccuracy,
    topProgramByParticipation,
    topProgramByScore,
    explorersCount,
    challengersCount,
    prosCount,
    mastersCount,
  };
}

export function exportAttemptsToCSV(attempts: QuizAttempt[]): void {
  const headers = [
    'ID',
    'Nombre Completo',
    'Tipo Participante',
    'Programa',
    'Ficha',
    'Fecha',
    'Puntaje',
    'Aciertos',
    'Total Preguntas',
    'Porcentaje (%)',
    'Nivel'
  ];

  const rows = attempts.map(a => [
    `"${a.id}"`,
    `"${a.fullName.replace(/"/g, '""')}"`,
    `"${a.participantType}"`,
    `"${a.program.replace(/"/g, '""')}"`,
    `"${a.fichaNumber || 'N/A'}"`,
    `"${a.date}"`,
    a.score,
    a.correctAnswers,
    a.totalQuestions,
    `${a.accuracy}%`,
    `"${a.level}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `SENA_Bilingual_Challenge_Results_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function seedMockAttempts(): QuizAttempt[] {
  const mockNames = [
    { name: 'Carlos Mario Restrepo', type: 'Aprendiz' as const, program: 'Gestión Contable', ficha: '2849102', score: 980, correct: 98 },
    { name: 'María Alejandra Gómez', type: 'Aprendiz' as const, program: 'Sistemas', ficha: '2910394', score: 920, correct: 92 },
    { name: 'Ing. Jorge Eduardo Silva', type: 'Instructor' as const, program: 'Programación', ficha: '', score: 1000, correct: 100 },
    { name: 'Valentina Morales', type: 'Aprendiz' as const, program: 'Mesa y Bar', ficha: '2764109', score: 850, correct: 85 },
    { name: 'Andrés Felipe Castro', type: 'Aprendiz' as const, program: 'Desarrollo de Videojuegos', ficha: '2830192', score: 890, correct: 89 },
    { name: 'Dra. Patricia Arango', type: 'Instructor' as const, program: 'Gestión Empresarial', ficha: '', score: 950, correct: 95 },
    { name: 'Camila Torres', type: 'Aprendiz' as const, program: 'Cosmetología y Estética Integral', ficha: '2951029', score: 780, correct: 78 },
    { name: 'Santiago Ruiz', type: 'Aprendiz' as const, program: 'Electricidad', ficha: '2819203', score: 710, correct: 71 },
  ];

  return mockNames.map((item, idx) => {
    const accuracy = Math.round((item.correct / 100) * 100);
    const level = calculatePerformanceLevel(accuracy);
    return {
      id: `attempt-mock-${idx + 1}`,
      participantId: `part-mock-${idx + 1}`,
      fullName: item.name,
      participantType: item.type,
      program: item.program,
      fichaNumber: item.ficha || undefined,
      date: new Date(Date.now() - idx * 3600000 * 4).toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      timestamp: Date.now() - idx * 3600000 * 4,
      totalQuestions: 100,
      correctAnswers: item.correct,
      incorrectAnswers: 100 - item.correct,
      score: item.score,
      accuracy,
      level,
    };
  });
}
