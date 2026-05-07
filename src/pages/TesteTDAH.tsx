import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, 
  ArrowRight, 
  Brain, 
  Clock, 
  Shield, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Zap,
  Target,
  TrendingUp
} from "lucide-react";
import { Link } from "react-router-dom";
import TDAHStartScreen from "@/components/tdah/TDAHStartScreen";
import TDAHQuestion from "@/components/tdah/TDAHQuestion";
import TDAHFullReport from "@/components/tdah/TDAHFullReport";
import TDAHUnlockScreen from "@/components/tdah/TDAHUnlockScreen";

export interface UserData {
  name: string;
  age: string;
}

export interface Answer {
  questionId: number;
  value: number;
}

// Perguntas baseadas no ASRS-18 (Adult Self-Report Scale) adaptado
export const tdahQuestions = [
  // PARTE A - DESATENÇÃO (9 perguntas)
  {
    id: 1,
    category: "desatencao",
    text: "Com que frequência você comete erros por falta de atenção quando tem que trabalhar em algo chato ou difícil?",
    tip: "Considere situações de trabalho, estudo ou tarefas domésticas nos últimos 6 meses.",
  },
  {
    id: 2,
    category: "desatencao",
    text: "Com que frequência você tem dificuldade para manter a atenção quando está fazendo um trabalho chato ou repetitivo?",
    tip: "Pense em atividades que exigem concentração prolongada.",
  },
  {
    id: 3,
    category: "desatencao",
    text: "Com que frequência você tem dificuldade para se concentrar no que as pessoas dizem, mesmo quando elas estão falando diretamente com você?",
    tip: "Avalie conversas presenciais ou reuniões.",
  },
  {
    id: 4,
    category: "desatencao",
    text: "Com que frequência você deixa um projeto pela metade depois de já ter feito as partes mais difíceis?",
    tip: "Considere projetos pessoais, profissionais ou acadêmicos.",
  },
  {
    id: 5,
    category: "desatencao",
    text: "Com que frequência você tem dificuldade para fazer um trabalho que exige organização?",
    tip: "Pense em tarefas que precisam de planejamento e estrutura.",
  },
  {
    id: 6,
    category: "desatencao",
    text: "Quando você precisa fazer algo que exige muita concentração, com que frequência você evita ou adia o início?",
    tip: "Avalie sua tendência a procrastinar em tarefas complexas.",
  },
  {
    id: 7,
    category: "desatencao",
    text: "Com que frequência você coloca as coisas fora do lugar ou tem dificuldade de encontrar as coisas em casa ou no trabalho?",
    tip: "Considere objetos como chaves, documentos, celular.",
  },
  {
    id: 8,
    category: "desatencao",
    text: "Com que frequência você se distrai com atividades ou barulhos ao seu redor?",
    tip: "Avalie sua sensibilidade a distrações externas.",
  },
  {
    id: 9,
    category: "desatencao",
    text: "Com que frequência você tem dificuldade para lembrar de compromissos ou obrigações?",
    tip: "Pense em consultas, reuniões, prazos e tarefas.",
  },
  // PARTE B - HIPERATIVIDADE/IMPULSIVIDADE (9 perguntas)
  {
    id: 10,
    category: "hiperatividade",
    text: "Com que frequência você fica se mexendo na cadeira ou balançando as mãos ou os pés quando precisa ficar sentado(a) por muito tempo?",
    tip: "Avalie reuniões longas, viagens de avião, cinema.",
  },
  {
    id: 11,
    category: "hiperatividade",
    text: "Com que frequência você se levanta da cadeira em reuniões ou em outras situações onde deveria ficar sentado(a)?",
    tip: "Considere ambientes formais e informais.",
  },
  {
    id: 12,
    category: "hiperatividade",
    text: "Com que frequência você se sente inquieto(a) ou agitado(a)?",
    tip: "Avalie a sensação interna de agitação.",
  },
  {
    id: 13,
    category: "hiperatividade",
    text: "Com que frequência você tem dificuldade para sossegar e relaxar quando tem tempo livre para você?",
    tip: "Pense em fins de semana ou férias.",
  },
  {
    id: 14,
    category: "hiperatividade",
    text: "Com que frequência você se sente ativo(a) demais e necessitando fazer coisas, como se estivesse 'com um motor ligado'?",
    tip: "Avalie a sensação de energia constante.",
  },
  {
    id: 15,
    category: "impulsividade",
    text: "Com que frequência você se pega falando demais em situações sociais?",
    tip: "Considere conversas com amigos, família ou colegas.",
  },
  {
    id: 16,
    category: "impulsividade",
    text: "Quando você está conversando, com que frequência você se pega terminando as frases das pessoas antes delas?",
    tip: "Avalie sua paciência durante conversas.",
  },
  {
    id: 17,
    category: "impulsividade",
    text: "Com que frequência você tem dificuldade para esperar nas situações onde cada um tem a sua vez?",
    tip: "Pense em filas, trânsito, espera em restaurantes.",
  },
  {
    id: 18,
    category: "impulsividade",
    text: "Com que frequência você interrompe os outros quando eles estão ocupados?",
    tip: "Considere interrupções no trabalho ou em casa.",
  },
];

