export enum GameState {
  LOBBY = 'LOBBY',
  QUESTION_PREVIEW = 'QUESTION_PREVIEW',
  QUESTION_ACTIVE = 'QUESTION_ACTIVE',
  QUESTION_RESULT = 'QUESTION_RESULT',
  FINAL_LEADERBOARD = 'FINAL_LEADERBOARD'
}

export interface Question {
  id: string;
  text: string;
  answers: string[]; // Always 4 answers
  correctIndex: number;
  timeLimit: number; // seconds
}

export interface Player {
  id: string;
  name: string;
  score: number;
  lastAnswerCorrect: boolean;
  streak: number;
}

export interface GameData {
  pin: string;
  state: GameState;
  players: Player[];
  currentQuestionIndex: number;
  questions: Question[];
  currentQuestionStartTime: number | null; // Timestamp when question started
  answersReceived: Record<string, number>; // playerId -> answerIndex
}

export interface SavedQuiz {
  id: string;
  title: string;
  questions: Question[];
  createdAt: number;
}

// Network Events for BroadcastChannel
export type NetworkEvent =
  | { type: 'HOST_CREATE_GAME'; payload: { pin: string; questions: Question[] } }
  | { type: 'PLAYER_JOIN_REQUEST'; payload: { name: string; pin: string; playerId: string } }
  | { type: 'PLAYER_JOINED_SUCCESS'; payload: { playerId: string; gameData: GameData } }
  | { type: 'PLAYER_JOINED_FAILURE'; payload: { playerId: string; reason: string } }
  | { type: 'HOST_UPDATE_STATE'; payload: GameData }
  | { type: 'PLAYER_SUBMIT_ANSWER'; payload: { playerId: string; answerIndex: number; pin: string } }
  | { type: 'SYNC_REQUEST'; payload: { pin: string } };

export const COLORS = [
  'bg-red-500',    // Triangle
  'bg-blue-500',   // Diamond
  'bg-yellow-500', // Circle
  'bg-green-500',  // Square
];

export const ICONS = [
  '▲', // Triangle
  '◆', // Diamond
  '●', // Circle
  '■', // Square
];