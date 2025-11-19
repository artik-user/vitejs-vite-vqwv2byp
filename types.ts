export enum ExamPart {
  HOME = 'HOME',
  A = 'A', // Dyktando
  B = 'B', // Słuchanie
  C = 'C', // Czytanie
  D = 'D', // Mówienie
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctIndex: number;
}

export interface DictationData {
  text: string;
  topic: string;
}

export interface ListeningData {
  transcript: string;
  topic: string;
  questions: Question[];
}

export interface ReadingData {
  article: string;
  title: string;
  questions: Question[];
}

export interface SpeakingData {
  scenario: string;
  patientRole: string;
  pharmacistGoal: string;
  keyPoints: string[];
}

export interface AppState {
  currentPart: ExamPart;
  apiKey: string | null;
}