export const answerOptions = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Muito frequentemente", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

type TestStage = "start" | "questions" | "unlock" | "result";

const TesteTDAH = () => {
  const [stage, setStage] = useState<TestStage>("start");
  const [userData, setUserData] = useState<UserData>({ name: "", age: "" });
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isPaid, setIsPaid] = useState(false);

  // Timer
  useEffect(() => {
    if (stage === "questions") {
      const timer = setInterval(() => {
        setTimeSpent((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [stage]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((currentQuestion + 1) / tdahQuestions.length) * 100;

  const handleStartTest = (data: UserData) => {
    setUserData(data);
    setStage("questions");
  };

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    const existingIndex = newAnswers.findIndex(
      (a) => a.questionId === tdahQuestions[currentQuestion].id
    );
    
    if (existingIndex !== -1) {
      newAnswers[existingIndex].value = value;
    } else {
      newAnswers.push({
        questionId: tdahQuestions[currentQuestion].id,
        value,
      });
    }
    
    setAnswers(newAnswers);
  };

  const getCurrentAnswer = () => {
    return answers.find((a) => a.questionId === tdahQuestions[currentQuestion].id)?.value;
  };

  const handleNext = () => {
    if (currentQuestion < tdahQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      // Go to unlock screen instead of result directly
      setStage("unlock");
    }
  };

  const handleUnlock = () => {
    setIsPaid(true);
    setStage("result");
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setStage("start");
    setUserData({ name: "", age: "" });
    setCurrentQuestion(0);
    setAnswers([]);
    setTimeSpent(0);
    setIsPaid(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-background to-orange-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Voltar</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-amber-100 px-3 py-1.5 rounded-full">
              <Zap className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-semibold text-amber-700">Teste TDAH</span>
            </div>
          </div>

          {stage === "questions" && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-sm">{formatTime(timeSpent)}</span>
            </div>
          )}
        </div>
      </header>

      {/* Progress Bar (only during questions) */}
      {stage === "questions" && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-card/50 backdrop-blur-sm">
          <Progress value={progress} className="h-1.5 rounded-none" />
          <div className="container mx-auto px-4 py-2 flex justify-between text-sm text-muted-foreground">
            <span>Pergunta {currentQuestion + 1} de {tdahQuestions.length}</span>
            <span>{Math.round(progress)}% concluído</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className={`pt-16 ${stage === "questions" ? "pt-28" : ""} min-h-[calc(100vh-4rem)]`}>
        <AnimatePresence mode="wait">
          {stage === "start" && (
            <TDAHStartScreen key="start" onStart={handleStartTest} />
          )}
          
          {stage === "questions" && (
            <TDAHQuestion
              key={`question-${currentQuestion}`}
              question={tdahQuestions[currentQuestion]}
              questionNumber={currentQuestion + 1}
              totalQuestions={tdahQuestions.length}
              selectedValue={getCurrentAnswer()}
              onAnswer={handleAnswer}
              onNext={handleNext}
              onPrevious={handlePrevious}
              isFirst={currentQuestion === 0}
              isLast={currentQuestion === tdahQuestions.length - 1}
            />
          )}
          
          {stage === "unlock" && (
            <TDAHUnlockScreen
              key="unlock"
              userData={userData}
              answers={answers}
              timeSpent={timeSpent}
              isPaid={isPaid}
              onUnlock={handleUnlock}
              onAccessReport={() => setStage("result")}
              onRestart={handleRestart}
            />
          )}
          
          {stage === "result" && (
            <TDAHFullReport
              key="result"
              userData={userData}
              answers={answers}
              timeSpent={timeSpent}
              onRestart={handleRestart}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <div className="container mx-auto px-4 flex items-center justify-center gap-2">
          <Shield className="w-4 h-4" />
          <span>Seus dados são protegidos e tratados com sigilo absoluto</span>
        </div>
      </footer>
    </div>
  );
};

export default TesteTDAH;
