import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { network } from '../../services/network';
import { GameData, GameState, NetworkEvent, Player, Question, SavedQuiz } from '../../types';
import Lobby from './Lobby';
import GameRunner from './GameRunner';

const generatePin = () => Math.floor(100000 + Math.random() * 900000).toString();

// Pure function to calculate results to be used by both timer and all-answers trigger
const calculateResults = (data: GameData): GameData => {
  const { currentQuestionIndex, questions, players, currentQuestionStartTime, answersReceived } = data;
  const currentQ = questions[currentQuestionIndex];
  
  const updatedPlayers = players.map(p => {
    const answer = answersReceived[p.id];
    const isCorrect = answer === currentQ.correctIndex;
    let points = 0;
    if (isCorrect) {
        // Points calculation based on time
        const now = Date.now();
        const start = currentQuestionStartTime || now;
        const elapsed = (now - start) / 1000;
        // Clamp ratio between 0 and 1
        const timeLimit = currentQ.timeLimit || 20;
        const timeLeftRatio = Math.max(0, Math.min(1, 1 - (elapsed / timeLimit)));
        // 500 base + 500 speed bonus
        points = Math.round(500 + (500 * timeLeftRatio)); 
    }
    return {
        ...p,
        score: p.score + points,
        lastAnswerCorrect: isCorrect,
        streak: isCorrect ? p.streak + 1 : 0
    };
  }).sort((a, b) => b.score - a.score);

  return {
      ...data,
      players: updatedPlayers,
      state: GameState.QUESTION_RESULT
  };
};

export default function HostApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const quizData = (location.state as { quizData: SavedQuiz } | null)?.quizData;

  const [gameData, setGameData] = useState<GameData>({
    pin: generatePin(),
    state: GameState.LOBBY,
    players: [],
    currentQuestionIndex: 0,
    questions: quizData?.questions || [],
    currentQuestionStartTime: null,
    answersReceived: {}
  });

  // Redirect if no quiz loaded
  useEffect(() => {
      if (!quizData) {
          navigate('/library');
      }
  }, [quizData, navigate]);

  // We use a ref for gameData in the network listener to avoid stale closures
  const gameDataRef = useRef(gameData);
  useEffect(() => { gameDataRef.current = gameData; }, [gameData]);

  useEffect(() => {
    // HOST LOGIC: Listen for player joins and answers
    const unsubscribe = network.subscribe((event: NetworkEvent) => {
      const currentData = gameDataRef.current;

      if (event.type === 'PLAYER_JOIN_REQUEST') {
        const { pin, name, playerId } = event.payload;
        if (pin === currentData.pin) {
          // Check if name taken
          if (currentData.players.find(p => p.name === name)) {
            network.send({ type: 'PLAYER_JOINED_FAILURE', payload: { playerId, reason: 'Name taken' } });
            return;
          }
          
          const newPlayer: Player = { id: playerId, name, score: 0, lastAnswerCorrect: false, streak: 0 };
          const newGameData = {
            ...currentData,
            players: [...currentData.players, newPlayer]
          };
          
          setGameData(newGameData);
          network.send({ type: 'PLAYER_JOINED_SUCCESS', payload: { playerId, gameData: newGameData } });
          network.send({ type: 'HOST_UPDATE_STATE', payload: newGameData });
        }
      }

      if (event.type === 'PLAYER_SUBMIT_ANSWER') {
        const { pin, playerId, answerIndex } = event.payload;
        if (pin === currentData.pin && currentData.state === GameState.QUESTION_ACTIVE) {
          // Record answer
          const newAnswers = { ...currentData.answersReceived, [playerId]: answerIndex };
          let newGameData = { ...currentData, answersReceived: newAnswers };
          
          // CHECK: Have all players answered?
          const playerCount = newGameData.players.length;
          const answerCount = Object.keys(newAnswers).length;
          
          if (playerCount > 0 && answerCount >= playerCount) {
             // AUTO ADVANCE
             newGameData = calculateResults(newGameData);
          }
          
          setGameData(newGameData);
          network.send({ type: 'HOST_UPDATE_STATE', payload: newGameData });
        }
      }

      if (event.type === 'SYNC_REQUEST') {
         if (event.payload.pin === currentData.pin) {
             network.send({ type: 'HOST_UPDATE_STATE', payload: currentData });
         }
      }
    });

    return unsubscribe;
  }, []);

  const broadcastUpdate = (newData: GameData) => {
    setGameData(newData);
    network.send({ type: 'HOST_UPDATE_STATE', payload: newData });
  };

  const handleStartGame = (questions: Question[]) => {
    const newData: GameData = {
      ...gameData,
      questions,
      state: GameState.QUESTION_PREVIEW,
      currentQuestionIndex: 0,
      answersReceived: {}
    };
    broadcastUpdate(newData);
  };

  const handleNextState = () => {
    const { state, currentQuestionIndex, questions } = gameData;
    let newData = { ...gameData };

    if (state === GameState.QUESTION_PREVIEW) {
      newData.state = GameState.QUESTION_ACTIVE;
      newData.currentQuestionStartTime = Date.now();
      newData.answersReceived = {};
    } else if (state === GameState.QUESTION_ACTIVE) {
      // Called by timer expiration
      newData = calculateResults(newData);
    } else if (state === GameState.QUESTION_RESULT) {
      if (currentQuestionIndex + 1 < questions.length) {
        newData.currentQuestionIndex += 1;
        newData.state = GameState.QUESTION_PREVIEW;
        newData.answersReceived = {};
      } else {
        newData.state = GameState.FINAL_LEADERBOARD;
      }
    }

    broadcastUpdate(newData);
  };

  if (!quizData) return null; // Or loading spinner, but effect redirects

  if (gameData.state === GameState.LOBBY) {
    return (
        <Lobby 
            pin={gameData.pin} 
            players={gameData.players} 
            onStart={() => handleStartGame(gameData.questions)} 
        />
    );
  }

  return (
    <GameRunner 
        gameData={gameData} 
        onNext={handleNextState} 
    />
  );
}