import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/gemini';
import { DictationData } from '../types';

interface Props {
  service: GeminiService;
}

const PartA: React.FC<Props> = ({ service }) => {
  const [data, setData] = useState<DictationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generate = async () => {
    setLoading(true);
    setSubmitted(false);
    setUserInput('');
    try {
      const res = await service.generateDictation();
      setData(res);
    } catch (e) {
      console.error(e);
      alert("Błąd generowania. Sprawdź klucz API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!data) generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playAudio = (rate: number = 0.8) => {
    if (!data) return;
    const utter = new SpeechSynthesisUtterance(data.text);
    utter.lang = 'pl-PL';
    utter.rate = rate; // Slower for dictation
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const checkAnswer = () => {
    if (!data) return;
    // Simple scoring: Levenshtein distance approximation or word matching
    // Here we use a simple word match ratio for the demo
    const originalWords = data.text.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").split(/\s+/);
    const userWords = userInput.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").split(/\s+/);
    
    let matches = 0;
    userWords.forEach(w => {
      if (originalWords.includes(w)) matches++;
    });

    // Regulation says max 8 points. 
    // We'll approximate: >90% acc = 8, >80% = 7, etc.
    const accuracy = Math.min(1, matches / originalWords.length);
    const calculatedScore = Math.round(accuracy * 8);
    
    setScore(calculatedScore);
    setSubmitted(true);
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>;
  if (!data) return <div className="p-4 text-center text-gray-500">Brak danych.</div>;

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24">
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-bold text-emerald-900">Część A: Dyktando</h2>
            <p className="text-sm text-gray-500">Temat: {data.topic}</p>
          </div>
          <span className="bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-0.5 rounded-full">8 punktów</span>
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => playAudio(0.7)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors">
            <i className="ph ph-speaker-high text-xl"></i>
            Odsłuchaj (Wolno)
          </button>
          <button onClick={() => playAudio(0.9)} className="flex-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors">
            <i className="ph ph-speaker-high text-xl"></i>
            Normalnie
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Wpisz usłyszany tekst:</label>
          <textarea 
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 min-h-[150px]"
            placeholder="Tutaj wpisz tekst..."
            disabled={submitted}
          />
        </div>

        {!submitted ? (
          <button onClick={checkAnswer} className="w-full bg-gray-900 text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors">
            Sprawdź wynik
          </button>
        ) : (
          <div className="animate-fade-in">
            <div className={`p-4 rounded-xl mb-4 ${score >= 5 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Twój wynik: {score}/8 pkt</span>
                <span className="text-sm">{score >= 5 ? 'Zaliczone (≥60%)' : 'Niezaliczone'}</span>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <h3 className="font-bold text-gray-700 mb-2">Oryginał:</h3>
              <p className="leading-relaxed text-gray-800">{data.text}</p>
            </div>

            <button onClick={generate} className="w-full mt-6 border-2 border-emerald-600 text-emerald-600 py-3 rounded-xl font-medium hover:bg-emerald-50 transition-colors">
              Następne dyktando
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartA;
