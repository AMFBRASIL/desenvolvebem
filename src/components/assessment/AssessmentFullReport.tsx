import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, Target, AlertTriangle, CheckCircle2, Download, RefreshCw, ArrowRight, 
  Clock, User, Calendar, FileText, Shield, Bot, Award, History, Gamepad2, BookOpen,
  Lightbulb, TrendingUp, Heart, Loader2, Copy, Check, Info, Mail
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { UserData, Answer, Question, CategoryConfig } from "@/types/assessment";
import { calculateAssessmentResult, AssessmentResult } from "@/lib/assessmentResults";
import { assessmentApi } from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface AssessmentFullReportProps {
  assessmentId?: number;
  userData: UserData;
  answers: Answer[];
  timeSpent: number;
  onRestart: () => void;
  questions: Question[];
  categories: CategoryConfig[];
  config: { name: string; fullName: string; id?: string };
  gradientClass: string;
  savedData?: {
    score?: number | null;
    total_score?: number | null;
    percentage?: number | null;
    risk_level?: string | null;
  };
  initialAIReport?: string | null;
}

const AssessmentFullReport = ({ 
  assessmentId,
  userData, 
  answers, 
  timeSpent, 
  onRestart, 
  questions, 
  categories, 
  config, 
  gradientClass,
  savedData,
  initialAIReport
}: AssessmentFullReportProps) => {
  const { type } = useParams<{ type: string }>();
  const { user } = useAuth();
  const assessmentType = type || config.id || "generic";
  const [aiReport, setAiReport] = useState<string | null>(initialAIReport || null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [accessCode, setAccessCode] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const formatTime = (seconds: number) => `${Math.floor(seconds / 60)} min ${seconds % 60}s`;
  const formatDate = () => new Date().toLocaleDateString('pt-BR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  // Use the assessment-specific calculation
  // If questions/categories are empty, calculate from answers
  const results: AssessmentResult = useMemo(() => {
    // If we have answers but no questions/categories, calculate categoryScores from answers
    if (answers.length > 0 && (questions.length === 0 || categories.length === 0)) {
      // Group answers by category
      const categoryMap: Record<string, { score: number; count: number }> = {};
      
      answers.forEach((answer: any) => {
        const category = answer.category || 'geral';
        if (!categoryMap[category]) {
          categoryMap[category] = { score: 0, count: 0 };
        }
        // Try answer_value first (from database), then value (from frontend)
        const answerValue = Number(answer.answer_value ?? answer.value ?? 0);
        categoryMap[category].score += answerValue;
        categoryMap[category].count += 1;
      });

      // Calculate category scores
      const categoryScores: any[] = Object.entries(categoryMap).map(([key, data]) => {
        const maxScore = data.count * 4;
        const percentage = maxScore > 0 ? (data.score / maxScore) * 100 : 0;
        
        // Map category names to display names
        const categoryLabels: Record<string, string> = {
          desatencao: 'Desatenção',
          hiperatividade: 'Hiperatividade',
          impulsividade: 'Impulsividade',
          comunicacao_social: 'Comunicação Social',
          comportamentos_repetitivos: 'Comportamentos Repetitivos',
          desenvolvimento: 'Desenvolvimento',
          leitura: 'Leitura',
          escrita: 'Escrita',
          fonologia: 'Fonologia',
          geral: 'Geral',
        };

        // Determine risk level
        let level: "low" | "moderate" | "elevated" | "high" = "low";
        let color = "text-emerald-600";
        let bgColor = "bg-emerald-50";
        let borderColor = "border-emerald-200";
        let textColor = "text-emerald-700";
        
        if (percentage >= 75) {
          level = "high";
          color = "text-rose-600";
          bgColor = "bg-rose-50";
          borderColor = "border-rose-200";
          textColor = "text-rose-700";
        } else if (percentage >= 50) {
          level = "elevated";
          color = "text-orange-600";
          bgColor = "bg-orange-50";
          borderColor = "border-orange-200";
          textColor = "text-orange-700";
        } else if (percentage >= 25) {
          level = "moderate";
          color = "text-amber-600";
          bgColor = "bg-amber-50";
          borderColor = "border-amber-200";
          textColor = "text-amber-700";
        }

        return {
          key,
          label: categoryLabels[key] || key,
          score: data.score,
          maxScore,
          percentage: Math.max(0, Math.min(100, percentage)),
          level,
          color,
          bgColor,
          borderColor,
          textColor,
          gradient: `from-${color.replace('text-', '')}-500 to-${color.replace('text-', '')}-600`,
          description: `Nível ${level === 'high' ? 'alto' : level === 'elevated' ? 'elevado' : level === 'moderate' ? 'moderado' : 'baixo'} identificado nesta categoria.`,
        };
      });

      const savedScore = Number(savedData?.score) || answers.reduce((sum: number, a: any) => sum + (Number(a.answer_value || a.value || 0)), 0);
      const savedTotalScore = Number(savedData?.total_score) || answers.length * 4;
      let savedPercentage = Number(savedData?.percentage);
      if (isNaN(savedPercentage)) {
        savedPercentage = savedTotalScore > 0 ? (savedScore / savedTotalScore) * 100 : 0;
      }
      savedPercentage = Math.max(0, Math.min(100, savedPercentage));
      const savedRiskLevel = savedData?.risk_level || 'low';
      
      // Map risk level to display format
      const riskLevelMap: Record<string, { level: "low" | "moderate" | "elevated" | "high"; label: string; color: string; bgColor: string }> = {
        low: { level: "low", label: "Baixo", color: "text-emerald-600", bgColor: "bg-emerald-50" },
        moderate: { level: "moderate", label: "Moderado", color: "text-amber-600", bgColor: "bg-amber-50" },
        elevated: { level: "elevated", label: "Elevado", color: "text-orange-600", bgColor: "bg-orange-50" },
        high: { level: "high", label: "Alto", color: "text-rose-600", bgColor: "bg-rose-50" },
      };
      
      const risk = riskLevelMap[savedRiskLevel] || riskLevelMap.low;

      // Generate main findings from category scores
      const mainFindings = categoryScores
        .filter(cat => cat.percentage >= 50)
        .map(cat => `${cat.label}: ${cat.description}`);

      // Generate recommendations
      const recommendations: string[] = [];
      if (savedPercentage >= 50) {
        recommendations.push("Buscar avaliação profissional especializada");
        recommendations.push("Acompanhamento contínuo recomendado");
      }
      if (categoryScores.some(cat => cat.percentage >= 50)) {
        recommendations.push("Considerar intervenção específica nas áreas identificadas");
      }
      if (recommendations.length === 0) {
        recommendations.push("Manter acompanhamento do desenvolvimento");
        recommendations.push("Continuar estimulando as habilidades");
      }
      
      return {
        categoryScores,
        totalScore: savedScore,
        maxTotalScore: savedTotalScore || 0,
        totalPercentage: savedPercentage,
        riskLevel: risk.label,
        riskColor: risk.color,
        riskBgColor: risk.bgColor,
        riskDescription: `Indicação de nível ${risk.label.toLowerCase()}`,
        mainFindings,
        recommendations,
        interpretation: `Os indicadores sugerem nível ${risk.label.toLowerCase()}. Recomenda-se acompanhamento adequado.`,
      };
    }
    
    // Otherwise, use normal calculation
    const calculated = calculateAssessmentResult(assessmentType, answers, questions, categories);
    
    // Ensure all values are valid numbers (fallback to 0 if NaN)
    return {
      ...calculated,
      totalScore: isNaN(calculated.totalScore) ? 0 : calculated.totalScore,
      maxTotalScore: isNaN(calculated.maxTotalScore) ? 0 : calculated.maxTotalScore,
      totalPercentage: isNaN(calculated.totalPercentage) ? 0 : Math.max(0, Math.min(100, calculated.totalPercentage)),
    };
  }, [assessmentType, answers, questions, categories, savedData]);

  // Set initial AI report if provided
  useEffect(() => {
    if (initialAIReport && !aiReport) {
      console.log('🔵 [AssessmentFullReport] Setting initial AI report from prop');
      setAiReport(initialAIReport);
    }
  }, [initialAIReport]);

  // Fetch AI report and assessment data (including access_code) when component mounts
  useEffect(() => {
    if (assessmentId) {
      // Load assessment data first (which may include ai_report)
      loadAssessmentData().then(() => {
        // Only load AI report separately if we don't have it yet
        if (!initialAIReport && !aiReport) {
          loadAIReport();
        }
      });
    }
  }, [assessmentId]);

  const loadAssessmentData = async () => {
    if (!assessmentId) return;
    
    try {
      // Use public endpoint if not authenticated, otherwise use authenticated endpoint
      const hasValidUser = user && typeof user === 'object' && 'id' in user && user.id;
      const isAuthenticated = !!hasValidUser;
      
      const getAssessmentFn = isAuthenticated && hasValidUser
        ? assessmentApi.getById 
        : assessmentApi.getByIdPublic;
      
      console.log('🔵 [AssessmentFullReport] Loading assessment data:', {
        assessmentId,
        isAuthenticated,
        usingPublicEndpoint: !isAuthenticated,
      });
      
      const response = await getAssessmentFn(assessmentId);
      if (response.success && response.data) {
        setAccessCode(response.data.access_code || null);
        
        // If ai_report is available in the assessment data, use it (always, even if initialAIReport was provided)
        if (response.data.ai_report && response.data.ai_report.trim().length > 0) {
          console.log('🔵 [AssessmentFullReport] Found ai_report in assessment data:', {
            length: response.data.ai_report.length,
            preview: response.data.ai_report.substring(0, 100),
          });
          setAiReport(response.data.ai_report);
          setIsLoadingAI(false);
        } else {
          console.log('🔵 [AssessmentFullReport] No ai_report in assessment data');
        }
      }
    } catch (error: any) {
      console.error('Error loading assessment data:', error);
    }
  };

  const loadAIReport = async () => {
    if (!assessmentId) return;
    
    // If we already have the AI report from initial data, don't fetch again
    if (initialAIReport) {
      setAiReport(initialAIReport);
      return;
    }
    
    // If ai_report is already set from loadAssessmentData, don't fetch again
    if (aiReport) {
      return;
    }
    
    setIsLoadingAI(true);
    try {
      // Try to get AI report from assessment data first (using public endpoint if needed)
      const hasValidUser = user && typeof user === 'object' && 'id' in user && user.id;
      const isAuthenticated = !!hasValidUser;
      
      const getAssessmentFn = isAuthenticated && hasValidUser
        ? assessmentApi.getById 
        : assessmentApi.getByIdPublic;
      
      const response = await getAssessmentFn(assessmentId);
      if (response.success && response.data && response.data.ai_report) {
        setAiReport(response.data.ai_report);
        setIsLoadingAI(false);
        return;
      }
      
      // Fallback: try dedicated AI report endpoint (if authenticated)
      if (isAuthenticated) {
        const aiResponse = await assessmentApi.getAIReport(assessmentId);
        if (aiResponse.success && aiResponse.data.report) {
          setAiReport(aiResponse.data.report);
        }
      }
    } catch (error: any) {
      // Report not found or not generated yet - this is OK
      console.log('AI report not available yet:', error.message);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handleGenerateAIReport = async () => {
    if (!assessmentId) {
      toast.error('ID da avaliação não encontrado');
      return;
    }

    setIsGeneratingAI(true);
    try {
      const response = await assessmentApi.generateAIReport(assessmentId);
      if (response.success && response.data.report) {
        setAiReport(response.data.report);
        toast.success(response.data.cached 
          ? 'Relatório carregado do cache' 
          : 'Relatório gerado com sucesso!');
      }
    } catch (error: any) {
      console.error('Error generating AI report:', error);
      toast.error(error.message || 'Erro ao gerar relatório por IA');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleCopyCode = async () => {
    if (!accessCode) {
      toast.error('Código não disponível');
      return;
    }

    try {
      await navigator.clipboard.writeText(accessCode);
      setCodeCopied(true);
      toast.success('Código copiado para a área de transferência!');
      setTimeout(() => setCodeCopied(false), 3000);
    } catch (error) {
      console.error('Error copying code:', error);
      toast.error('Erro ao copiar código');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-amber-100 mb-4">
              <Bot className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Relatório gerado por IA</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Resultados do Teste de {config.name}
            </h1>
            <p className="text-muted-foreground">{config.fullName}</p>
          </motion.div>

          {/* User Info Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.1 }} 
            className="bg-card border border-border rounded-3xl p-6 mb-6 shadow-soft"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradientClass} flex items-center justify-center`}>
                  <User className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-lg">{userData.name}</h3>
                  <p className="text-sm text-muted-foreground">{userData.age} anos</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> {formatDate()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {formatTime(timeSpent)}
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4" /> {answers.length} questões
                </span>
              </div>
            </div>
          </motion.div>

          {/* Main Risk Level Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.2 }} 
            className={`${results.riskBgColor} border rounded-3xl p-8 mb-6 text-center`}
          >
            <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full ${results.riskBgColor} border mb-4`}>
              {results.riskLevel === "Baixo" ? (
                <CheckCircle2 className={`w-6 h-6 ${results.riskColor}`} />
              ) : (
                <AlertTriangle className={`w-6 h-6 ${results.riskColor}`} />
              )}
              <span className={`text-xl font-bold ${results.riskColor}`}>
                Indicação {results.riskLevel}
              </span>
            </div>
            <p className="text-muted-foreground mb-2">
              {results.riskDescription}
            </p>
            <p className="text-sm text-muted-foreground">
              Pontuação: {isNaN(results.totalScore) ? 0 : results.totalScore} de {isNaN(results.maxTotalScore) ? 0 : results.maxTotalScore} ({isNaN(results.totalPercentage) ? 0 : Math.round(results.totalPercentage)}%)
            </p>
            <Progress value={isNaN(results.totalPercentage) ? 0 : Math.max(0, Math.min(100, results.totalPercentage))} className="h-3 mt-4 max-w-md mx-auto" />
          </motion.div>

          {/* Interpretation Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.25 }} 
            className="bg-card border border-border rounded-3xl p-6 mb-6 shadow-soft"
          >
            <h3 className="font-bold text-lg text-foreground mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" /> Interpretação dos Resultados
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {results.interpretation}
            </p>
            {results.specialNotes && results.specialNotes.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {results.specialNotes.map((note, idx) => (
                  <span 
                    key={idx}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${results.riskBgColor} ${results.riskColor}`}
                  >
                    <Lightbulb className="w-3 h-3" />
                    {note}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Category Scores */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.3 }} 
            className="bg-card border border-border rounded-3xl p-6 mb-6 shadow-soft"
          >
            <h3 className="font-bold text-lg text-foreground mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" /> Pontuação por Categoria
            </h3>
            <div className={`grid gap-6 ${
              results.categoryScores.length <= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'
            }`}>
              {results.categoryScores.map((cat, index) => (
                <motion.div 
                  key={cat.key} 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: 0.4 + index * 0.1 }} 
                  className={`${cat.bgColor} ${cat.borderColor} border rounded-2xl p-5`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`font-semibold ${cat.textColor} text-sm`}>{cat.label}</span>
                    <span className={`text-2xl font-bold ${cat.color}`}>
                      {Math.round(cat.percentage)}%
                    </span>
                  </div>
                  <Progress value={cat.percentage} className="h-2 mb-3" />
                  <p className="text-xs text-muted-foreground mb-1">
                    {cat.score} de {cat.maxScore} pontos
                  </p>
                  <p className={`text-xs ${cat.textColor} font-medium`}>
                    {cat.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Main Findings */}
          {results.mainFindings.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.45 }} 
              className="bg-card border border-border rounded-3xl p-6 mb-6 shadow-soft"
            >
              <h3 className="font-bold text-lg text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" /> Principais Achados
              </h3>
              <ul className="space-y-3">
                {results.mainFindings.map((finding, idx) => (
                  <li 
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-xl bg-muted/50"
                  >
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">{idx + 1}</span>
                    </div>
                    <p className="text-sm text-foreground">{finding}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Recommendations */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5 }} 
            className="bg-gradient-to-br from-primary/5 to-amber-50 border border-primary/10 rounded-3xl p-6 mb-6"
          >
            <h3 className="font-bold text-lg text-foreground mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" /> Recomendações Personalizadas
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              {results.recommendations.map((rec, idx) => (
                <div 
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl bg-white/60 backdrop-blur-sm border border-primary/10"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground">{rec}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* AI Detailed Analysis Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.55 }} 
            className="bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 border-2 border-violet-200 rounded-3xl p-6 mb-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-violet-200/30 to-transparent rounded-bl-full" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-200/20 to-transparent rounded-tr-full" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                    Análise Detalhada por Inteligência Artificial
                    <span className="px-2 py-0.5 text-xs font-medium bg-violet-100 text-violet-700 rounded-full">Beta</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">Interpretação personalizada baseada nas respostas fornecidas</p>
                </div>
              </div>

              {/* AI Analysis Content */}
              <div className="space-y-4">
                {isLoadingAI ? (
                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-violet-100 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-violet-600" />
                    <p className="text-sm text-muted-foreground">Carregando análise por IA...</p>
                  </div>
                ) : aiReport ? (
                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-violet-100">
                    <div className="prose prose-sm max-w-none text-foreground">
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {aiReport}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-violet-100 text-center">
                    <p className="text-sm text-muted-foreground mb-4">
                      O relatório detalhado por Inteligência Artificial ainda não foi gerado.
                    </p>
                    <Button
                      onClick={handleGenerateAIReport}
                      disabled={isGeneratingAI || !assessmentId}
                      className="gap-2 bg-gradient-to-r from-violet-500 to-indigo-600"
                    >
                      {isGeneratingAI ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Gerando relatório...
                        </>
                      ) : (
                        <>
                          <Bot className="w-4 h-4" />
                          Gerar Relatório por IA
                        </>
                      )}
                    </Button>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-violet-100">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4 text-emerald-600" />
                      Pontos Fortes Identificados
                    </h4>
                    <ul className="space-y-2">
                      {[
                        "Capacidade de engajamento em atividades de interesse",
                        "Resposta positiva a rotinas estruturadas",
                        "Potencial de desenvolvimento com suporte adequado"
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-violet-100">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Áreas de Atenção
                    </h4>
                    <ul className="space-y-2">
                      {results.categoryScores
                        .filter(cat => cat.percentage >= 50)
                        .slice(0, 3)
                        .map((cat, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <div className={`w-4 h-4 rounded-full flex-shrink-0 mt-0.5 ${
                              cat.percentage >= 70 ? 'bg-rose-500' : 'bg-amber-500'
                            }`} />
                            {cat.label}: {cat.description}
                          </li>
                        ))}
                      {results.categoryScores.filter(cat => cat.percentage >= 50).length === 0 && (
                        <li className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          Nenhuma área crítica identificada
                        </li>
                      )}
                    </ul>
                  </div>
                </div>

                <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-violet-100">
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    Orientações Personalizadas
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Considerando o perfil de {userData.name}, {userData.age} anos, e os resultados obtidos no teste de {config.name}, 
                    sugerimos as seguintes abordagens:
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { title: "Ambiente", desc: "Criar espaços organizados e com poucos estímulos distratores" },
                      { title: "Rotina", desc: "Estabelecer horários previsíveis para atividades principais" },
                      { title: "Comunicação", desc: "Usar instruções claras, curtas e objetivas" },
                      { title: "Reforço", desc: "Valorizar conquistas e progressos, mesmo pequenos" }
                    ].map((tip, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/50 border border-amber-100">
                        <div className="w-6 h-6 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-amber-700">{idx + 1}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{tip.title}</p>
                          <p className="text-xs text-muted-foreground">{tip.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-r from-violet-100/50 to-indigo-100/50 rounded-xl p-4 border border-violet-200/50">
                  <p className="text-xs text-violet-700 text-center flex items-center justify-center gap-2">
                    <Bot className="w-4 h-4" />
                    Esta análise foi gerada automaticamente com base nas respostas do questionário. 
                    Para uma avaliação completa, consulte um profissional especializado.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Registration CTA - Only show if user is not logged in */}
          {!user && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.55 }} 
              className="bg-gradient-to-br from-primary/10 via-amber-50 to-orange-50 border-2 border-primary/20 rounded-3xl p-8 mb-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-bl-full" />
              <div className="relative z-10">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    🎉 Você desbloqueou benefícios exclusivos!
                  </h3>
                  <p className="text-muted-foreground">
                    Cadastre-se gratuitamente para acessar recursos adicionais
                  </p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                  {[
                    { icon: History, label: "Histórico de Testes", desc: "Acompanhe evolução" },
                    { icon: Target, label: "Acompanhamento", desc: "Monitoramento contínuo" },
                    { icon: Gamepad2, label: "Jogos Terapêuticos", desc: "Atividades lúdicas" },
                    { icon: BookOpen, label: "Conteúdo Exclusivo", desc: "Materiais educativos" },
                    { icon: Mail, label: "Relatório por Email", desc: "Detalhes maiores via email", highlight: true },
                  ].map((item) => (
                    <div 
                      key={item.label} 
                      className={`bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center border ${
                        item.highlight 
                          ? 'border-emerald-300 dark:border-emerald-700 bg-gradient-to-br from-emerald-50/80 to-teal-50/80 dark:from-emerald-950/40 dark:to-teal-950/40 shadow-md' 
                          : 'border-primary/10'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2 ${
                        item.highlight 
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600' 
                          : 'bg-primary/10'
                      }`}>
                        <item.icon className={`w-5 h-5 ${
                          item.highlight ? 'text-white' : 'text-primary'
                        }`} />
                      </div>
                      <p className={`font-medium text-sm ${
                        item.highlight ? 'text-emerald-700 dark:text-emerald-300' : 'text-foreground'
                      }`}>
                        {item.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <Button 
                    variant="hero" 
                    size="xl" 
                    asChild 
                    className={`gap-3 bg-gradient-to-r ${gradientClass} shadow-xl hover:shadow-2xl`}
                  >
                    <Link to="/auth">
                      <Award className="w-5 h-5" />
                      Cadastre-se Grátis e Aproveite
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Email Report Card - Always show */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }} 
            className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/30 dark:to-cyan-950/30 border-2 border-emerald-300 dark:border-emerald-700 rounded-3xl p-8 mb-8 relative overflow-hidden shadow-xl"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-200/30 to-transparent rounded-bl-full" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-cyan-200/20 to-transparent rounded-tr-full" />
            <div className="relative z-10">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                  <Mail className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
                    📧 Relatório Completo por Email
                  </h3>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    Você receberá o relatório completo desta triagem diretamente no seu email! 
                    O documento incluirá todas as informações detalhadas, pontuações por categoria, 
                    análise por inteligência artificial e recomendações personalizadas.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-white/70 dark:bg-card/70 backdrop-blur-sm rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Relatório Completo</p>
                      <p className="text-xs text-muted-foreground">Todas as informações</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white/70 dark:bg-card/70 backdrop-blur-sm rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Análise por IA</p>
                      <p className="text-xs text-muted-foreground">Interpretação detalhada</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white/70 dark:bg-card/70 backdrop-blur-sm rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Envio Automático</p>
                      <p className="text-xs text-muted-foreground">Receba em minutos</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-emerald-100/50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200/50 dark:border-emerald-800/50">
                <p className="text-sm text-foreground flex items-start gap-2">
                  <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>Importante:</strong> O email será enviado automaticamente após a vinculação da triagem à sua conta. 
                    Verifique sua caixa de entrada e a pasta de spam caso não receba em alguns minutos.
                  </span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }} 
            className="flex flex-col sm:flex-row gap-4 justify-center mb-8"
          >
            <Button variant="outline" size="lg" className="gap-2">
              <Download className="w-4 h-4" /> Baixar PDF
            </Button>
            <Button variant="outline" size="lg" onClick={onRestart} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Refazer Teste
            </Button>
            <Button variant="glass" size="lg" asChild>
              <Link to="/" className="gap-2">
                Voltar ao Início
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </motion.div>

          {/* Access Code Section */}
          {accessCode && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.65 }} 
              className="mb-8"
            >
              <div className="bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/20 dark:to-indigo-950/20 border-2 border-violet-200 dark:border-violet-800 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">Código de Acesso</h3>
                    <p className="text-sm text-muted-foreground">
                      Guarde este código para consultar seu relatório a qualquer momento
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-background rounded-xl border-2 border-violet-200 dark:border-violet-800">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Seu código único:</p>
                    <p className="text-2xl font-bold font-mono text-violet-600 dark:text-violet-400">
                      {accessCode}
                    </p>
                  </div>
                  <Button
                    onClick={handleCopyCode}
                    size="lg"
                    className={`gap-2 ${
                      codeCopied 
                        ? 'bg-green-500 hover:bg-green-600' 
                        : 'bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700'
                    }`}
                  >
                    {codeCopied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copiar Código
                      </>
                    )}
                  </Button>
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2">
                    <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      Use este código na página <Link to="/avaliacao/consultar" className="font-semibold underline hover:no-underline">Consultar Triagem</Link> para acessar seu relatório completo a qualquer momento, sem precisar fazer login.
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Disclaimer */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.7 }} 
            className="bg-muted/50 rounded-2xl p-6 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-muted-foreground" />
              <span className="font-semibold text-foreground">Aviso Importante</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Este teste é uma ferramenta de triagem para {config.fullName} e não substitui uma avaliação profissional completa. 
              {results.totalPercentage >= 50 
                ? " Os resultados indicam que é recomendável buscar avaliação com um profissional especializado."
                : " Continue monitorando o desenvolvimento e busque orientação profissional se tiver dúvidas."
              }
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default AssessmentFullReport;
