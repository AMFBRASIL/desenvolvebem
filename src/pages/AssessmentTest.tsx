import { useState, useEffect } from "react";
import { useParams, Link, Navigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowLeft, Clock, Shield, Bot, Loader2, CheckCircle2, Sparkles, Brain, FileText, Zap } from "lucide-react";
import { assessmentData, AssessmentType } from "@/data/assessments";
import { UserData, Answer, TestStage } from "@/types/assessment";
import AssessmentStartScreen from "@/components/assessment/AssessmentStartScreen";
import AssessmentQuestion from "@/components/assessment/AssessmentQuestion";
import AssessmentUnlockScreen from "@/components/assessment/AssessmentUnlockScreen";
import AssessmentFullReport from "@/components/assessment/AssessmentFullReport";
import { assessmentApi, childrenApi } from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const AssessmentTest = () => {
  const { type } = useParams<{ type: string }>();
  const [searchParams] = useSearchParams();
  const assessmentType = type as AssessmentType;
  const childIdParam = searchParams.get('child_id');
  
  // Get assessment data - use empty defaults if type is invalid
  const assessmentInfo = type && assessmentData[assessmentType] ? assessmentData[assessmentType] : null;
  
  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  const { user } = useAuth();
  const [stage, setStage] = useState<TestStage>("start");
  const [userData, setUserData] = useState<UserData>({ name: "", age: "" });
  const [childId, setChildId] = useState<number | null>(childIdParam ? parseInt(childIdParam) : null);
  const [isLoadingChild, setIsLoadingChild] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isPaid, setIsPaid] = useState(false);
  const [assessmentId, setAssessmentId] = useState<number | undefined>(undefined);
  const [assessmentPrice, setAssessmentPrice] = useState<number>(29.90); // Default price
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiProcessingStep, setAiProcessingStep] = useState<number>(0);

  // Fetch child data if child_id is provided
  useEffect(() => {
    const fetchChildData = async () => {
      if (childId && user) {
        try {
          setIsLoadingChild(true);
          // Use getById for professionals and schools, getAll for parents
          let response;
          if (user.role === 'professional' || user.role === 'school') {
            // For professionals and schools, try to get the specific child by ID
            response = await childrenApi.getById(childId);
            if (response.success && response.data) {
              const child = response.data;
              // Calculate age from birth_date
              const birthDate = new Date(child.birth_date);
              const today = new Date();
              let age = today.getFullYear() - birthDate.getFullYear();
              const m = today.getMonth() - birthDate.getMonth();
              if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
              }
              
              // Ensure age is at least 1 or calculate months if less than 1 year
              let ageString = age.toString();
              if (age < 1) {
                const months = today.getMonth() - birthDate.getMonth() + (today.getFullYear() - birthDate.getFullYear()) * 12;
                ageString = months > 0 ? months.toString() : '1';
              }
              
              setUserData({
                name: child.name,
                age: ageString,
              });
              console.log(`✅ Child data loaded (${user.role}):`, { name: child.name, age: ageString, birth_date: child.birth_date });
            } else {
              console.warn('⚠️ Child not found or access denied:', childId);
            }
          } else {
            // For parents, use getAll and find the child
            response = await childrenApi.getAll();
            if (response.success && response.data) {
              const child = response.data.find((c: any) => c.id === childId);
              if (child) {
                // Calculate age from birth_date
                const birthDate = new Date(child.birth_date);
                const today = new Date();
                let age = today.getFullYear() - birthDate.getFullYear();
                const m = today.getMonth() - birthDate.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                  age--;
                }
                
                // Ensure age is at least 1 or calculate months if less than 1 year
                let ageString = age.toString();
                if (age < 1) {
                  const months = today.getMonth() - birthDate.getMonth() + (today.getFullYear() - birthDate.getFullYear()) * 12;
                  ageString = months > 0 ? months.toString() : '1';
                }
                
                setUserData({
                  name: child.name,
                  age: ageString,
                });
                console.log('✅ Child data loaded (parent):', { name: child.name, age: ageString, birth_date: child.birth_date });
              } else {
                console.warn('⚠️ Child not found:', childId);
              }
            }
          }
        } catch (error) {
          console.error('Error fetching child data:', error);
          toast.error('Erro ao carregar dados da criança');
        } finally {
          setIsLoadingChild(false);
        }
      }
    };
    fetchChildData();
  }, [childId, user]);

  // Fetch assessment type data (including price) from backend
  useEffect(() => {
    const fetchAssessmentType = async () => {
      if (assessmentType) {
        try {
          const response = await assessmentApi.getTypeBySlug(assessmentType);
          if (response.success && response.data) {
            // Convert price to number (MySQL DECIMAL can be returned as string)
            const price = typeof response.data.price === 'string' 
              ? parseFloat(response.data.price) 
              : Number(response.data.price);
            
            if (!isNaN(price) && price > 0) {
              setAssessmentPrice(price);
            }
          }
        } catch (error) {
          console.error('Error fetching assessment type:', error);
          // Keep default price if fetch fails
        }
      }
    };
    fetchAssessmentType();
  }, [assessmentType]);

  // Timer
  useEffect(() => {
    if (stage === "questions") {
      const timer = setInterval(() => {
        setTimeSpent((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [stage]);

  // NOW we can do the early return after all hooks
  if (!assessmentInfo) {
    return <Navigate to="/avaliacao/selecionar" replace />;
  }

  const { questions, answerOptions, categories, config } = assessmentInfo;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleStartTest = async (data: UserData) => {
    setUserData(data);
    
    // Create assessment in backend (public or authenticated)
    if (assessmentType) {
      try {
        const response = user 
          ? await assessmentApi.create({
              assessment_type_slug: assessmentType,
              child_id: childId || undefined,
              user_data: {
                name: data.name,
                age: data.age,
              },
            })
          : await assessmentApi.createPublic({
              assessment_type_slug: assessmentType,
              child_id: childId || undefined,
              user_data: {
                name: data.name,
                age: data.age,
              },
            });
        
        if (response.success && response.data) {
          setAssessmentId(response.data.id);
          console.log('✅ Assessment created:', response.data.id);
        }
      } catch (error: any) {
        console.error('Error creating assessment:', error);
        toast.error('Erro ao iniciar avaliação. Tente novamente.');
        return;
      }
    }
    
    setStage("questions");
  };

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    const existingIndex = newAnswers.findIndex(
      (a) => a.questionId === questions[currentQuestion].id
    );
    
    if (existingIndex !== -1) {
      newAnswers[existingIndex].value = value;
    } else {
      newAnswers.push({
        questionId: questions[currentQuestion].id,
        value,
      });
    }
    
    setAnswers(newAnswers);
  };

  const getCurrentAnswer = () => {
    return answers.find((a) => a.questionId === questions[currentQuestion].id)?.value;
  };

  const handleNext = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      // Save answers to backend when completing
      console.log('🔵 [AssessmentTest] handleNext - Finalizando triagem');
      console.log('🔵 [AssessmentTest] assessmentId:', assessmentId);
      console.log('🔵 [AssessmentTest] user:', user);
      console.log('🔵 [AssessmentTest] answers count:', answers.length);
      
      // Permitir salvar mesmo sem usuário autenticado (avaliação pública)
      if (assessmentId) {
        try {
          console.log('🔵 [AssessmentTest] ✅ Condições OK, iniciando salvamento...');
          setIsGeneratingAI(true);
          setAiProcessingStep(0); // Reset step
          console.log('🔵 [AssessmentTest] Modal de IA aberto');
          
          // Animate through processing steps
          const stepInterval = setInterval(() => {
            setAiProcessingStep((prev) => {
              if (prev < 3) {
                return prev + 1;
              }
              return prev;
            });
          }, 3000); // Change step every 3 seconds
          
          // Store interval to clear later
          (window as any).aiProcessingInterval = stepInterval;
          
          // Calculate score and risk level (simplified - you can enhance this)
          const totalScore = answers.reduce((sum, a) => sum + a.value, 0);
          const maxScore = questions.length * 4; // Assuming max value is 4
          const percentage = (totalScore / maxScore) * 100;
          
          let riskLevel: 'low' | 'moderate' | 'elevated' | 'high' = 'low';
          if (percentage >= 75) riskLevel = 'high';
          else if (percentage >= 50) riskLevel = 'elevated';
          else if (percentage >= 25) riskLevel = 'moderate';

          // Format answers for backend
          const formattedAnswers = answers.map(answer => ({
            question_id: parseInt(answer.questionId.toString()),
            answer_value: answer.value,
            question_text: questions.find(q => q.id === answer.questionId)?.text,
            category: questions.find(q => q.id === answer.questionId)?.category,
          }));

          console.log('🔵 [AssessmentTest] Dados preparados:', {
            assessmentId,
            answersCount: formattedAnswers.length,
            timeSpent,
            score: totalScore,
            percentage,
            riskLevel,
          });

          console.log('🔵 [AssessmentTest] 🚀 Chamando assessmentApi.saveAnswers...');
          const startTime = Date.now();
          
          // Use public endpoint if not authenticated, otherwise use authenticated endpoint
          const saveAnswersFn = user 
            ? assessmentApi.saveAnswers 
            : assessmentApi.saveAnswersPublic;
          
          const response = await saveAnswersFn(assessmentId, {
            answers: formattedAnswers,
            time_spent_seconds: timeSpent,
            score: totalScore,
            total_score: maxScore,
            percentage: percentage,
            risk_level: riskLevel,
          });

          const duration = Date.now() - startTime;
          console.log('🔵 [AssessmentTest] ✅ Resposta recebida:', response);
          console.log(`🔵 [AssessmentTest] ⏱️  Tempo de resposta: ${duration}ms`);

          // Poll for AI report generation - keep modal open until AI report is ready
          console.log('🔵 [AssessmentTest] 🔄 Iniciando polling para verificar relatório de IA...');
          let pollAttempts = 0;
          const maxPollAttempts = 60; // 60 tentativas = 5 minutos máximo (5s * 60)
          const pollInterval = 5000; // Verificar a cada 5 segundos
          
          const checkAIReport = async (): Promise<void> => {
            pollAttempts++;
            console.log(`🔵 [AssessmentTest] 🔍 Verificando relatório de IA (tentativa ${pollAttempts}/${maxPollAttempts})...`);
            
            try {
              // Check assessment directly to see if ai_report was generated
              // Use public endpoint if not authenticated, otherwise use authenticated endpoint
              const getAssessmentFn = user 
                ? assessmentApi.getById 
                : assessmentApi.getByIdPublic;
              
              const assessmentResponse = await getAssessmentFn(assessmentId);
              
              if (assessmentResponse.success && assessmentResponse.data) {
                const assessment = assessmentResponse.data;
                const hasAIReport = assessment.ai_report && assessment.ai_report.trim().length > 0;
                
                console.log('🔵 [AssessmentTest] Assessment status:', {
                  id: assessment.id,
                  hasAIReport,
                  aiReportLength: assessment.ai_report?.length || 0,
                });
                
                if (hasAIReport) {
                  console.log('🔵 [AssessmentTest] ✅ Relatório de IA gerado! Fechando modal...');
                  // Clear interval if exists
                  if ((window as any).aiProcessingInterval) {
                    clearInterval((window as any).aiProcessingInterval);
                  }
                  setAiProcessingStep(4); // Mark as complete
                  // Wait a moment to show completion, then close
                  setTimeout(() => {
                    setIsGeneratingAI(false);
                    setStage("unlock");
                  }, 1000);
                  return;
                } else {
                  console.log('🔵 [AssessmentTest] ⏳ Relatório de IA ainda não está pronto...');
                  
                  if (pollAttempts < maxPollAttempts) {
                    // Continue polling
                    setTimeout(checkAIReport, pollInterval);
                  } else {
                    // Timeout - close modal anyway after max attempts
                    console.warn('🔵 [AssessmentTest] ⚠️  Timeout: Relatório de IA não foi gerado a tempo. Fechando modal...');
                    if ((window as any).aiProcessingInterval) {
                      clearInterval((window as any).aiProcessingInterval);
                    }
                    setIsGeneratingAI(false);
                    setStage("unlock");
                  }
                }
              } else {
                console.log('🔵 [AssessmentTest] ⏳ Assessment ainda não disponível...');
                
                if (pollAttempts < maxPollAttempts) {
                  setTimeout(checkAIReport, pollInterval);
                } else {
                  console.warn('🔵 [AssessmentTest] ⚠️  Timeout: Assessment não encontrado. Fechando modal...');
                  if ((window as any).aiProcessingInterval) {
                    clearInterval((window as any).aiProcessingInterval);
                  }
                  setIsGeneratingAI(false);
                  setStage("unlock");
                }
              }
            } catch (error: any) {
              console.error('🔵 [AssessmentTest] ❌ Erro ao verificar relatório de IA:', error);
              
              // If it's a 401 (Unauthorized), try using public endpoint if not already
              if (error?.message?.includes('Token') || error?.message?.includes('autenticação') || error?.response?.status === 401) {
                console.log('🔵 [AssessmentTest] ⚠️  Erro 401 - tentando endpoint público...');
                if (!user && pollAttempts === 1) {
                  // Retry with public endpoint on first attempt
                  setTimeout(checkAIReport, 1000);
                  return;
                }
              }
              
              // If it's a 404 or the report doesn't exist yet, continue polling
              if (error?.message?.includes('não encontrado') || error?.response?.status === 404) {
                if (pollAttempts < maxPollAttempts) {
                  setTimeout(checkAIReport, pollInterval);
                } else {
                  console.warn('🔵 [AssessmentTest] ⚠️  Timeout: Relatório de IA não foi gerado a tempo. Fechando modal...');
                  if ((window as any).aiProcessingInterval) {
                    clearInterval((window as any).aiProcessingInterval);
                  }
                  setIsGeneratingAI(false);
                  setStage("unlock");
                }
              } else if (pollAttempts < maxPollAttempts) {
                // Other error - continue polling (might be temporary)
                console.log('🔵 [AssessmentTest] ⏳ Erro temporário, continuando polling...');
                setTimeout(checkAIReport, pollInterval);
              } else {
                // Max attempts reached - close modal
                console.warn('🔵 [AssessmentTest] ⚠️  Timeout após múltiplas tentativas. Fechando modal...');
                if ((window as any).aiProcessingInterval) {
                  clearInterval((window as any).aiProcessingInterval);
                }
                setIsGeneratingAI(false);
                setStage("unlock");
              }
            }
          };
          
          // Start polling after a short delay (give backend time to start processing)
          setTimeout(() => {
            checkAIReport();
          }, 3000); // Wait 3 seconds before first check
        } catch (error: any) {
          console.error('🔴 [AssessmentTest] ❌ ERRO ao salvar respostas:', error);
          console.error('🔴 [AssessmentTest] Error details:', {
            message: error?.message,
            response: error?.response?.data,
            status: error?.response?.status,
            stack: error?.stack,
          });
          if ((window as any).aiProcessingInterval) {
            clearInterval((window as any).aiProcessingInterval);
          }
          toast.error('Erro ao salvar respostas. Tente novamente.');
          setIsGeneratingAI(false);
        }
      } else {
        console.warn('🔴 [AssessmentTest] ⚠️  Condições não atendidas:', {
          hasAssessmentId: !!assessmentId,
          hasUser: !!user,
        });
        setStage("unlock");
      }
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

  // Get gradient colors based on config
  const getGradientClass = () => {
    switch (config.color) {
      case "blue": return "from-blue-500 to-indigo-500";
      case "amber": return "from-amber-500 to-orange-500";
      case "red": return "from-red-500 to-rose-500";
      case "indigo": return "from-indigo-500 to-violet-500";
      default: return "from-primary to-primary/80";
    }
  };

  const getBgGradient = () => {
    switch (config.color) {
      case "blue": return "from-blue-50 via-background to-indigo-50";
      case "amber": return "from-amber-50 via-background to-orange-50";
      case "red": return "from-red-50 via-background to-rose-50";
      case "indigo": return "from-indigo-50 via-background to-violet-50";
      default: return "from-primary/5 via-background to-primary/10";
    }
  };

  const getBadgeClass = () => {
    switch (config.color) {
      case "blue": return "bg-blue-100 text-blue-700";
      case "amber": return "bg-amber-100 text-amber-700";
      case "red": return "bg-red-100 text-red-700";
      case "indigo": return "bg-indigo-100 text-indigo-700";
      default: return "bg-primary/10 text-primary";
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBgGradient()}`}>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/avaliacao/selecionar" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Voltar</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${getBadgeClass()}`}>
              <span className="text-sm font-semibold">Teste {config.name}</span>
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

      {/* Progress Bar */}
      {stage === "questions" && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-card/50 backdrop-blur-sm">
          <Progress value={progress} className="h-1.5 rounded-none" />
          <div className="container mx-auto px-4 py-2 flex justify-between text-sm text-muted-foreground">
            <span>Pergunta {currentQuestion + 1} de {questions.length}</span>
            <span>{Math.round(progress)}% concluído</span>
          </div>
        </div>
      )}

      {/* AI Processing Modal - Modern and Visual - Large Size */}
      <Dialog open={isGeneratingAI} onOpenChange={() => {}}>
        <DialogContent className="max-w-[95vw] sm:max-w-[90vw] lg:max-w-5xl xl:max-w-6xl max-h-[95vh] overflow-hidden rounded-3xl p-0 border-0 shadow-2xl">
          <div className="relative overflow-hidden">
            {/* Animated Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 via-indigo-500/20 to-purple-500/20 animate-pulse" />
            <motion.div 
              className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
            />
            
            <div className="relative z-10 p-6 lg:p-8 xl:p-10 h-full flex flex-col">
              <DialogHeader className="text-center mb-5 flex-shrink-0">
                {/* Animated Icon */}
                <div className="relative w-16 h-16 lg:w-20 lg:h-20 mx-auto mb-3">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-2xl animate-pulse">
                    <Bot className="w-8 h-8 lg:w-10 lg:h-10 text-white animate-bounce" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center animate-ping">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                </div>
                
                <DialogTitle className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                  Processando Dados por Inteligência Artificial
                </DialogTitle>
                <DialogDescription className="text-xs lg:text-sm text-muted-foreground max-w-3xl mx-auto">
                  Nossa IA avançada está analisando suas respostas e gerando um relatório completo e detalhado baseado em evidências científicas
                </DialogDescription>
              </DialogHeader>

              {/* Processing Steps - Grid Layout for Larger Screens */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 mb-6 flex-1 overflow-hidden">
                {/* Step 1: Analyzing Answers */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: aiProcessingStep >= 0 ? 1 : 0.5, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                    aiProcessingStep >= 0 
                      ? 'bg-violet-50/50 border-violet-300 dark:bg-violet-950/20 dark:border-violet-800 shadow-lg' 
                      : 'bg-muted/30 border-muted'
                  }`}
                >
                  <div className={`flex-shrink-0 w-10 h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center ${
                    aiProcessingStep >= 0 
                      ? 'bg-gradient-to-br from-violet-500 to-indigo-600' 
                      : 'bg-muted'
                  }`}>
                    {aiProcessingStep >= 0 ? (
                      <Loader2 className="w-5 h-5 lg:w-6 lg:h-6 text-white animate-spin" />
                    ) : (
                      <FileText className="w-5 h-5 lg:w-6 lg:h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-base lg:text-lg mb-1">Analisando Respostas</h4>
                    <p className="text-xs lg:text-sm text-muted-foreground">
                      Processando {answers.length} respostas coletadas durante a triagem e organizando por categorias de análise
                    </p>
                  </div>
                </motion.div>

                {/* Step 2: Calculating Scores */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: aiProcessingStep >= 1 ? 1 : 0.5, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                    aiProcessingStep >= 1 
                      ? 'bg-violet-50/50 border-violet-300 dark:bg-violet-950/20 dark:border-violet-800 shadow-lg' 
                      : 'bg-muted/30 border-muted'
                  }`}
                >
                  <div className={`flex-shrink-0 w-10 h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center ${
                    aiProcessingStep >= 1 
                      ? 'bg-gradient-to-br from-violet-500 to-indigo-600' 
                      : 'bg-muted'
                  }`}>
                    {aiProcessingStep >= 1 ? (
                      <Loader2 className="w-5 h-5 lg:w-6 lg:h-6 text-white animate-spin" />
                    ) : (
                      <Zap className="w-5 h-5 lg:w-6 lg:h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-base lg:text-lg mb-1">Calculando Pontuações</h4>
                    <p className="text-xs lg:text-sm text-muted-foreground">
                      Avaliando pontuações por categoria e identificando padrões de comportamento e desenvolvimento
                    </p>
                  </div>
                </motion.div>

                {/* Step 3: AI Analysis */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: aiProcessingStep >= 2 ? 1 : 0.5, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                    aiProcessingStep >= 2 
                      ? 'bg-violet-50/50 border-violet-300 dark:bg-violet-950/20 dark:border-violet-800 shadow-lg' 
                      : 'bg-muted/30 border-muted'
                  }`}
                >
                  <div className={`flex-shrink-0 w-10 h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center ${
                    aiProcessingStep >= 2 
                      ? 'bg-gradient-to-br from-violet-500 to-indigo-600' 
                      : 'bg-muted'
                  }`}>
                    {aiProcessingStep >= 2 ? (
                      <Loader2 className="w-5 h-5 lg:w-6 lg:h-6 text-white animate-spin" />
                    ) : (
                      <Brain className="w-5 h-5 lg:w-6 lg:h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-base lg:text-lg mb-1">Análise por Inteligência Artificial</h4>
                    <p className="text-xs lg:text-sm text-muted-foreground">
                      Nossa IA está gerando uma análise detalhada baseada em literatura científica, artigos acadêmicos e evidências comprovadas
                    </p>
                  </div>
                </motion.div>

                {/* Step 4: Generating Report */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: aiProcessingStep >= 3 ? 1 : 0.5, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                    aiProcessingStep >= 3 
                      ? 'bg-violet-50/50 border-violet-300 dark:bg-violet-950/20 dark:border-violet-800 shadow-lg' 
                      : 'bg-muted/30 border-muted'
                  }`}
                >
                  <div className={`flex-shrink-0 w-10 h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center ${
                    aiProcessingStep >= 3 
                      ? 'bg-gradient-to-br from-violet-500 to-indigo-600' 
                      : 'bg-muted'
                  }`}>
                    {aiProcessingStep >= 3 ? (
                      <Loader2 className="w-5 h-5 lg:w-6 lg:h-6 text-white animate-spin" />
                    ) : (
                      <FileText className="w-5 h-5 lg:w-6 lg:h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-base lg:text-lg mb-1">Gerando Relatório Completo</h4>
                    <p className="text-xs lg:text-sm text-muted-foreground">
                      Compilando todas as informações em um relatório estruturado com recomendações práticas e acionáveis
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Progress Indicator and Security Badge - Bottom Section */}
              <div className="mt-auto flex-shrink-0 space-y-3">
                {/* Progress Indicator */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm lg:text-base font-medium text-muted-foreground">Progresso da Análise</span>
                    <span className="text-sm lg:text-base font-semibold text-violet-600">
                      {Math.min(aiProcessingStep + 1, 4)} / 4
                    </span>
                  </div>
                  <div className="w-full h-3 lg:h-4 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${((aiProcessingStep + 1) / 4) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-2 p-3 bg-muted/30 rounded-lg border border-muted">
                  <Shield className="w-4 h-4 text-violet-600" />
                  <span className="text-xs lg:text-sm text-muted-foreground">
                    Seus dados estão protegidos com criptografia de ponta a ponta
                  </span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <main className={`pt-16 ${stage === "questions" ? "pt-28" : ""} min-h-[calc(100vh-4rem)]`}>
        <AnimatePresence mode="wait">
          {stage === "start" && (
            <AssessmentStartScreen 
              key="start" 
              onStart={handleStartTest} 
              config={config}
              questionsCount={questions.length}
              gradientClass={getGradientClass()}
              initialData={userData.name || userData.age ? userData : undefined}
              isLoadingData={isLoadingChild}
            />
          )}
          
          {stage === "questions" && (
            <AssessmentQuestion
              key={`question-${currentQuestion}`}
              question={questions[currentQuestion]}
              questionNumber={currentQuestion + 1}
              totalQuestions={questions.length}
              selectedValue={getCurrentAnswer()}
              onAnswer={handleAnswer}
              onNext={handleNext}
              onPrevious={handlePrevious}
              isFirst={currentQuestion === 0}
              isLast={currentQuestion === questions.length - 1}
              answerOptions={answerOptions}
              categories={categories}
              gradientClass={getGradientClass()}
            />
          )}
          
          {stage === "unlock" && (
            <AssessmentUnlockScreen
              key="unlock"
              assessmentId={assessmentId}
              userData={userData}
              answers={answers}
              timeSpent={timeSpent}
              isPaid={isPaid}
              price={assessmentPrice}
              onUnlock={handleUnlock}
              onAccessReport={() => setStage("result")}
              onRestart={handleRestart}
              config={config}
              gradientClass={getGradientClass()}
            />
          )}
          
          {stage === "result" && (
            <AssessmentFullReport
              key="result"
              assessmentId={assessmentId}
              userData={userData}
              answers={answers}
              timeSpent={timeSpent}
              onRestart={handleRestart}
              questions={questions}
              categories={categories}
              config={config}
              gradientClass={getGradientClass()}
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

export default AssessmentTest;
