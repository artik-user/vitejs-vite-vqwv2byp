import React, { useState, useEffect } from 'react';
import { GeminiService } from '../services/gemini';
import { ListeningData } from '../types';

interface Props {
  service: GeminiService;
}

const PartB: React.FC<Props> = ({ service }) => {
  const [data, setData] = useState<ListeningData | null>(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generate = async () => {
    setLoading(true);
    setSubmitted(false);
    setAnswers([]);
    try {
      const res = await service.generateListening();
      setData(res);
      setAnswers(new Array(res.questions.length).fill(-1));
    } catch (e) {
      console.error(e);
      alert("Błąd generowania.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!data) generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playAudio = () => {
    if (!data) return;
    const utter = new SpeechSynthesisUtterance(data.transcript);
    utter.lang = 'pl-PL';
    utter.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const handleSelect = (qIndex: number, optIndex: number) => {
    if (submitted) return;
    const newAns = [...answers];
    newAns[qIndex] = optIndex;
    setAnswers(newAns);
  };

  const checkAnswers = () => {
    if (!data) return;
    let correctCount = 0;
    data.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correctCount++;
    });
    setScore(correctCount); // Max 10 points based on schema request of 10 questions
    setSubmitted(true);
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>;
  if (!data) return <div className="p-4 text-center">Brak danych.</div>;

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24">
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-bold text-emerald-900">Część B: Rozumienie ze słuchu</h2>
              <p className="text-sm text-gray-500">Temat: {data.topic}</p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-0.5 rounded-full">10 punktów</span>
        </div>

        <div className="bg-emerald-50 rounded-xl p-6 text-center mb-8">
            <button onClick={playAudio} className="bg-emerald-600 text-white h-16 w-16 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200 hover:scale-105 transition-transform">
                <i className="ph ph-play-fill text-3xl ml-1"></i>
            </button>
            <p className="text-sm text-emerald-800 mt-3 font-medium">Odtwórz nagranie</p>
            <p className="text-xs text-emerald-600">Zgodnie z rozporządzeniem nagranie odtwarza się dwukrotnie.</p>
            
            {/* Hidden text for debugging or if TTS fails, strictly for dev or "script mode" */}
            <details className="mt-4 text-left">
                <summary className="text-xs text-emerald-500 cursor-pointer">Pokaż transkrypt (Debug)</summary>
                <p className="text-sm text-gray-600 mt-2 italic">{data.transcript}</p>
            </details>
        </div>

        <div className="space-y-6">
            {data.questions.map((q, qIdx) => (
                <div key={qIdx} className="border-b border-gray-100 pb-6 last:border-0">
                    <p className="font-semibold text-gray-900 mb-3">{qIdx + 1}. {q.text}</p>
                    <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                            let baseClass = "w-full text-left p-3 rounded-lg text-sm border transition-colors flex items-center ";
                            if (submitted) {
                                if (optIdx === q.correctIndex) baseClass += "bg-green-100 border-green-300 text-green-900 ";
                                else if (answers[qIdx] === optIdx && optIdx !== q.correctIndex) baseClass += "bg-red-50 border-red-200 text-red-900 ";
                                else baseClass += "border-gray-200 text-gray-500 opacity-60 ";
                            } else {
                                if (answers[qIdx] === optIdx) baseClass += "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium ";
                                else baseClass += "border-gray-200 hover:bg-gray-50 ";
                            }

                            return (
                                <button 
                                    key={optIdx} 
                                    onClick={() => handleSelect(qIdx, optIdx)}
                                    className={baseClass}
                                >
                                    <div className={`w-4 h-4 rounded-full border mr-3 flex items-center justify-center ${answers[qIdx] === optIdx ? 'border-emerald-600' : 'border-gray-400'}`}>
                                        {answers[qIdx] === optIdx && <div className="w-2 h-2 rounded-full bg-emerald-600"></div>}
                                    </div>
                                    {opt}
                                </button>
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>

        {!submitted ? (
          <button onClick={checkAnswers} className="w-full mt-6 bg-gray-900 text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors">
            Zatwierdź odpowiedzi
          </button>
        ) : (
          <div className="mt-6 animate-fade-in">
             <div className={`p-4 rounded-xl mb-4 flex justify-between items-center ${score >= 6 ? 'bg-green-50 border border-green-200 text-green-900' : 'bg-red-50 border border-red-200 text-red-900'}`}>
                <span className="font-bold">Twój wynik: {score}/{data.questions.length} pkt</span>
                <span>{score >= 6 ? 'Zaliczone (≥60%)' : 'Niezaliczone'}</span>
            </div>
            <button onClick={generate} className="w-full border-2 border-emerald-600 text-emerald-600 py-3 rounded-xl font-medium hover:bg-emerald-50 transition-colors">
              Następny test
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartB;
