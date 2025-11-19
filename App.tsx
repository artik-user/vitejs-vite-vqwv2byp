import React, { useState, useEffect } from 'react';
import { ExamPart } from './types';
import Navigation from './components/Navigation';
import { GeminiService } from './services/gemini';
import PartA from './components/PartA';
import PartB from './components/PartB';
import PartC from './components/PartC';
import PartD from './components/PartD';

// Hardcoded API Key as requested
const FIXED_API_KEY = 'AIzaSyBfDIZfFffpfl2A4Y7C-pVuD_OMpbpmrwE';
const API_KEY_STORAGE = 'gemini_api_key';

const App: React.FC = () => {
  const [part, setPart] = useState<ExamPart>(ExamPart.HOME);
  const [apiKey, setApiKey] = useState<string>('');
  const [service, setService] = useState<GeminiService | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    // Priority 1: Use the hardcoded key requested by user
    if (FIXED_API_KEY) {
      setApiKey(FIXED_API_KEY);
      setService(new GeminiService(FIXED_API_KEY));
      setIsConfigured(true);
      return;
    }

    // Fallback logic (kept for safety/future use)
    const stored = localStorage.getItem(API_KEY_STORAGE);
    if (process.env.API_KEY) {
        setApiKey(process.env.API_KEY);
        setService(new GeminiService(process.env.API_KEY));
        setIsConfigured(true);
    } else if (stored) {
      setApiKey(stored);
      setService(new GeminiService(stored));
      setIsConfigured(true);
    }
  }, []);

  const handleSaveKey = () => {
    if (apiKey.length > 10) {
      localStorage.setItem(API_KEY_STORAGE, apiKey);
      setService(new GeminiService(apiKey));
      setIsConfigured(true);
    } else {
      alert("Proszę wprowadzić poprawny klucz API Gemini.");
    }
  };

  const renderContent = () => {
    if (!isConfigured || !service) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
           <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center border border-emerald-100">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Ładowanie aplikacji...</p>
           </div>
        </div>
      );
    }

    switch (part) {
      case ExamPart.A: return <PartA service={service} />;
      case ExamPart.B: return <PartB service={service} />;
      case ExamPart.C: return <PartC service={service} />;
      case ExamPart.D: return <PartD service={service} />;
      default:
        return (
          <div className="max-w-3xl mx-auto p-4 animate-fade-in">
            <div className="relative bg-gradient-to-br from-emerald-900 to-emerald-700 rounded-3xl p-8 text-white shadow-xl mb-8 overflow-hidden">
                <div className="relative z-10">
                  <h1 className="text-3xl font-bold mb-2">Egzamin Farmaceutyczny</h1>
                  <p className="opacity-90 text-emerald-100">Przygotowanie do egzaminu z języka polskiego.</p>
                  <div className="mt-6 flex gap-2 flex-wrap">
                    <span className="bg-white/20 px-3 py-1 rounded-full text-xs backdrop-blur-sm border border-white/10">Dz. U. 2022 poz. 734</span>
                    <span className="bg-white/20 px-3 py-1 rounded-full text-xs backdrop-blur-sm border border-white/10">Wymagane 24/40 pkt</span>
                  </div>
                </div>
                <i className="ph ph-pill absolute -bottom-4 -right-4 text-[160px] opacity-10 rotate-12"></i>
            </div>

            <div className="flex justify-between items-center px-2 mb-4">
                <h2 className="font-bold text-gray-900 text-lg">Wybierz moduł</h2>
                <button onClick={() => setShowInfo(!showInfo)} className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors">
                    <i className="ph ph-info text-xl"></i>
                </button>
            </div>

            {showInfo && (
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 text-sm text-blue-900">
                    <h3 className="font-bold mb-2">Zasady zaliczenia:</h3>
                    <ul className="list-disc list-inside space-y-1">
                        <li>Musisz uzyskać min. <strong>60%</strong> z każdej części.</li>
                        <li>Łącznie musisz zebrać <strong>24 punkty</strong>.</li>
                        <li>Egzamin składa się z 4 części (A, B, C, D).</li>
                    </ul>
                </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-24">
                <div onClick={() => setPart(ExamPart.A)} className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-4 relative overflow-hidden">
                    <div className="h-14 w-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform duration-300">
                        <i className="ph ph-pen-nib text-2xl"></i>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg">Część A</h3>
                        <p className="text-sm text-gray-500">Dyktando (8 pkt)</p>
                    </div>
                    <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400">
                        <i className="ph ph-arrow-right text-xl"></i>
                    </div>
                </div>

                <div onClick={() => setPart(ExamPart.B)} className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-4 relative overflow-hidden">
                    <div className="h-14 w-14 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform duration-300">
                        <i className="ph ph-headphones text-2xl"></i>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg">Część B</h3>
                        <p className="text-sm text-gray-500">Słuchanie (10 pkt)</p>
                    </div>
                    <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity text-purple-400">
                        <i className="ph ph-arrow-right text-xl"></i>
                    </div>
                </div>

                <div onClick={() => setPart(ExamPart.C)} className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-4 relative overflow-hidden">
                    <div className="h-14 w-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform duration-300">
                        <i className="ph ph-book-open text-2xl"></i>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg">Część C</h3>
                        <p className="text-sm text-gray-500">Czytanie (12 pkt)</p>
                    </div>
                    <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity text-orange-400">
                        <i className="ph ph-arrow-right text-xl"></i>
                    </div>
                </div>

                 <div onClick={() => setPart(ExamPart.D)} className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-4 relative overflow-hidden">
                    <div className="h-14 w-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform duration-300">
                        <i className="ph ph-chats-circle text-2xl"></i>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg">Część D</h3>
                        <p className="text-sm text-gray-500">Symulacja (10 pkt)</p>
                    </div>
                    <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity text-red-400">
                        <i className="ph ph-arrow-right text-xl"></i>
                    </div>
                </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {renderContent()}
      {isConfigured && <Navigation current={part} onNavigate={setPart} />}
    </div>
  );
};

export default App;