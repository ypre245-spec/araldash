import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Presentation, Library } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-6xl font-black mb-8 text-white drop-shadow-md tracking-tighter italic animate-float">
        AralDash!
      </h1>
      
      <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-xl max-w-md w-full border border-white/20">
        <p className="mb-8 text-lg font-medium text-white/90">
          A server-client simulation. <br/>
          <span className="text-yellow-300 font-bold">Open two tabs</span> to test!
        </p>

        <div className="space-y-4">
          <button 
            onClick={() => navigate('/play')}
            className="w-full flex items-center justify-center gap-3 bg-white text-[#46178f] font-bold text-xl py-4 rounded-lg shadow-[0_4px_0_rgb(200,200,200)] active:shadow-none active:translate-y-[4px] transition-all hover:bg-gray-100"
          >
            <Gamepad2 size={28} />
            Join Game
          </button>

          <div className="flex items-center gap-4 w-full">
            <div className="h-[1px] bg-white/30 flex-1"></div>
            <span className="text-sm font-bold opacity-70">OR</span>
            <div className="h-[1px] bg-white/30 flex-1"></div>
          </div>

          <button 
            onClick={() => navigate('/library')}
            className="w-full flex items-center justify-center gap-3 bg-[#333] text-white font-bold text-lg py-3 rounded-lg shadow-[0_4px_0_rgb(0,0,0)] active:shadow-none active:translate-y-[4px] transition-all hover:bg-[#444]"
          >
            <Library size={24} />
            My Quizzes
          </button>
        </div>
      </div>
      
      <footer className="mt-12 text-sm text-white/50">
        Powered by Gemini 2.5 • React • Tailwind
      </footer>
    </div>
  );
}