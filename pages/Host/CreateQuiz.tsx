import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateQuiz } from '../../services/geminiService';
import { saveQuiz } from '../../services/storage';
import { Question } from '../../types';
import { Sparkles, Loader2, Plus, Trash2, PenTool, Play, Save, ArrowLeft, AlertCircle, Upload, FileText, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'ai' | 'manual'>('ai');
  const [quizTitle, setQuizTitle] = useState('');
  
  // AI State
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  
  // File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; type: string; data: string } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual State
  const [manualQuestions, setManualQuestions] = useState<Question[]>([]);
  
  // New Question Input
  const [currentText, setCurrentText] = useState('');
  const [currentAnswers, setCurrentAnswers] = useState(['', '', '', '']);
  const [currentCorrect, setCurrentCorrect] = useState(0);

  // File Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndProcessFile = (file: File) => {
      setFileError(null);
      
      // Check for Word or PPT explicitly to give the requested error reason
      const isWord = file.type.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx');
      const isPPT = file.type.includes('presentation') || file.name.endsWith('.ppt') || file.name.endsWith('.pptx');
      
      if (isWord || isPPT) {
          setFileError(`Cannot read ${file.name}. Word and PowerPoint files require backend processing. Please save as PDF and try again.`);
          return;
      }

      // Allow PDF and Text
      if (file.type !== 'application/pdf' && file.type !== 'text/plain') {
          setFileError(`Cannot read ${file.name}. Only PDF and Text files are supported in this browser version.`);
          return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
          const result = e.target?.result as string;
          // Extract base64 data
          const base64Data = result.split(',')[1];
          setSelectedFile({
              name: file.name,
              type: file.type,
              data: base64Data
          });
          toast.success("File attached successfully!");
      };
      reader.onerror = () => {
          setFileError("Error reading file data.");
      };
      reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic && !selectedFile) return;
    
    setLoading(true);
    try {
        const filePayload = selectedFile ? { mimeType: selectedFile.type, data: selectedFile.data } : undefined;
        const generatedQuestions = await generateQuiz(topic, questionCount, filePayload);
        
        setManualQuestions(generatedQuestions);
        setQuizTitle(topic || selectedFile?.name || 'Generated Quiz'); 
        setMode('manual'); 
        toast.success(`Generated ${generatedQuestions.length} questions!`);
    } catch (error) {
        toast.error("Failed to generate quiz. Try again.");
    } finally {
        setLoading(false);
    }
  };

  const addManualQuestion = () => {
    if (!currentText || currentAnswers.some(a => !a.trim())) {
        toast.error("Please fill in the question and all 4 answers.");
        return;
    }
    
    const newQ: Question = {
        id: uuidv4(),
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
      
      // If user has text in the inputs but hasn't added it yet
      let finalQuestions = [...manualQuestions];
      if (currentText && !currentAnswers.some(a => !a.trim())) {
          if (window.confirm("You have an unsaved question in the editor. Add it to the quiz?")) {
             const newQ: Question = {
                id: uuidv4(),
                text: currentText,
                answers: [...currentAnswers],
                correctIndex: currentCorrect,
                timeLimit: 20
            };
            finalQuestions.push(newQ);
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

  const isManualFormValid = currentText.length > 0 && !currentAnswers.some(a => !a.trim());

  return (
    <div className="flex flex-col items-center min-h-screen p-6 text-center max-w-5xl mx-auto w-full">
       <div className="w-full flex justify-start mb-4">
          <button onClick={() => navigate('/library')} className="text-white flex items-center gap-2 font-bold hover:opacity-80 transition-opacity bg-white/10 px-4 py-2 rounded-lg">
            <ArrowLeft size={20} /> Back to Library
          </button>
       </div>

       <div className="bg-white text-gray-800 p-8 rounded-2xl shadow-2xl w-full">
         
         {/* Mode Toggle */}
         <div className="flex bg-gray-100 p-1 rounded-xl mb-8 max-w-md mx-auto">
            <button 
                onClick={() => setMode('ai')}
                className={`flex-1 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${mode === 'ai' ? 'bg-[#46178f] text-white shadow-md' : 'text-gray-500 hover:bg-gray-200'}`}
            >
                <Sparkles size={20} /> AI Generator
            </button>
            <button 
                onClick={() => setMode('manual')}
                className={`flex-1 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${mode === 'manual' ? 'bg-[#46178f] text-white shadow-md' : 'text-gray-500 hover:bg-gray-200'}`}
            >
                <PenTool size={20} /> Editor
            </button>
         </div>

         {mode === 'ai' ? (
             <div className="max-w-lg mx-auto py-8">
                 <h2 className="text-3xl font-black mb-2">Magic Quiz Generator</h2>
                 <p className="text-gray-500 mb-8">Enter a topic or upload a file, and AI will create the questions.</p>
                 
                 <form onSubmit={handleGenerate} className="space-y-6">
                    <div className="relative">
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g. '80s Pop Music', 'Quantum Physics'"
                            className="w-full text-lg p-4 rounded-xl border-2 border-gray-200 focus:border-[#46178f] focus:outline-none transition-colors"
                        />
                        <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 text-yellow-500" />
                    </div>

                    {/* Drag and Drop Zone */}
                    <div 
                        className={`border-2 border-dashed rounded-xl p-8 transition-colors cursor-pointer relative ${dragActive ? 'border-[#46178f] bg-purple-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input 
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            accept=".pdf, .txt, .doc, .docx, .ppt, .pptx"
                            onChange={handleFileChange}
                        />
                        
                        {selectedFile ? (
                            <div className="flex items-center justify-center gap-3 text-[#46178f]">
                                <FileText size={32} />
                                <span className="font-bold text-lg truncate max-w-xs">{selectedFile.name}</span>
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedFile(null);
                                        setFileError(null);
                                    }}
                                    className="p-1 hover:bg-red-100 rounded-full text-red-500"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center text-gray-400">
                                <Upload size={32} className="mb-2" />
                                <p className="font-bold">Drag & Drop PDF, Word, or PPT</p>
                                <p className="text-xs mt-1">or click to browse</p>
                            </div>
                        )}
                        
                        {dragActive && (
                             <div className="absolute inset-0 bg-[#46178f]/10 rounded-xl flex items-center justify-center">
                                 <p className="font-bold text-[#46178f]">Drop file here!</p>
                             </div>
                        )}
                    </div>
                    
                    {fileError && (
                        <div className="text-red-500 bg-red-50 p-3 rounded-lg text-sm font-medium flex items-center gap-2 text-left animate-in fade-in slide-in-from-top-2">
                             <AlertCircle size={18} className="shrink-0" />
                             {fileError}
                        </div>
                    )}

                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <label className="block text-sm font-bold text-gray-500 mb-2">Number of Questions: {questionCount}</label>
                        <input 
                            type="range" 
                            min="3" 
                            max="30" 
                            step="1"
                            value={questionCount}
                            onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                            className="w-full accent-[#46178f] h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>3</span>
                            <span>30</span>
                        </div>
                    </div>

                    <button
                        disabled={loading || (!topic && !selectedFile)}
                        className="w-full bg-[#46178f] text-white font-bold text-xl py-4 rounded-xl shadow-lg hover:bg-[#3c137a] active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : "Generate Questions"}
                    </button>
                 </form>
             </div>
         ) : (
             <div className="text-left space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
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
                        disabled={manualQuestions.length === 0}
                        className={`font-bold text-xl py-4 px-8 rounded-xl transition-all flex items-center gap-2 ${manualQuestions.length > 0 ? 'bg-gray-200 text-gray-800 hover:bg-gray-300 active:scale-95' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                    >
                         <Save size={20} /> Save & Exit
                    </button>
                    <button
                        onClick={handleSaveAndHost}
                        disabled={manualQuestions.length === 0}
                        className={`font-bold text-xl py-4 px-8 rounded-xl shadow-lg transition-all flex items-center gap-2 ${manualQuestions.length > 0 ? 'bg-[#46178f] text-white hover:bg-[#3c137a] active:scale-95' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                    >
                         <Play fill="currentColor" size={20} /> Save & Host
                    </button>
                 </div>
                 {manualQuestions.length === 0 && (
                     <div className="text-center text-sm text-red-400 font-medium">
                         <AlertCircle size={14} className="inline mr-1" />
                         Add at least one question to save.
                     </div>
                 )}
             </div>
         )}
       </div>
    </div>
  );
}