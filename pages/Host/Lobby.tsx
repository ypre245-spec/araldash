import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Player } from '../../types';
import { User, Play, LogOut } from 'lucide-react';

interface Props {
  pin: string;
  players: Player[];
  onStart: () => void;
}

export default function Lobby({ pin, players, onStart }: Props) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-screen">
      <div className="bg-white/10 backdrop-blur-sm p-4 flex justify-between items-center relative z-50">
        <div className="flex items-center gap-4">
             <button 
                onClick={() => navigate('/library')}
                className="bg-red-500/20 hover:bg-red-500/40 text-white p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold cursor-pointer"
             >
                <LogOut size={16} /> Exit
             </button>
             <div className="text-xl font-bold">PIN: <span className="text-4xl bg-white text-black px-4 py-1 rounded-lg ml-2 select-all">{pin}</span></div>
        </div>
        <div className="text-xl font-bold bg-black/30 px-4 py-2 rounded-lg">{players.length} Players</div>
      </div>

      <div className="flex-1 p-8 overflow-y-auto relative z-10">
        <div className="flex flex-wrap gap-4 justify-center">
            {players.length === 0 && (
                <div className="text-white/50 text-2xl mt-20 animate-pulse">Waiting for players to join...</div>
            )}
            {players.map(p => (
                <div key={p.id} className="bg-black/40 text-white font-bold text-xl px-6 py-3 rounded-full flex items-center gap-2 animate-[bounce_0.5s_ease-out]">
                    <User size={20} />
                    {p.name}
                </div>
            ))}
        </div>
      </div>

      <div className="p-6 bg-black/20 backdrop-blur-md flex justify-end relative z-50">
         <button 
            onClick={onStart}
            disabled={players.length === 0}
            className="bg-white text-black font-bold text-2xl py-3 px-12 rounded-lg shadow-[0_4px_0_rgb(150,150,150)] active:shadow-none active:translate-y-[4px] transition-all disabled:opacity-50 hover:bg-gray-100 flex items-center gap-2"
         >
            Start Game <Play fill="currentColor" />
         </button>
      </div>
    </div>
  );
}