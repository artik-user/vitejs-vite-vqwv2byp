import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DictationData, ListeningData, ReadingData, SpeakingData } from "../types";

// --- Schemas ---

const dictationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    text: { type: Type.STRING, description: "The full text for dictation (approx 100-150 words)." },
    topic: { type: Type.STRING, description: "A short title of the pharmaceutical topic." }
  },
  required: ["text", "topic"]
};

const questionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.INTEGER },
    text: { type: Type.STRING, description: "The question text." },
    options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "4 possible answers." },
    correctIndex: { type: Type.INTEGER, description: "Index (0-3) of the correct answer." }
  },
  required: ["id", "text", "options", "correctIndex"]
};

const listeningSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    transcript: { type: Type.STRING, description: "The spoken text (dialogue or monologue)." },
    topic: { type: Type.STRING },
    questions: { type: Type.ARRAY, items: questionSchema }
  },
  required: ["transcript", "topic", "questions"]
};

const readingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    article: { type: Type.STRING, description: "A formal pharmaceutical article (approx 300-400 words)." },
    title: { type: Type.STRING },
    questions: { type: Type.ARRAY, items: questionSchema }
  },
  required: ["article", "title", "questions"]
};

const speakingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    scenario: { type: Type.STRING, description: "Description of the situation for the pharmacist." },
    patientRole: { type: Type.STRING, description: "What the patient says/complains about." },
    pharmacistGoal: { type: Type.STRING, description: "What the pharmacist must achieve." },
    keyPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Bullet points for a perfect answer." }
  },
  required: ["scenario", "patientRole", "pharmacistGoal", "keyPoints"]
};

// --- Randomization Data ---

const DICTATION_TOPICS = [
  "Zasady przechowywania szczepionek i łańcuch chłodniczy",
  "Realizacja recept na leki narkotyczne i psychotropowe",
  "Sporządzanie leków recepturowych w warunkach aseptycznych",
  "Interakcje leków z żywnością i alkoholem",
  "Utylizacja przeterminowanych produktów leczniczych",
  "Rola farmaceuty w opiece farmaceutycznej",
  "Działania niepożądane niesteroidowych leków przeciwzapalnych",
  "Zasady wydawania leków OTC i suplementów diety",
  "Dokumentacja obrotu produktami leczniczymi w aptece",
  "Procedura wstrzymania i wycofania leku z obrotu"
];

const LISTENING_SCENARIOS = [
  "Rozmowa z pacjentem chorym na cukrzycę o używaniu penów insulinowych",
  "Wyjaśnianie dawkowania antybiotyku dla 5-letniego dziecka (zawiesina)",
  "Pacjent senior myli leki na nadciśnienie - farmaceuta wyjaśnia schemat",
  "Odmowa sprzedaży leku na receptę bez ważnej recepty (agresywny pacjent)",
  "Instruktaż używania inhalatora przy astmie oskrzelowej",
  "Porada dotycząca leków przeciwbólowych dla kobiety w ciąży",
  "Pacjent zgłasza silne działanie niepożądane po nowym leku",
  "Monolog kierownika apteki na temat nowych przepisów refundacyjnych",
  "Rozmowa telefoniczna z lekarzem w sprawie błędu na recepcie",
  "Porada dermokosmetyczna dla pacjenta z atopowym zapaleniem skóry"
];

const READING_TOPICS = [
  "Nowoczesne metody leczenia nadciśnienia tętniczego",
  "Oporność na antybiotyki - globalne wyzwanie zdrowotne",
  "Różnice prawne między lekiem, wyrobem medycznym a suplementem diety",
  "Zastosowanie marihuany medycznej w terapii bólu przewlekłego",
  "Rola farmaceuty w systemie szczepień ochronnych w aptekach",
  "Fitoterapia w leczeniu łagodnych stanów lękowych i bezsenności",
  "Interakcje leków kardiologicznych z ziołami",
  "Zasady Dobrej Praktyki Dystrybucyjnej (DPD) w hurtowniach",
  "Historia polskiej farmacji i ewolucja zawodu aptekarza",
  "Nowe regulacje dotyczące przeglądów lekowych w Polsce"
];

