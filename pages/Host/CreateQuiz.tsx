import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveQuiz, generateId } from '../../services/storage';
import { Question } from '../../types';
import { Plus, Trash2, PenTool, Play, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [quizTitle, setQuizTitle] = useState('');
  
  // Manual State
  const [manualQuestions, setManualQuestions] = useState<Question[]>([]);
  
  // New Question Input
  const [currentText, setCurrentText] = useState('');
  const [currentAnswers, setCurrentAnswers] = useState(['', '', '', '']);
  const [currentCorrect, setCurrentCorrect] = useState(0);

  const isManualFormValid = currentText.length > 0 && !currentAnswers.some(a => !a.trim());

  const addManualQuestion = () => {
    if (!currentText || currentAnswers.some(a => !a.trim())) {
        toast.error("Please fill in the question and all 4 answers.");
        return;
    }
    
    const newQ: Question = {
        id: generateId(),
        text: currentText,
        answers: [...currentAnswers],
        correctIndex: currentCorrect,
        timeLimit: 20
    };
    
    setManualQuestions([...manualQuestions, newQ]);
    // Reset inputs
    setCurrentText('');
    setCurrentAnswers(['', '', '', '']);
    setCurrentCorrect(0);
    toast.success("Question added!");
  };

  const removeQuestion = (id: string) => {
    setManualQuestions(manualQuestions.filter(q => q.id !== id));
  };

  const validateAndSave = () => {
      if (!quizTitle.trim()) {
          toast.error("Please enter a Quiz Title at the top.");
          return false;
      }
      
      let finalQuestions = [...manualQuestions];
      
      // Check if there's a valid question waiting in the inputs
      if (isManualFormValid) {
         // Auto-add it
         const newQ: Question = {
            id: generateId(),
            text: currentText,
            answers: [...currentAnswers],
            correctIndex: currentCorrect,
            timeLimit: 20
        };
        finalQuestions.push(newQ);
        toast.success("Current question added to quiz.");
      } else if (currentText.trim() || currentAnswers.some(a => a.trim())) {
          // There is incomplete data
          if (!window.confirm("The current question in the editor is incomplete and won't be saved. Continue?")) {
              return false;
          }
      }

      if (finalQuestions.length === 0) {
          toast.error("You need at least one question to save.");
          return false;
      }
      
      return { title: quizTitle, questions: finalQuestions };
  };

  const handleSave = () => {
    const data = validateAndSave();
    if (!data) return;
    saveQuiz(data.title, data.questions);
    toast.success("Quiz saved to Library!");
    navigate('/library');
  };

  const handleSaveAndHost = () => {
    const data = validateAndSave();
    if (!data) return;
    const saved = saveQuiz(data.title, data.questions);
    navigate('/host', { state: { quizData: saved } });
  };

  const canSave = manualQuestions.length > 0 || isManualFormValid;

  return (
    <div className="flex flex-col items-center min-h-screen p-6 text-center max-w-5xl mx-auto w-full">
       <div className="w-full flex justify-start mb-4">
          <button onClick={() => navigate('/library')} className="text-white flex items-center gap-2 font-bold hover:opacity-80 transition-opacity bg-white/10 px-4 py-2 rounded-lg">
            <ArrowLeft size={20} /> Back to Library
          </button>
       </div>

       <div className="bg-white text-gray-800 p-8 rounded-2xl shadow-2xl w-full">
         
         <div className="text-left space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-8">
                 <PenTool size={32} className="text-[#46178f]" />
                 <h2 className="text-3xl font-black text-gray-800">Quiz Editor</h2>
             </div>

             {/* Title Input */}
             <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Quiz Title <span className="text-red-500">*</span></label>
                <input 
                    className={`w-full text-2xl font-bold p-2 border-b-2 outline-none transition-colors bg-transparent placeholder-gray-300 ${!quizTitle && manualQuestions.length > 0 ? 'border-red-300' : 'border-gray-200 focus:border-[#46178f]'}`}
                    placeholder="Enter Quiz Title..."
                    value={quizTitle}
                    onChange={e => setQuizTitle(e.target.value)}
                />
             </div>

             <div className="grid lg:grid-cols-2 gap-8">
                {/* Input Form */}
                <div className="space-y-5 bg-gray-50 p-6 rounded-xl border border-gray-100 h-fit">
                    <h3 className="text-xl font-bold border-b pb-2">Add New Question</h3>
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Question Text</label>
                        <input 
                            className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-[#46178f] outline-none font-medium"
                            placeholder="e.g. What is the capital of France?"
                            value={currentText}
                            onChange={e => setCurrentText(e.target.value)}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Answers (Click Checkmark for Correct Answer)</label>
                        <div className="grid grid-cols-1 gap-3">
                            {currentAnswers.map((ans, idx) => (
                                <div key={idx} className="relative flex items-center gap-2">
                                    <div 
                                        onClick={() => setCurrentCorrect(idx)}
                                        title="Mark as correct answer"
                                        className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all ${idx === currentCorrect ? 'bg-green-500 border-green-500 text-white shadow-md scale-105' : 'border-gray-300 text-gray-300 hover:border-gray-400 hover:text-gray-400 bg-white'}`}
                                    >
                                        ✓
                                    </div>
                                    <input 
                                        className={`flex-1 p-3 border-2 rounded-lg outline-none text-sm transition-colors ${idx === currentCorrect ? 'border-green-500 bg-green-50 font-medium' : 'border-gray-200 focus:border-[#46178f]'}`}
                                        placeholder={`Option ${idx + 1}`}
                                        value={ans}
                                        onChange={e => {
                                            const newAns = [...currentAnswers];
                                            newAns[idx] = e.target.value;
                                            setCurrentAnswers(newAns);
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={addManualQuestion}
                        disabled={!isManualFormValid}
                        className={`w-full font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg ${isManualFormValid ? 'bg-gray-900 text-white hover:bg-black active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                        <Plus size={20} /> 
                        {isManualFormValid ? "Add to Quiz" : "Fill all fields to Add"}
                    </button>
                </div>

                {/* Questions List */}
                <div className="flex flex-col h-full min-h-[400px]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold">Questions ({manualQuestions.length})</h3>
                    </div>
                    
                    <div className="bg-gray-50 rounded-xl p-4 flex-1 overflow-y-auto max-h-[600px] border border-gray-100">
                        {manualQuestions.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400 py-10">
                                <PenTool size={48} className="mb-4 opacity-20" />
                                <p>Start adding questions on the left!</p>
                            </div>
                        ) : (
                            <ul className="space-y-3">
                                {manualQuestions.map((q, i) => (
                                    <li key={q.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex justify-between items-start group hover:shadow-md transition-shadow">
                                        <div className="flex-1 pr-4">
                                            <div className="flex gap-2">
                                                <span className="font-black text-[#46178f]">{i+1}.</span>
                                                <p className="font-medium text-gray-800 line-clamp-2 text-left">{q.text}</p>
                                            </div>
                                            <div className="mt-2 text-xs text-gray-500 pl-6 grid grid-cols-2 gap-1 text-left">
                                                {q.answers.map((a, ai) => (
                                                    <span key={ai} className={ai === q.correctIndex ? "text-green-600 font-bold" : ""}>• {a}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => removeQuestion(q.id)}
                                            className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
             </div>

             <div className="border-t pt-6 flex justify-center gap-4">
                <button
                    onClick={handleSave}
                    disabled={!canSave}
                    className={`font-bold text-xl py-4 px-8 rounded-xl transition-all flex items-center gap-2 ${canSave ? 'bg-gray-200 text-gray-800 hover:bg-gray-300 active:scale-95' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                >
                     <Save size={20} /> Save & Exit
                </button>
                <button
                    onClick={handleSaveAndHost}
                    disabled={!canSave}
                    className={`font-bold text-xl py-4 px-8 rounded-xl shadow-lg transition-all flex items-center gap-2 ${canSave ? 'bg-[#46178f] text-white hover:bg-[#3c137a] active:scale-95' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                >
                     <Play fill="currentColor" size={20} /> Save & Host
                </button>
             </div>
             {!canSave && (
                 <div className="text-center text-sm text-red-400 font-medium">
                     <AlertCircle size={14} className="inline mr-1" />
                     Add at least one question to save.
                 </div>
             )}
         </div>
       </div>
    </div>
  );
}