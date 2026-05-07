import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Bot, 
  Loader2, 
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Brain,
  ArrowRight,
  Lightbulb
} from 'lucide-react';
import { toast } from 'sonner';
import { assessmentApi } from '@/services/api';

interface Question {
  id: string;
  question: string;
  options: { value: string; label: string }[];
}

const questions: Question[] = [
  {
    id: 'age',
    question: 'Qual a idade da criança?',
    options: [
      { value: '2-4', label: '2 a 4 anos' },
      { value: '5-7', label: '5 a 7 anos' },
      { value: '8-12', label: '8 a 12 anos' },
      { value: '13-17', label: '13 a 17 anos' },
    ],
  },
  {
    id: 'attention',
    question: 'A criança tem dificuldade para manter atenção em atividades ou tarefas?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
  {
    id: 'hyperactivity',
    question: 'A criança parece estar sempre em movimento ou tem dificuldade para ficar parada?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
  {
    id: 'language',
    question: 'A criança tem dificuldades para se expressar ou entender o que é dito?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
  {
    id: 'social',
    question: 'A criança tem dificuldades para interagir socialmente ou fazer amigos?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
  {
    id: 'repetitive',
    question: 'A criança apresenta comportamentos repetitivos ou interesses muito restritos?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
  {
    id: 'learning',
    question: 'A criança tem dificuldades significativas na escola (leitura, escrita ou matemática)?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
  {
    id: 'impulsivity',
    question: 'A criança age sem pensar nas consequências ou interrompe conversas frequentemente?',
    options: [
      { value: 'never', label: 'Nunca ou raramente' },
      { value: 'sometimes', label: 'Às vezes' },
      { value: 'often', label: 'Frequentemente' },
      { value: 'always', label: 'Sempre ou quase sempre' },
    ],
  },
];

export default function AssessmentAssistant() {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    recommendedTest: string;
    testName: string;
    explanation: string;
    confidence: string;
  } | null>(null);

  const handleAnswer = (value: string) => {
    const questionId = questions[currentQuestion].id;
    setAnswers({ ...answers, [questionId]: value });
    
    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
      }, 300);
    } else {
      // Last question, submit
      handleSubmit({ ...answers, [questionId]: value });
    }
  };

  const handleSubmit = async (finalAnswers: Record<string, string>) => {
    setIsLoading(true);
    
    try {
      const response = await assessmentApi.getAssessmentRecommendation(finalAnswers);
      
      if (response.success && response.data) {
        setResult(response.data);
      } else {
        toast.error(response.error || 'Erro ao processar respostas');
      }
    } catch (error: any) {
      console.error('Error getting recommendation:', error);
      toast.error(error?.response?.data?.error || 'Erro ao processar respostas. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else if (Object.keys(answers).length === questions.length) {
      handleSubmit(answers);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
  };

  const handleStartTest = (testSlug: string) => {
    navigate(`/avaliacao/${testSlug}/iniciar`);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];
  const currentAnswer = answers[currentQ.id];

  // Result screen
  if (result) {
    const testSlugMap: Record<string, string> = {
      'TDAH': 'tdah',
      'TEA': 'tea',
      'TDL': 'tdl',
      'Dislexia': 'dislexia',
      'Discalculia': 'discalculia',
      'Disgrafia': 'disgrafia',
      'TPAS': 'tpas',
      'TPV': 'tpv',
      'TDC': 'tdc',
      'Apraxia': 'apraxia',
      'Superdotação': 'superdotacao',
      'Ansiedade': 'ansiedade',
    };

    const testSlug = testSlugMap[result.recommendedTest] || result.recommendedTest.toLowerCase();

    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
        <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
          <div className="container mx-auto px-4 h-16 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRestart}
              className="hover:bg-muted"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-foreground">Assistente de Triagem IA</h1>
              <p className="text-xs text-muted-foreground">Recomendação gerada</p>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Success Header */}
            <Card className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/30 dark:to-cyan-950/30 border-2 border-emerald-300 dark:border-emerald-700">
              <CardHeader className="text-center">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-4 shadow-lg"
                >
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </motion.div>
                <CardTitle className="text-2xl">Recomendação Gerada!</CardTitle>
                <CardDescription className="text-base">
                  Nossa IA analisou suas respostas e sugeriu o teste mais adequado
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Recommendation Card */}
            <Card className="border-2 border-primary/20 shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <Brain className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Teste Recomendado</CardTitle>
                    <CardDescription>Baseado nas respostas fornecidas</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-primary/10 rounded-xl p-6 text-center">
                  <h3 className="text-3xl font-bold text-primary mb-2">{result.recommendedTest}</h3>
                  <p className="text-muted-foreground">{result.testName}</p>
                </div>

                <div className="bg-muted/50 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Por que este teste?</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800">
                  <span className="text-sm font-medium text-foreground">Nível de Confiança:</span>
                  <span className="text-sm font-bold text-amber-700 dark:text-amber-300">{result.confidence}</span>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => handleStartTest(testSlug)}
                className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
                size="lg"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Iniciar Teste {result.recommendedTest}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                variant="outline"
                onClick={handleRestart}
                size="lg"
                className="flex-1"
              >
                Refazer Análise
              </Button>
            </div>

            {/* Disclaimer */}
            <Card className="bg-muted/30 border-amber-200 dark:border-amber-800">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      <strong>Importante:</strong> Esta é apenas uma recomendação baseada nas informações fornecidas. 
                      Você pode escolher qualquer outro teste disponível. Para um diagnóstico completo, 
                      consulte um profissional de saúde qualificado.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/avaliacao/selecionar" className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-foreground">Assistente de Triagem IA</h1>
            <p className="text-xs text-muted-foreground">
              Pergunta {currentQuestion + 1} de {questions.length}
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Progresso
            </span>
            <span className="text-sm font-medium text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-violet-500 to-indigo-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="shadow-lg border-2">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Pergunta {currentQuestion + 1}</CardTitle>
                    <CardDescription>
                      Responda com base no comportamento observado
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">
                  {currentQ.question}
                </h3>

                <div className="space-y-3">
                  {currentQ.options.map((option) => (
                    <motion.button
                      key={option.value}
                      onClick={() => handleAnswer(option.value)}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        currentAnswer === option.value
                          ? 'border-primary bg-primary/10 shadow-md'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground">{option.label}</span>
                        {currentAnswer === option.value && (
                          <CheckCircle2 className="w-5 h-5 text-primary" />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>

                {/* Navigation */}
                <div className="flex gap-3 pt-4">
                  {currentQuestion > 0 && (
                    <Button
                      variant="outline"
                      onClick={handleBack}
                      className="flex-1"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Voltar
                    </Button>
                  )}
                  {currentAnswer && currentQuestion < questions.length - 1 && (
                    <Button
                      onClick={handleNext}
                      className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-600"
                    >
                      Próxima
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Loading Overlay */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <Card className="max-w-md">
              <CardContent className="p-8 text-center">
                <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Analisando suas respostas...
                </h3>
                <p className="text-sm text-muted-foreground">
                  Nossa IA está processando as informações para sugerir o melhor teste
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}
