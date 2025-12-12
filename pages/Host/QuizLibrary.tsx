import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSavedQuizzes, deleteQuiz } from '../../services/storage';
import { SavedQuiz } from '../../types';
import { Plus, Play, Trash2, ArrowLeft } from 'lucide-react';

export default function QuizLibrary() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<SavedQuiz[]>([]);

  useEffect(() => {
    setQuizzes(getSavedQuizzes());
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this quiz?")) {
        deleteQuiz(id);
        setQuizzes(getSavedQuizzes());
    }
  };

  const handleHost = (quiz: SavedQuiz) => {
    navigate('/host', { state: { quizData: quiz } });
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-4">
                 <button onClick={() => navigate('/')} className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white">
                    <ArrowLeft />
                 </button>
                 <h1 className="text-4xl font-black text-white drop-shadow-md">My Library</h1>
             </div>
             <button 
                onClick={() => navigate('/create')}
                className="bg-white text-[#46178f] font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-gray-100 flex items-center gap-2 transition-transform active:scale-95"
             >
                <Plus size={20} /> Create New
             </button>
        </div>

        {quizzes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-black/20 rounded-2xl border-2 border-dashed border-white/30 text-white/50">
                <p className="text-2xl font-bold mb-4">No quizzes found</p>
                <button onClick={() => navigate('/create')} className="underline hover:text-white">Create your first quiz!</button>
            </div>
        ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quizzes.map((quiz) => (
                    <div 
                        key={quiz.id} 
                        onClick={() => handleHost(quiz)}
                        className="bg-white text-gray-800 rounded-xl p-6 shadow-xl cursor-pointer hover:-translate-y-2 transition-transform group relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={(e) => handleDelete(quiz.id, e)}
                                className="bg-red-100 text-red-600 p-2 rounded-lg hover:bg-red-200"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                        
                        <div className="h-2 w-full bg-[#46178f] absolute top-0 left-0"></div>
                        
                        <h2 className="text-2xl font-bold mb-2 line-clamp-2">{quiz.title}</h2>
                        <div className="flex items-center gap-2 text-gray-500 text-sm mb-6">
                            <span className="bg-gray-100 px-2 py-1 rounded font-bold">{quiz.questions.length} Qs</span>
                            <span>•</span>
                            <span>{new Date(quiz.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <button className="w-full bg-[#46178f] text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-[#3c137a]">
                            <Play size={18} fill="currentColor" /> Host This
                        </button>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}