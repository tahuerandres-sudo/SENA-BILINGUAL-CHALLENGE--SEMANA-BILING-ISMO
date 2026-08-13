import { Question, VocabularyItem, QuestionType } from '../types';
import { getStoredVocabulary } from './storage';

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateQuizQuestions(
  selectedProgram: string,
  totalQuestions: number = 100
): Question[] {
  const allVocab = getStoredVocabulary();

  // Filter technical vocabulary for selected program
  const technicalItems = allVocab.filter(item => item.program === selectedProgram && item.category === 'Technical');

  // SENA general vocabulary
  const senaItems = allVocab.filter(item => item.program === 'SENA_GENERAL' || item.category === 'SENA');

  // Workplace vocabulary
  const workplaceItems = allVocab.filter(item => item.program === 'WORKPLACE' || item.category === 'Workplace');

  // Pool priority: technical for program first, then sena, then workplace
  const programPool = shuffleArray(technicalItems);
  const generalPool = shuffleArray([...senaItems, ...workplaceItems]);

  let chosenItems: VocabularyItem[] = [];

  // Loop until we reach totalQuestions (100)
  while (chosenItems.length < totalQuestions) {
    if (programPool.length > 0) {
      chosenItems.push(...shuffleArray(programPool));
    }
    if (generalPool.length > 0) {
      chosenItems.push(...shuffleArray(generalPool));
    }
    if (chosenItems.length < totalQuestions) {
      const remaining = shuffleArray(allVocab);
      if (remaining.length > 0) {
        chosenItems.push(...remaining);
      } else {
        break;
      }
    }
  }

  // Slice to exact question count
  chosenItems = chosenItems.slice(0, totalQuestions);

  // Generate Questions from chosen items
  const questions: Question[] = chosenItems.map((item, idx) => {
    // Alternate question types ES_TO_EN and EN_TO_ES
    const qType: QuestionType = idx % 2 === 0 ? 'ES_TO_EN' : 'EN_TO_ES';

    let promptWord = '';
    let correctAnswer = '';

    if (qType === 'ES_TO_EN') {
      promptWord = item.spanishWord;
      correctAnswer = item.englishWord;
    } else {
      promptWord = item.englishWord;
      correctAnswer = item.spanishWord;
    }

    // Pick 5 distractors (making 6 total options)
    const distractors = getDistractors(item, qType, allVocab);

    // Combine correct answer and distractors, then shuffle
    const options = shuffleArray([correctAnswer, ...distractors]);

    return {
      id: `q-${idx + 1}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: qType,
      promptWord,
      correctAnswer,
      options,
      category: item.category,
      originalSpanish: item.spanishWord,
      originalEnglish: item.englishWord,
    };
  });

  return questions;
}

function getDistractors(
  targetItem: VocabularyItem,
  type: QuestionType,
  allVocab: VocabularyItem[]
): string[] {
  // If custom distractors exist
  if (type === 'ES_TO_EN' && targetItem.customDistractorsEN && targetItem.customDistractorsEN.length >= 5) {
    return shuffleArray(targetItem.customDistractorsEN).slice(0, 5);
  }
  if (type === 'EN_TO_ES' && targetItem.customDistractorsES && targetItem.customDistractorsES.length >= 5) {
    return shuffleArray(targetItem.customDistractorsES).slice(0, 5);
  }

  // Collect candidate wrong answers from all stored vocabulary
  const candidates: string[] = [];
  allVocab.forEach(v => {
    if (type === 'ES_TO_EN') {
      if (v.englishWord !== targetItem.englishWord) {
        candidates.push(v.englishWord);
      }
    } else {
      if (v.spanishWord !== targetItem.spanishWord) {
        candidates.push(v.spanishWord);
      }
    }
  });

  // Unique candidates
  const uniqueCandidates = Array.from(new Set(candidates));

  // Fallbacks if vocab pool is small
  const fallbacksEN = ['Strategy', 'Process', 'Quality', 'Analysis', 'Development', 'Structure', 'Operation', 'Method', 'Standard', 'System'];
  const fallbacksES = ['Estrategia', 'Proceso', 'Calidad', 'Análisis', 'Desarrollo', 'Estructura', 'Operación', 'Método', 'Estándar', 'Sistema'];

  const fallbackList = type === 'ES_TO_EN' ? fallbacksEN : fallbacksES;
  fallbackList.forEach(fb => {
    if (!uniqueCandidates.includes(fb) && fb !== (type === 'ES_TO_EN' ? targetItem.englishWord : targetItem.spanishWord)) {
      uniqueCandidates.push(fb);
    }
  });

  return shuffleArray(uniqueCandidates).slice(0, 5);
}
