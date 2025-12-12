import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';
import { v4 as uuidv4 } from 'uuid';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const generateQuiz = async (topic: string, count: number = 5, file?: { mimeType: string, data: string }): Promise<Question[]> => {
  const ai = getAiClient();
  
  let promptText = `Generate ${count} trivia questions.`;
  if (topic) {
    promptText += ` The topic is "${topic}".`;
  }
  if (file) {
    promptText += ` Use the attached document as the primary source material.`;
  }

  promptText += `
  Mix "Multiple Choice" (4 answers) and "True/False" (2 answers) questions.
  For True/False, the answers must be exactly ["True", "False"].
  The tone should be fun and engaging like a game show.`;

  const parts: any[] = [{ text: promptText }];
  
  // Attach file if present
  if (file) {
      parts.push({
          inlineData: {
              mimeType: file.mimeType,
              data: file.data
          }
      });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The question text" },
              answers: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of answers. Must be 4 items for MC, or 2 items ['True', 'False'] for T/F."
              },
              correctIndex: { type: Type.INTEGER, description: "Index of the correct answer" }
            },
            required: ["text", "answers", "correctIndex"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || '[]');
    
    // Transform to our internal Question format
    return rawData.map((q: any) => ({
      id: uuidv4(),
      text: q.text,
      answers: q.answers,
      correctIndex: q.correctIndex,
      timeLimit: 20 // Default 20 seconds
    }));

  } catch (error) {
    console.error("Gemini generation failed", error);
    // Fallback
    return [
      {
        id: '1',
        text: 'The earth is flat.',
        answers: ['True', 'False'],
        correctIndex: 1,
        timeLimit: 20
      },
      {
        id: '2',
        text: 'What is the capital of France?',
        answers: ['London', 'Berlin', 'Madrid', 'Paris'],
        correctIndex: 3,
        timeLimit: 20
      }
    ];
  }
};