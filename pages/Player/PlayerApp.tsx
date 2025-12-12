import React, { useEffect, useState, useRef } from 'react';
import { network } from '../../services/network';
import { GameData, GameState, NetworkEvent, COLORS, ICONS } from '../../types';
import { generateId } from '../../services/storage';
import { Loader2, CheckCircle, XCircle, ArrowLeft, Flame, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PlayerApp() {
  const navigate = useNavigate();
  const [playerId] = useState(() => {
    const stored = localStorage.getItem('kahoot_player_id');
    if (stored) return stored;
    const newId = generateId();
    localStorage.setItem('kahoot_player_id', newId);
    return newId;
  });

  const [connected, setConnected] = useState(false);
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [submittedAnswer, setSubmittedAnswer] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = network.subscribe((event: NetworkEvent) => {
        if (event.type === 'PLAYER_JOINED_SUCCESS' && event.payload.playerId === playerId) {
            setConnected(true);
            setGameData(event.payload.gameData);
        }
        
        if (event.type === 'HOST_UPDATE_STATE') {
            if (pin && event.payload.pin === pin) {
                setGameData(event.payload);
                if (event.payload.state === GameState.QUESTION_ACTIVE && gameData?.state !== GameState.QUESTION_ACTIVE) {
                     setSubmittedAnswer(null);
                }
            }
        }
    });

    if (pin && connected) {
        network.send({ type: 'SYNC_REQUEST', payload: { pin } });
    }

    return unsubscribe;
  }, [playerId, pin, connected, gameData?.state]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && pin) {
        network.send({ 
            type: 'PLAYER_JOIN_REQUEST', 
            payload: { name, pin, playerId } 
        });
    }
  };

  const submitAnswer = (index: number) => {
    if (!gameData) return;
    setSubmittedAnswer(index);
    network.send({
        type: 'PLAYER_SUBMIT_ANSWER',
        payload: { playerId, pin, answerIndex: index }
    });
  };

  if (!connected || !gameData) {
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
             <div className="bg-white text-black p-8 rounded-xl shadow-2xl max-w-sm w-full relative">
                <button 
                    onClick={() => navigate('/')}
                    className="absolute top-4 left-4 p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-all"
                    title="Back to Home"
                >
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-2xl font-black text-center mb-6 mt-4">Join Game</h2>
                <form onSubmit={handleJoin} className="space-y-4">
                    <input 
                        className="w-full bg-gray-100 border-2 border-gray-300 p-3 rounded-lg font-bold text-center text-xl focus:border-black focus:outline-none"
                        placeholder="Game PIN"
                        value={pin}
                        onChange={e => setPin(e.target.value)}
                        required
                    />
                    <input 
                        className="w-full bg-gray-100 border-2 border-gray-300 p-3 rounded-lg font-bold text-center text-xl focus:border-black focus:outline-none"
                        placeholder="Nickname"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                    <button className="w-full bg-black text-white font-bold py-3 rounded-lg shadow-[0_4px_0_gray] active:translate-y-[2px] active:shadow-none transition-all">
                        Enter
                    </button>
                </form>
             </div>
        </div>
    );
  }

  const myPlayer = gameData.players.find(p => p.id === playerId);

  if (gameData.state === GameState.LOBBY) {
      return (
          <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
              <h1 className="text-3xl font-bold mb-4">You're in!</h1>
              <p className="text-xl">See your nickname on screen?</p>
              <div className="mt-8 bg-white/20 px-8 py-2 rounded-full font-black text-xl animate-bounce">
                {myPlayer?.name}
              </div>
          </div>
      );
  }

  if (gameData.state === GameState.QUESTION_PREVIEW) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 bg-purple-700">
             <h1 className="text-4xl font-black animate-pulse">Get Ready!</h1>
             <div className="mt-4 loader w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
  }

  if (gameData.state === GameState.QUESTION_ACTIVE) {
    if (submittedAnswer !== null) {
         return (
             <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
                 <h2 className="text-3xl font-bold mb-4">Answer Sent!</h2>
                 <p className="opacity-80">Wait for others...</p>
                 <div className="mt-8">
                     <Loader2 size={64} className="animate-spin text-white/50" />
                 </div>
             </div>
         );
    }
    
    const currentQ = gameData.questions[gameData.currentQuestionIndex] || { text: 'Loading...', answers: [] };
    const isTrueFalse = currentQ.answers.length === 2;

    return (
        <div className="flex flex-col h-screen p-4">
            <div className="bg-white text-black p-4 rounded-xl shadow-lg mb-4 text-center">
                 <h2 className="text-lg md:text-xl font-bold leading-tight">{currentQ.text}</h2>
            </div>

            <div className={`grid gap-4 flex-1 pb-safe ${isTrueFalse ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-2'}`}>
                {currentQ.answers.map((ans, idx) => {
                    let btnColor = COLORS[idx];
                    let btnIcon = ICONS[idx];

                    // Kahoot style True/False Overrides
                    if (isTrueFalse) {
                        btnColor = idx === 0 ? 'bg-blue-600' : 'bg-red-600'; // True = Blue, False = Red
                        btnIcon = idx === 0 ? '◆' : '▲';
                    }

                    return (
                        <button
                            key={idx}
                            onClick={() => submitAnswer(idx)}
                            className={`${btnColor} rounded-xl shadow-[0_6px_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-[6px] transition-all flex flex-col items-center justify-center p-4 relative overflow-hidden group`}
                        >
                            {/* Background Icon Opacity */}
                            <span className="absolute text-8xl text-black/10 transform rotate-12 -bottom-4 -right-4">{btnIcon}</span>
                            
                            <span className="text-4xl text-white drop-shadow-md mb-2 relative z-10">{btnIcon}</span>
                            <span className="text-white font-bold text-2xl leading-tight text-center relative z-10 break-words w-full">
                                {ans}
                            </span>
                        </button>
                    )
                })}
            </div>
        </div>
    );
  }

  if (gameData.state === GameState.QUESTION_RESULT || gameData.state === GameState.FINAL_LEADERBOARD) {
     const isCorrect = myPlayer?.lastAnswerCorrect;
     // Players array is sorted by score in HostApp
     const rank = (gameData.players.findIndex(p => p.id === playerId)) + 1;
     
     return (
         <div className={`flex flex-col items-center justify-center min-h-screen text-center p-4 ${isCorrect ? 'bg-green-600' : 'bg-red-600'}`}>
            <div className="bg-white/20 p-8 rounded-full mb-4">
                {isCorrect ? <CheckCircle size={64} /> : <XCircle size={64} />}
            </div>
            <h1 className="text-4xl font-black mb-2">{isCorrect ? "Correct!" : "Incorrect"}</h1>
            <p className="text-xl mb-8 opacity-90">{isCorrect ? `+ ${myPlayer?.score - (gameData.players.find(p => p.id === playerId)?.score || 0) < 0 ? 'points' : 'Points'}` : "Better luck next time"}</p>
            
            <div className="w-full max-w-sm bg-black/20 p-6 rounded-xl space-y-4">
                <div className="flex justify-between items-center border-b border-white/20 pb-4">
                     <div className="text-left">
                        <div className="text-xs uppercase font-bold opacity-70">Rank</div>
                        <div className="text-3xl font-black flex items-center gap-2">
                             <Trophy size={24} className="text-yellow-400" />
                             {rank}{rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th'}
                        </div>
                     </div>
                     <div className="text-right">
                        <div className="text-xs uppercase font-bold opacity-70">Streak</div>
                        <div className="text-3xl font-black flex items-center justify-end gap-2">
                             {myPlayer?.streak} <Flame size={24} className={myPlayer?.streak && myPlayer.streak > 2 ? "text-orange-500 fill-orange-500 animate-pulse" : "text-white/50"} />
                        </div>
                     </div>
                </div>
                <div>
                     <div className="text-xs uppercase font-bold opacity-70 text-left">Total Score</div>
                     <div className="text-4xl font-black text-left">{myPlayer?.score}</div>
                </div>
            </div>
            
            <div className="mt-8 text-white/50 text-sm animate-pulse">Look at host screen...</div>
         </div>
     );
  }

  return <div>Wait...</div>;
}