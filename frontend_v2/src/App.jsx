import React, { useState, useEffect } from 'react';
import { 
  Activity, Search, AlertCircle, Check, ChevronRight, 
  RefreshCw, Thermometer, Info, Stethoscope, Sparkles, X 
} from 'lucide-react';

export default function App() {
  // --- STATE MANAGEMENT ---
  const [availableSymptoms, setAvailableSymptoms] = useState([]);
  const [filteredSymptoms, setFilteredSymptoms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState(new Set());
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); 
  const [error, setError] = useState(null);

  // --- DATA FETCHING ---
  useEffect(() => {
    fetch('http://127.0.0.1:5000/symptoms')
      .then(res => res.json())
      .then(data => {
        setAvailableSymptoms(data);
        setFilteredSymptoms(data);
      })
      .catch(err => {
        console.error("Connection Error:", err);
        setError("Could not connect to backend.");
      });
  }, []);

  // --- SEARCH LOGIC ---
  useEffect(() => {
    const filtered = availableSymptoms.filter(s => 
      s.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredSymptoms(filtered);
  }, [searchTerm, availableSymptoms]);

  // --- TOGGLE LOGIC ---
  const toggleSymptom = (id) => {
    const newSelection = new Set(selectedSymptoms);
    if (newSelection.has(id)) newSelection.delete(id);
    else newSelection.add(id);
    setSelectedSymptoms(newSelection);
  };

  // --- PREDICTION LOGIC ---
  const handlePredict = async () => {
    if (selectedSymptoms.size === 0) return;
    setStep(2);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: Array.from(selectedSymptoms) }),
      });

      if (!response.ok) throw new Error('Failed to fetch prediction');
      const data = await response.json();
      
      setTimeout(() => {
        setPrediction(data);
        setLoading(false);
        setStep(3);
      }, 1500);

    } catch (err) {
      setLoading(false);
      setError("AI Service Unavailable. Check backend connection.");
      setStep(1);
    }
  };

  const reset = () => {
    setSelectedSymptoms(new Set());
    setPrediction(null);
    setStep(1);
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans relative overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* --- AMBIENT BACKGROUND BLOBS --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-purple-200/40 rounded-full blur-3xl opacity-60 mix-blend-multiply animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-cyan-200/40 rounded-full blur-3xl opacity-60 mix-blend-multiply animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[40rem] h-[40rem] bg-indigo-200/40 rounded-full blur-3xl opacity-60 mix-blend-multiply animate-blob animation-delay-4000"></div>
      </div>

      {/* --- HEADER --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-lg border-b border-white/40 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={reset}>
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2.5 rounded-xl text-white relative shadow-lg">
                <Stethoscope size={22} strokeWidth={2.5} />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-violet-700 tracking-tight">
                MediPredict
              </h1>
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">AI Diagnostics</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50/80 border border-emerald-100 px-3 py-1.5 rounded-full backdrop-blur-md shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              ONLINE
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-32 pb-20 relative z-10">
        
        {/* ERROR TOAST */}
        {error && (
          <div className="fixed top-24 right-6 animate-in slide-in-from-right fade-in duration-500 z-50">
            <div className="bg-red-50 border-l-4 border-red-500 text-red-800 px-6 py-4 rounded-lg shadow-xl flex items-center gap-4 max-w-md">
              <div className="bg-red-100 p-2 rounded-full">
                <AlertCircle size={24} className="text-red-600" />
              </div>
              <div>
                <h4 className="font-bold">Connection Error</h4>
                <p className="text-sm text-red-600/80">{error}</p>
              </div>
              <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600"><X size={18}/></button>
            </div>
          </div>
        )}

        {/* --- STEP 1: SYMPTOM SELECTION --- */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* Hero Text */}
            <div className="text-center max-w-3xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-sm font-semibold mb-6 shadow-sm">
                <Sparkles size={14} />
                <span>Powered by Random Forest Model</span>
              </div>
              <h2 className="text-5xl md:text-6xl font-black text-slate-800 mb-6 tracking-tight leading-tight">
                Identify your health <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">in seconds.</span>
              </h2>
              <p className="text-xl text-slate-500 leading-relaxed font-medium">
                Select the symptoms you are experiencing below to get an instant AI-based health analysis.
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto mb-12 group">
              <div className="absolute inset-0 bg-indigo-200 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="relative bg-white rounded-2xl shadow-xl shadow-indigo-100/50 flex items-center p-2 border border-slate-100 transition-transform duration-300 focus-within:-translate-y-1">
                <div className="pl-4 text-indigo-400">
                  <Search size={24} />
                </div>
                <input 
                  type="text" 
                  placeholder="Search symptoms (e.g. Fever, Headache...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-4 text-lg outline-none text-slate-700 placeholder:text-slate-300 bg-transparent font-medium"
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="p-2 text-slate-300 hover:text-slate-500 transition-colors">
                    <X size={20} />
                  </button>
                )}
              </div>
            </div>

            {/* Active Tags */}
            {selectedSymptoms.size > 0 && (
              <div className="flex flex-wrap gap-2 justify-center mb-10 max-w-4xl mx-auto min-h-[3rem]">
                {Array.from(selectedSymptoms).map(id => (
                  <button 
                    key={id} 
                    onClick={() => toggleSymptom(id)}
                    className="animate-in zoom-in duration-300 group bg-slate-800 text-white pl-4 pr-2 py-2 rounded-full text-sm font-semibold shadow-lg shadow-slate-500/20 flex items-center gap-2 hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    {id.replace(/_/g, ' ')}
                    <div className="bg-white/20 rounded-full p-0.5 group-hover:bg-white/30 transition-colors">
                      <X size={12} />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Glass Grid */}
            <div className="bg-white/40 backdrop-blur-xl rounded-3xl border border-white/50 p-6 md:p-8 shadow-xl shadow-slate-200/50 mb-32">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
                {filteredSymptoms.map((symptom) => {
                  const isSelected = selectedSymptoms.has(symptom.id);
                  return (
                    <button
                      key={symptom.id}
                      onClick={() => toggleSymptom(symptom.id)}
                      className={`
                        relative p-4 rounded-2xl text-left transition-all duration-200 ease-out border
                        flex flex-col justify-between min-h-[6rem] group
                        ${isSelected 
                          ? 'bg-gradient-to-br from-indigo-600 to-violet-600 border-transparent text-white shadow-lg shadow-indigo-500/30 scale-[1.02]' 
                          : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200 hover:shadow-md hover:-translate-y-1'
                        }
                      `}
                    >
                      <div className="flex justify-between items-start w-full">
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500'} transition-colors`}>
                          <Activity size={16} />
                        </div>
                        {isSelected && <Check size={18} className="animate-in zoom-in" strokeWidth={3}/>}
                      </div>
                      <span className={`text-sm font-bold capitalize leading-tight mt-2 ${isSelected ? 'text-white' : 'text-slate-600'}`}>
                        {symptom.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              
              {filteredSymptoms.length === 0 && (
                <div className="text-center py-20">
                  <div className="bg-slate-50 inline-block p-4 rounded-full mb-4">
                    <Search size={32} className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-medium">No symptoms found matching "{searchTerm}"</p>
                </div>
              )}
            </div>

            {/* Floating Action Bar */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-6">
              <button
                onClick={handlePredict}
                disabled={selectedSymptoms.size === 0}
                className={`
                  w-full relative overflow-hidden rounded-2xl p-1 shadow-2xl transition-all duration-300
                  ${selectedSymptoms.size > 0 
                    ? 'scale-100 opacity-100 translate-y-0' 
                    : 'scale-95 opacity-0 translate-y-10 pointer-events-none'}
                `}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-gradient-x"></div>
                <div className="relative bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-4 px-6 flex items-center justify-between transition-colors">
                  <div className="flex flex-col items-start">
                    <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Ready to Analyze</span>
                    <span className="font-bold text-lg">Run Diagnosis</span>
                  </div>
                  <div className="bg-white/20 p-2 rounded-full">
                    <ChevronRight size={24} />
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* --- STEP 2: LOADING --- */}
        {step === 2 && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-700">
            <div className="relative w-40 h-40 mb-10">
              {/* Pulse Rings */}
              <div className="absolute inset-0 bg-indigo-500/20 rounded-full animate-ping"></div>
              <div className="absolute inset-4 bg-indigo-500/40 rounded-full animate-ping animation-delay-500"></div>
              
              {/* Center Circle */}
              <div className="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full shadow-2xl flex items-center justify-center z-10 relative overflow-hidden">
                 <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50 to-white"></div>
                 <Stethoscope size={48} className="text-indigo-600 relative z-20 animate-bounce" />
                 
                 {/* Spinning Border */}
                 <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
            </div>
            
            <h3 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Analyzing Vitals</h3>
            <div className="flex items-center gap-2 text-slate-500 font-medium bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
              <span>Processing {selectedSymptoms.size} symptoms through AI Core...</span>
            </div>
          </div>
        )}

        {/* --- STEP 3: RESULT CARD --- */}
        {step === 3 && prediction && (
          <div className="animate-in zoom-in-95 duration-500 max-w-xl mx-auto mt-10">
            
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
              <div className="relative bg-white rounded-[1.8rem] shadow-2xl overflow-hidden">
                
                {/* Card Header */}
                <div className="bg-slate-900 text-white p-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-overlay filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-8">
                       <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold text-indigo-200 uppercase tracking-widest">
                         <Activity size={12} /> AI Analysis Report
                       </div>
                       <button onClick={reset} className="text-slate-400 hover:text-white transition-colors">
                         <RefreshCw size={20} />
                       </button>
                    </div>
                    
                    <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                      {prediction.disease}
                    </h1>
                    <p className="text-slate-400 font-medium text-lg">Diagnosis based on input patterns</p>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 border-b border-slate-100">
                  <div className="p-6 border-r border-slate-100 flex flex-col items-center text-center">
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Confidence</span>
                     <span className="text-4xl font-black text-indigo-600">{prediction.confidence}%</span>
                  </div>
                  <div className="p-6 flex flex-col items-center text-center bg-slate-50/50">
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Urgency</span>
                     <span className="text-lg font-bold text-slate-700 bg-white px-4 py-1 rounded-full shadow-sm border border-slate-200">
                       Moderate
                     </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-8 bg-white">
                  <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-3 text-lg">
                    <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                      <Thermometer size={20} />
                    </div>
                    Matched Symptoms
                  </h4>
                  
                  <div className="flex flex-wrap gap-2 mb-8">
                    {Array.from(selectedSymptoms).map(s => (
                      <span key={s} className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-md text-sm font-medium border border-slate-200 capitalize">
                        {s.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>

                  <div className="bg-amber-50 border border-amber-100 p-5 rounded-xl flex gap-4 mb-8">
                    <Info className="text-amber-500 flex-shrink-0 mt-0.5" size={20} />
                    <div className="text-sm text-amber-900/80 leading-relaxed">
                      <strong>Disclaimer:</strong> This analysis is generated by an AI model for educational purposes only. It is not a medical diagnosis. Please consult a healthcare professional immediately.
                    </div>
                  </div>

                  <button 
                    onClick={reset}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all transform active:scale-[0.98]"
                  >
                    Start New Analysis
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* CSS for custom animations */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}