const SPEAKING_CASES = [
  "Pacjent chce zwrócić lek kupiony godzinę temu, bo 'znalazł tańszy'. Wyjaśnij prawo farmaceutyczne.",
  "Matka karmiąca piersią ma silny ból głowy i gorączkę. Zaproponuj bezpieczne leczenie.",
  "Pacjent prosi o 'coś na spanie', ale bierze już silne leki uspokajające od psychiatry.",
  "Turysta z zagranicy zgubił leki na serce i nie ma recepty. Co zrobisz?",
  "Pacjent wstydzi się poprosić o lek na dolegliwości intymne/hemoroidy. Przeprowadź delikatny wywiad.",
  "Osoba starsza nie może odczytać dawkowania z recepty. Wyjaśnij i zapisz dawkowanie na opakowaniu.",
  "Pacjent twierdzi, że wydano mu złą dawkę leku wczoraj. Wyjaśnij sytuację.",
  "Klient chce kupić 10 opakowań leku zawierającego pseudoefedrynę. Zareaguj zgodnie z prawem.",
  "Pacjent pyta o tańszy zamiennik drogiego leku kardiologicznego. Wyjaśnij czym są generyki.",
  "Pacjentka w I trymestrze ciąży prosi o witaminy. Przeprowadź wywiad o suplementacji."
];

// --- Service Class ---

export class GeminiService {
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  private getRandomElement(arr: string[]): string {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  async generateDictation(): Promise<DictationData> {
    const topic = this.getRandomElement(DICTATION_TOPICS);
    const prompt = `
      Jesteś egzaminatorem państwowym dla farmaceutów w Polsce.
      Przygotuj UNIKALNY tekst dyktanda (Część A egzaminu).
      Temat dyktanda: "${topic}".
      
      Wymagania:
      - Język: Formalny, medyczny polski.
      - Długość: Dokładnie 5-7 zdań złożonych.
      - Zawartość: Musi zawierać trudne słownictwo farmaceutyczne (np. nazwy łacińskie, chemiczne, terminy prawne).
      - Nie powtarzaj ogólnych formułek, skup się na konkretach z tematu "${topic}".
    `;

    const result = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: dictationSchema,
        temperature: 0.8, // Higher temperature for variety
      }
    });

    return JSON.parse(result.text || "{}");
  }

  async generateListening(): Promise<ListeningData> {
    const scenario = this.getRandomElement(LISTENING_SCENARIOS);
    const prompt = `
      Jesteś egzaminatorem. Przygotuj materiał do Części B (Rozumienie ze słuchu).
      Stwórz transkrypt nagrania na temat: "${scenario}".
      
      Wymagania:
      - Forma: Dialog (farmaceuta-pacjent/lekarz) LUB Specjalistyczny monolog.
      - Treść: Musi zawierać konkretne liczby, nazwy leków, dawkowanie, daty lub godziny, aby można było o nie zapytać.
      - Stwórz 10 podchwytliwych pytań jednokrotnego wyboru (A, B, C, D) sprawdzających szczegółowe zrozumienie tego tekstu.
    `;

    const result = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: listeningSchema,
        temperature: 0.8,
      }
    });

    return JSON.parse(result.text || "{}");
  }

  async generateReading(): Promise<ReadingData> {
    const topic = this.getRandomElement(READING_TOPICS);
    const prompt = `
      Przygotuj materiał do Części C (Czytanie ze zrozumieniem).
      Napisz artykuł specjalistyczny/naukowy na temat: "${topic}".
      
      Wymagania:
      - Styl: Artykuł z czasopisma branżowego dla farmaceutów.
      - Długość: ok. 350-450 słów.
      - Treść: Zaawansowane słownictwo, odniesienia do badań lub prawa.
      - Stwórz 5 trudnych pytań testowych wynikających BEZPOŚREDNIO z tekstu.
    `;

    const result = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: readingSchema,
        temperature: 0.7,
      }
    });

    return JSON.parse(result.text || "{}");
  }

  async generateSpeaking(): Promise<SpeakingData> {
    const kase = this.getRandomElement(SPEAKING_CASES);
    const prompt = `
      Przygotuj zadanie do Części D (Symulacja/Mówienie).
      Scenariusz symulacji w aptece: "${kase}".
      
      Wymagania:
      - Opisz dokładnie rolę pacjenta (co mówi, jak się zachowuje).
      - Określ cel dla zdającego (farmaceuty) - co musi wyjaśnić lub zrobić.
      - Wypunktuj 4-5 kluczowych informacji, które farmaceuta MUSI przekazać pacjentowi, aby zdać egzamin (np. dawkowanie, ostrzeżenie, tryb życia).
    `;

    const result = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: speakingSchema,
        temperature: 0.9,
      }
    });

    return JSON.parse(result.text || "{}");
  }
}