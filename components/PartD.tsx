import React, { useState, useEffect, useRef } from 'react';
import { GeminiService } from '../services/gemini';
import { SpeakingData } from '../types';

interface Props {
  service: GeminiService;
}

const PartD: React.FC<Props> = ({ service }) => {
  const [data, setData] = useState<SpeakingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const generate = async () => {
    setLoading(true);
    setAudioUrl(null);
    try {
      const res = await service.generateSpeaking();
      setData(res);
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

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/ogg; codecs=opus' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      alert("Nie można uzyskać dostępu do mikrofonu.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop all tracks
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>;
  if (!data) return <div className="p-4 text-center">Brak danych.</div>;

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24">
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-bold text-emerald-900">Część D: Symulacja</h2>
              <p className="text-sm text-gray-500">Symulacja rozmowy z pacjentem</p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-0.5 rounded-full">10 punktów</span>
        </div>

        <div className="bg-emerald-900 text-white p-6 rounded-xl mb-6">
          <h3 className="text-emerald-300 text-xs uppercase font-bold tracking-wider mb-2">Sytuacja</h3>
          <p className="text-lg font-medium mb-4">{data.scenario}</p>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-emerald-800/50 p-3 rounded-lg">
                <span className="block text-xs text-emerald-300 mb-1">Pacjent mówi/robi:</span>
                <p>{data.patientRole}</p>
            </div>
            <div className="bg-emerald-800/50 p-3 rounded-lg border border-emerald-500">
                <span className="block text-xs text-emerald-300 mb-1">Twój cel (Farmaceuta):</span>
                <p>{data.pharmacistGoal}</p>
            </div>
          </div>
        </div>

        <div className="mb-6 text-center">
          {!isRecording && !audioUrl && (
             <button onClick={startRecording} className="h-20 w-20 bg-red-500 hover:bg-red-600 rounded-full shadow-lg shadow-red-200 flex items-center justify-center mx-auto transition-all">
                <i className="ph ph-microphone text-3xl text-white"></i>
             </button>
          )}
          
          {isRecording && (
            <div className="space-y-3">
                 <div className="animate-pulse text-red-500 font-bold">Nagrywanie...</div>
                 <button onClick={stopRecording} className="h-20 w-20 bg-gray-800 hover:bg-gray-900 rounded-full flex items-center justify-center mx-auto">
                    <i className="ph ph-stop text-3xl text-white"></i>
                </button>
            </div>
          )}

          {audioUrl && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-500 mb-2">Twoja odpowiedź:</p>
                <audio src={audioUrl} controls className="w-full" />
                <button onClick={() => setAudioUrl(null)} className="text-xs text-red-500 mt-2 underline">Usuń i nagraj ponownie</button>
            </div>
          )}
        </div>

        <div className="bg-yellow-50 border border-yellow-100 p-5 rounded-xl mb-6">
            <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
                <i className="ph ph-star"></i>
                Kluczowe punkty do zaliczenia:
            </h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-yellow-900">
                {data.keyPoints.map((point, idx) => (
                    <li key={idx}>{point}</li>
                ))}
            </ul>
        </div>

        <button onClick={generate} className="w-full border-2 border-emerald-600 text-emerald-600 py-3 rounded-xl font-medium hover:bg-emerald-50 transition-colors">
            Nowa symulacja
        </button>

      </div>
    </div>
  );
};

export default PartD;
