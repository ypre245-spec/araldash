import { Question } from '../types';

// AI features have been removed.
export const generateQuiz = async (topic: string, count: number = 5, file?: { mimeType: string, data: string }): Promise<Question[]> => {
  throw new Error("AI generation is disabled.");
};