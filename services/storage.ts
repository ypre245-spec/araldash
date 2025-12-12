import { SavedQuiz, Question } from '../types';

const STORAGE_KEY = 'kahoot_clones_quizzes';

// Simple ID generator to replace external dependency
export const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

export const getSavedQuizzes = (): SavedQuiz[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to load quizzes", e);
    return [];
  }
};

export const saveQuiz = (title: string, questions: Question[]): SavedQuiz => {
  const quizzes = getSavedQuizzes();
  const newQuiz: SavedQuiz = {
    id: generateId(),
    title: title || 'Untitled Quiz',
    questions,
    createdAt: Date.now()
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newQuiz, ...quizzes]));
  return newQuiz;
};

export const deleteQuiz = (id: string) => {
  const quizzes = getSavedQuizzes();
  const filtered = quizzes.filter(q => q.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};