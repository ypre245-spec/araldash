import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameData, GameState, COLORS, ICONS } from '../../types';
import { X } from 'lucide-react';

interface Props {
  gameData: GameData;
  onNext: () => void;
}

export default function GameRunner({ gameData, onNext }: Props) {
  const navigate = useNavigate();
  const currentQ = gameData.questions[gameData.currentQuestionIndex];
  const [timeLeft, setTimeLeft] = useState(currentQ.timeLimit);

  useEffect(() => {
    if (gameData.state === GameState.QUESTION_ACTIVE) {
        setTimeLeft(currentQ.timeLimit);
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    onNext(); // Auto advance if time up
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }
  }, [gameData.state, currentQ, onNext]);

  const handleExit = () => {
    navigate('/library');
  };

  const renderExitButton = () => (
    <button 
        onClick={handleExit}
        className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 p-2 rounded-full text-white z-50 cursor-pointer pointer-events-auto"
        title="End Game"
    >
        <X size={24} />
    </button>
  );

  // Preview Screen
  if (gameData.state === GameState.QUESTION_PREVIEW) {
    return (
        <div className="flex flex-col items-center justify-center h-screen text-center p-8 bg-pink-600 relative overflow-hidden">
            {renderExitButton()}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
            
            <h2 className="text-2xl font-bold uppercase mb-4 opacity-80 relative z-10">Question {gameData.currentQuestionIndex + 1} of {gameData.questions.length}</h2>
            
            <div className="bg-white text-pink-600 p-8 rounded-2xl shadow-2xl max-w-4xl relative z-10 transform rotate-1 transition-transform hover:rotate-0">
                <h1 className="text-4xl md:text-5xl font-black">{currentQ.text}</h1>
            </div>

            <div className="mt-12 flex flex-col items-center relative z-10">
                 <div className="text-xl font-bold mb-4">Are you ready?</div>
                 <button onClick={onNext} className="bg-black/20 hover:bg-black/40 text-white font-bold py-3 px-12 rounded-full text-xl transition-all active:scale-95">Start Question</button>
            </div>
        </div>
    );
  }

  // Active Question Screen
  if (gameData.state === GameState.QUESTION_ACTIVE) {
      const answerCount = Object.keys(gameData.answersReceived).length;
      const isTrueFalse = currentQ.answers.length === 2;

      return (
        <div className="flex flex-col h-screen relative">
            {renderExitButton()}
            <div className="flex justify-between p-6">
                <div className="bg-purple-800/80 px-6 py-3 rounded-full font-black text-2xl shadow-lg">{answerCount} Answers</div>
                <div className="bg-purple-800/80 rounded-full w-20 h-20 flex items-center justify-center font-black text-3xl border-4 border-white/20 shadow-lg animate-pulse">
                    {timeLeft}
                </div>
            </div>
            
            <div className="flex-1 flex items-center justify-center px-4">
                 <div className="bg-white text-black text-3xl md:text-5xl font-bold text-center p-12 rounded-xl shadow-2xl max-w-5xl w-full">
                    {currentQ.text}
                 </div>
            </div>

            <div className={`grid gap-4 p-4 h-1/3 min-h-[300px] ${isTrueFalse ? 'grid-cols-2' : 'grid-cols-2'}`}>
                {currentQ.answers.map((ans, idx) => {
                    let bgColor = COLORS[idx];
                    let icon = ICONS[idx];
                    
                    if (isTrueFalse) {
                        bgColor = idx === 0 ? 'bg-blue-600' : 'bg-red-600';
                        icon = idx === 0 ? '◆' : '▲';
                    }

                    return (
                        <div key={idx} className={`${bgColor} flex items-center justify-center p-6 rounded-xl shadow-lg transform transition-transform`}>
                            <span className="text-5xl mr-6 text-white/50">{icon}</span>
                            <span className="text-3xl md:text-4xl font-bold text-white drop-shadow-md">{ans}</span>
                        </div>
                    );
                })}
            </div>
             <div className="flex justify-center pb-4">
                <button onClick={onNext} className="bg-white/20 hover:bg-white/30 px-6 py-2 rounded text-sm font-bold backdrop-blur-sm">Skip Timer</button>
            </div>
        </div>
      );
  }

  // Result / Leaderboard
  if (gameData.state === GameState.QUESTION_RESULT || gameData.state === GameState.FINAL_LEADERBOARD) {
     const isFinal = gameData.state === GameState.FINAL_LEADERBOARD;
     return (
        <div className="flex flex-col h-screen bg-[#381272] relative overflow-hidden">
             {renderExitButton()}
             <div className="p-8 text-center relative z-10">
                <h1 className="text-5xl font-black mb-2 tracking-tight text-white drop-shadow-lg">{isFinal ? "PODIUM" : "Scoreboard"}</h1>
             </div>

             <div className="flex-1 flex items-end justify-center gap-4 pb-20 px-8 relative z-10">
                {gameData.players.slice(0, 5).map((player, index) => {
                     // Simple podium heights
                     const height = index === 0 ? 'h-72' : index === 1 ? 'h-52' : index === 2 ? 'h-36' : 'h-24';
                     const color = index === 0 ? 'bg-[#ffd700]' : index === 1 ? 'bg-[#c0c0c0]' : index === 2 ? 'bg-[#cd7f32]' : 'bg-purple-500';
                     const textColor = index < 3 ? 'text-black/70' : 'text-white';
                     
                     return (
                        <div key={player.id} className="flex flex-col items-center group">
                            <div className="font-bold text-2xl mb-3 text-white drop-shadow-md group-hover:scale-110 transition-transform">{player.name}</div>
                            <div className="font-bold text-xl mb-1 text-white/80">{player.score}</div>
                            <div className={`${color} ${height} w-24 md:w-40 rounded-t-lg shadow-2xl flex items-end justify-center pb-6 transform transition-all hover:-translate-y-2`}>
                                <span className={`text-5xl font-black ${textColor}`}>{index + 1}</span>
                            </div>
                        </div>
                     );
                })}
             </div>
             
             {/* Background Particles */}
             <div className="absolute inset-0 opacity-20 pointer-events-none">
                 <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full blur-xl animate-pulse"></div>
                 <div className="absolute top-40 right-40 w-32 h-32 bg-purple-400 rounded-full blur-2xl animate-pulse"></div>
             </div>
             
             <div className="p-6 flex justify-end bg-black/20 relative z-10">
                <button 
                    onClick={onNext}
                    className="bg-white text-black font-bold text-xl py-3 px-12 rounded-lg shadow-[0_4px_0_rgb(150,150,150)] active:shadow-none active:translate-y-[4px] transition-all hover:bg-gray-100"
                >
                    {isFinal ? "Play Again" : "Next"}
                </button>
             </div>
        </div>
     );
  }

  return <div>Loading...</div>;
}