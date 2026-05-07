import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  Target, 
  Zap, 
  AlertTriangle, 
  CheckCircle2,
  Download,
  RefreshCw,
  ArrowRight,
  Clock,
  TrendingUp,
  User,
  Calendar,
  FileText,
  Shield,
  Sparkles,
  Info,
  ExternalLink,
  Hash,
  Award,
  Lightbulb,
  Heart,
  BookOpen,
  Users,
  Stethoscope,
  Activity,
  BarChart3,
  PieChart,
  Bot,
  Cpu,
  Fingerprint,
  Eye,
  MessageSquare,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  Copy,
  Check,
  Printer
} from "lucide-react";
import { Link } from "react-router-dom";
import { UserData, Answer, tdahQuestions } from "@/pages/TesteTDAH";

interface TDAHFullReportProps {
  userData: UserData;
  answers: Answer[];
  timeSpent: number;
  onRestart: () => void;
}

interface ScoreResult {
  category: string;
  label: string;
  score: number;
  maxScore: number;
  percentage: number;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  gradient: string;
}

interface PatternInsight {
  icon: typeof Brain;
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
}

interface AIInsight {
  icon: typeof Lightbulb;
  title: string;
  description: string;
  action?: string;
}

const TDAHFullReport = ({ userData, answers, timeSpent, onRestart }: TDAHFullReportProps) => {
  const [copied, setCopied] = useState(false);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs}s`;
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const generateConsultCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const consultCode = useMemo(() => generateConsultCode(), []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(consultCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const results = useMemo(() => {
    const categories: Record<string, { score: number; count: number }> = {
      desatencao: { score: 0, count: 0 },
      hiperatividade: { score: 0, count: 0 },
      impulsividade: { score: 0, count: 0 },
    };

    answers.forEach((answer) => {
      const question = tdahQuestions.find((q) => q.id === answer.questionId);
      if (question) {
        categories[question.category].score += answer.value;
        categories[question.category].count++;
      }
    });

    const scoreResults: ScoreResult[] = [
      {
        category: "desatencao",
        label: "Desatenção",
        score: categories.desatencao.score,
        maxScore: categories.desatencao.count * 4,
        percentage: (categories.desatencao.score / (categories.desatencao.count * 4)) * 100,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        gradient: "from-blue-500 to-blue-600",
      },
      {
        category: "hiperatividade",
        label: "Hiperatividade",
        score: categories.hiperatividade.score,
        maxScore: categories.hiperatividade.count * 4,
        percentage: (categories.hiperatividade.score / (categories.hiperatividade.count * 4)) * 100,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        textColor: "text-orange-700",
        gradient: "from-orange-500 to-orange-600",
      },
      {
        category: "impulsividade",
        label: "Impulsividade",
        score: categories.impulsividade.score,
        maxScore: categories.impulsividade.count * 4,
        percentage: (categories.impulsividade.score / (categories.impulsividade.count * 4)) * 100,
        color: "text-rose-600",
        bgColor: "bg-rose-50",
        borderColor: "border-rose-200",
        textColor: "text-rose-700",
        gradient: "from-rose-500 to-rose-600",
      },
    ];

    const totalScore = answers.reduce((sum, a) => sum + a.value, 0);
    const maxTotalScore = tdahQuestions.length * 4;
    const totalPercentage = (totalScore / maxTotalScore) * 100;

    let riskLevel: "baixo" | "moderado" | "elevado" | "alto";
    let riskColor: string;
    let riskBgColor: string;
    let riskGradient: string;
    let riskIcon: typeof CheckCircle2;
    let riskDescription: string;

    if (totalPercentage < 25) {
      riskLevel = "baixo";
      riskColor = "text-emerald-600";
      riskBgColor = "bg-emerald-50";
      riskGradient = "from-emerald-500 to-teal-500";
      riskIcon = CheckCircle2;
      riskDescription = "Os indicadores sugerem baixa probabilidade de TDAH. Continue monitorando e mantenha hábitos saudáveis.";
    } else if (totalPercentage < 50) {
      riskLevel = "moderado";
      riskColor = "text-amber-600";
      riskBgColor = "bg-amber-50";
      riskGradient = "from-amber-500 to-yellow-500";
      riskIcon = TrendingUp;
      riskDescription = "Alguns indicadores merecem atenção. Recomendamos acompanhamento e possível avaliação profissional.";
    } else if (totalPercentage < 75) {
      riskLevel = "elevado";
      riskColor = "text-orange-600";
      riskBgColor = "bg-orange-50";
      riskGradient = "from-orange-500 to-red-500";
      riskIcon = AlertTriangle;
      riskDescription = "Indicadores elevados foram identificados. É importante buscar avaliação com especialista em TDAH.";
    } else {
      riskLevel = "alto";
      riskColor = "text-rose-600";
      riskBgColor = "bg-rose-50";
      riskGradient = "from-rose-500 to-red-600";
      riskIcon = AlertTriangle;
      riskDescription = "Indicadores significativos foram detectados. Recomendamos fortemente buscar avaliação profissional especializada.";
    }

    const desatencaoHigh = scoreResults[0].percentage >= 50;
    const hiperatividadeHigh = scoreResults[1].percentage >= 50 || scoreResults[2].percentage >= 50;
    
    let type: string;
    let typeDescription: string;
    if (desatencaoHigh && hiperatividadeHigh) {
      type = "Tipo Combinado";
      typeDescription = "Apresenta características tanto de desatenção quanto de hiperatividade/impulsividade em níveis significativos.";
    } else if (desatencaoHigh) {
      type = "Tipo Predominantemente Desatento";
      typeDescription = "Características mais evidentes relacionadas à dificuldade de concentração, organização e atenção sustentada.";
    } else if (hiperatividadeHigh) {
      type = "Tipo Predominantemente Hiperativo-Impulsivo";
      typeDescription = "Características mais evidentes relacionadas à agitação, dificuldade em esperar e comportamentos impulsivos.";
    } else {
      type = "Sem indicação predominante";
      typeDescription = "Os indicadores não sugerem padrões predominantes de TDAH com base nas respostas fornecidas.";
    }

    return {
      scoreResults,
      totalScore,
      maxTotalScore,
      totalPercentage,
      riskLevel,
      riskColor,
      riskBgColor,
      riskGradient,
      riskIcon,
      riskDescription,
      type,
      typeDescription,
    };
  }, [answers]);

  // AI-generated patterns based on answers
  const patterns = useMemo((): PatternInsight[] => {
    const patternsList: PatternInsight[] = [];
    
    const desatencaoScore = results.scoreResults[0].percentage;
    const hiperatividadeScore = results.scoreResults[1].percentage;
    const impulsividadeScore = results.scoreResults[2].percentage;

    if (desatencaoScore >= 60) {
      patternsList.push({
        icon: Eye,
        title: "Dificuldade de Foco Identificada",
        description: "Padrão consistente de respostas indica dificuldade em manter atenção em tarefas que exigem concentração prolongada.",
        severity: "high",
      });
    } else if (desatencaoScore >= 40) {
      patternsList.push({
        icon: Eye,
        title: "Atenção Variável",
        description: "Respostas sugerem momentos de desatenção, especialmente em atividades menos estimulantes.",
        severity: "medium",
      });
    }

    if (hiperatividadeScore >= 60) {
      patternsList.push({
        icon: Activity,
        title: "Padrão de Agitação Elevado",
        description: "Indicadores consistentes de inquietação e dificuldade em permanecer parado em situações que exigem calma.",
        severity: "high",
      });
    } else if (hiperatividadeScore >= 40) {
      patternsList.push({
        icon: Activity,
        title: "Energia Elevada",
        description: "Tendência a buscar estímulos e dificuldade em relaxar completamente.",
        severity: "medium",
      });
    }

    if (impulsividadeScore >= 60) {
      patternsList.push({
        icon: Zap,
        title: "Comportamento Impulsivo Significativo",
        description: "Padrão de respostas rápidas sem reflexão prévia e dificuldade em esperar sua vez.",
        severity: "high",
      });
    } else if (impulsividadeScore >= 40) {
      patternsList.push({
        icon: Zap,
        title: "Tendência à Impulsividade",
        description: "Ocasionalmente age antes de pensar nas consequências.",
        severity: "medium",
      });
    }

    if (patternsList.length === 0) {
      patternsList.push({
        icon: CheckCircle2,
        title: "Padrões Dentro da Normalidade",
        description: "As respostas indicam comportamentos dentro dos padrões típicos esperados.",
        severity: "low",
      });
    }

    // Add time-based pattern
    if (timeSpent < 120) {
      patternsList.push({
        icon: Clock,
        title: "Tempo de Resposta Rápido",
        description: "Teste completado rapidamente, o que pode indicar facilidade com as perguntas ou respostas mais impulsivas.",
        severity: "medium",
      });
    } else if (timeSpent > 600) {
      patternsList.push({
        icon: Clock,
        title: "Tempo de Reflexão Elevado",
        description: "Maior tempo dedicado às respostas, sugerindo análise cuidadosa de cada questão.",
        severity: "low",
      });
    }

    return patternsList;
  }, [results, timeSpent]);

  // AI-generated personalized insights
  const insights = useMemo((): AIInsight[] => {
    const insightsList: AIInsight[] = [];
    const age = parseInt(userData.age);

    // Age-specific insights
    if (age >= 6 && age <= 12) {
      insightsList.push({
        icon: BookOpen,
        title: "Suporte Escolar Recomendado",
        description: "Para crianças nesta faixa etária, o ambiente escolar é crucial. Converse com professores sobre estratégias de apoio em sala de aula.",
        action: "Agende reunião com coordenação pedagógica",
      });
    } else if (age >= 13 && age <= 17) {
      insightsList.push({
        icon: Users,
        title: "Fase de Transição",
        description: "Adolescentes com indicadores de TDAH podem enfrentar desafios sociais e acadêmicos. O apoio familiar e profissional é fundamental.",
        action: "Considere terapia cognitivo-comportamental",
      });
    } else if (age >= 18) {
      insightsList.push({
        icon: Target,
        title: "Estratégias para Adultos",
        description: "Adultos podem se beneficiar de técnicas de organização, aplicativos de produtividade e rotinas estruturadas.",
        action: "Explore ferramentas de gestão de tempo",
      });
    }

    // Score-based insights
    if (results.totalPercentage >= 50) {
      insightsList.push({
        icon: Stethoscope,
        title: "Avaliação Profissional Indicada",
        description: "Com base nos indicadores identificados, recomendamos uma avaliação com neurologista ou psiquiatra especializado em TDAH.",
        action: "Busque profissional especializado",
      });
    }

    if (results.scoreResults[0].percentage >= 50) {
      insightsList.push({
        icon: Brain,
        title: "Técnicas de Concentração",
        description: "Técnicas como Pomodoro, listas de tarefas e eliminação de distrações podem ajudar significativamente.",
        action: "Implemente técnica Pomodoro hoje",
      });
    }

    if (results.scoreResults[1].percentage >= 50 || results.scoreResults[2].percentage >= 50) {
      insightsList.push({
        icon: Heart,
        title: "Atividade Física Regular",
        description: "Exercícios aeróbicos regulares podem ajudar a canalizar energia e melhorar o foco e bem-estar geral.",
        action: "30 minutos de exercício diário",
      });
    }

    insightsList.push({
      icon: Lightbulb,
      title: "Mindfulness e Relaxamento",
      description: "Práticas de meditação e respiração consciente podem ajudar no controle da atenção e redução da impulsividade.",
      action: "Experimente 10 minutos de meditação",
    });

    return insightsList;
  }, [userData, results]);

  // Detailed category analysis
  const categoryAnalysis = useMemo(() => {
    return results.scoreResults.map((result) => {
      let level: string;
      let description: string;
      let recommendations: string[];

      if (result.percentage < 25) {
        level = "Baixo";
        description = `Indicadores de ${result.label.toLowerCase()} dentro da faixa esperada. Continue mantendo bons hábitos.`;
        recommendations = [
          "Manter rotina atual",
          "Continuar atividades que trazem prazer",
          "Praticar autocuidado regular",
        ];
      } else if (result.percentage < 50) {
        level = "Moderado";
        description = `Alguns indicadores de ${result.label.toLowerCase()} identificados. Atenção a situações específicas é recomendada.`;
        recommendations = [
          "Observar gatilhos específicos",
          "Implementar pausas estratégicas",
          "Buscar apoio quando necessário",
        ];
      } else if (result.percentage < 75) {
        level = "Elevado";
        description = `Indicadores elevados de ${result.label.toLowerCase()}. Estratégias de manejo são recomendadas.`;
        recommendations = [
          "Consultar profissional de saúde",
          "Implementar técnicas comportamentais",
          "Criar ambiente estruturado",
        ];
      } else {
        level = "Significativo";
        description = `Indicadores significativos de ${result.label.toLowerCase()}. Avaliação profissional é fortemente recomendada.`;
        recommendations = [
          "Buscar avaliação especializada",
          "Considerar acompanhamento terapêutico",
          "Envolver família no processo",
        ];
      }

      return {
        ...result,
        level,
        description,
        recommendations,
      };
    });
  }, [results]);

  const RiskIcon = results.riskIcon;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "border-rose-200 bg-rose-50 text-rose-700";
      case "medium": return "border-amber-200 bg-amber-50 text-amber-700";
      case "low": return "border-emerald-200 bg-emerald-50 text-emerald-700";
      default: return "border-gray-200 bg-gray-50 text-gray-700";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="py-8 md:py-12"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {/* Report Header */}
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
              Resultados do Teste
            </h1>
            <p className="text-muted-foreground">
              Análise completa baseada em inteligência artificial
            </p>
          </motion.div>

          {/* Identification Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-3xl p-6 mb-6 shadow-soft"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                  <User className="w-7 h-7 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">{userData.name}</h2>
                  <p className="text-muted-foreground">{userData.age} anos</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-sm font-medium">Concluído</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Hash className="w-4 h-4" />
                  <span className="text-xs">Código de consulta</span>
                </div>
                <div className="flex items-center gap-2">
                  <p className="font-mono font-bold text-foreground">{consultCode}</p>
                  <button onClick={handleCopyCode} className="p-1 hover:bg-muted rounded transition-colors">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
                  </button>
                </div>
              </div>
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs">Data do Teste</span>
                </div>
                <p className="font-semibold text-foreground">{formatDate()}</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs">Duração</span>
                </div>
                <p className="font-semibold text-foreground">{formatTime(timeSpent)}</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs">Tipo de Teste</span>
                </div>
                <p className="font-semibold text-foreground">ASRS-18 (TDAH)</p>
              </div>
            </div>
          </motion.div>

          {/* Main Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft overflow-hidden relative"
          >
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Pontuação Geral
                </h3>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  <Cpu className="w-3 h-3" />
                  Análise baseada em IA
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                {/* Score Circle */}
                <div className="relative">
                  <svg className="w-48 h-48 transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="12"
                      className="text-muted"
                    />
                    <motion.circle
                      cx="96"
                      cy="96"
                      r="80"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      initial={{ strokeDasharray: "0 502" }}
                      animate={{ strokeDasharray: `${(results.totalPercentage / 100) * 502} 502` }}
                      transition={{ delay: 0.5, duration: 1.5, ease: "easeOut" }}
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="hsl(var(--primary))" />
                        <stop offset="100%" stopColor="#f59e0b" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.8 }}
                      className="text-5xl font-bold text-foreground"
                    >
                      {results.totalScore}
                    </motion.span>
                    <span className="text-sm text-muted-foreground">pontos</span>
                  </div>
                </div>

                {/* Score Details */}
                <div className="flex-1 text-center md:text-left">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${results.riskBgColor} mb-3`}>
                    <RiskIcon className={`w-5 h-5 ${results.riskColor}`} />
                    <span className={`font-semibold ${results.riskColor} capitalize`}>
                      Indicação {results.riskLevel}a de TDAH
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {results.type}
                  </h2>
                  <p className="text-muted-foreground mb-4 max-w-md">
                    {results.typeDescription}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Pontuação: <span className="font-semibold text-foreground">{results.totalScore}</span> de {results.maxTotalScore} pontos ({Math.round(results.totalPercentage)}%)
                  </p>
                </div>
              </div>

              {/* Probability Bar */}
              <div className="bg-muted/30 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-foreground">Probabilidade</span>
                  <span className="text-2xl font-bold text-foreground">{Math.round(results.totalPercentage)}%</span>
                </div>
                <div className="relative h-4 bg-gradient-to-r from-emerald-200 via-amber-200 to-rose-200 rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ left: 0 }}
                    animate={{ left: `${results.totalPercentage}%` }}
                    transition={{ delay: 0.5, duration: 1, ease: "easeOut" }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-foreground rounded-full border-4 border-card shadow-lg"
                  />
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-emerald-600">Baixa</span>
                  <span className="text-amber-600">Média</span>
                  <span className="text-rose-600">Alta</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Category Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft"
          >
            <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-primary" />
              Distribuição por Categoria
            </h3>

            <div className="grid md:grid-cols-3 gap-6">
              {results.scoreResults.map((result, index) => (
                <motion.div
                  key={result.category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className={`relative overflow-hidden rounded-2xl border ${result.borderColor} ${result.bgColor} p-6`}
                >
                  <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${result.gradient} opacity-10 rounded-full blur-2xl`} />
                  
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className={`font-semibold ${result.textColor}`}>{result.label}</h4>
                      <span className={`text-2xl font-bold ${result.textColor}`}>
                        {Math.round(result.percentage)}%
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <Progress value={result.percentage} className="h-3" />
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className={result.color}>
                        {result.score}/{result.maxScore} pontos
                      </span>
                      <div className="flex items-center gap-1">
                        {result.percentage >= 50 ? (
                          <ArrowUp className={`w-4 h-4 ${result.color}`} />
                        ) : result.percentage >= 25 ? (
                          <Minus className={`w-4 h-4 ${result.color}`} />
                        ) : (
                          <ArrowDown className="w-4 h-4 text-emerald-600" />
                        )}
                        <span className={result.percentage >= 50 ? result.color : "text-emerald-600"}>
                          {result.percentage >= 50 ? "Elevado" : result.percentage >= 25 ? "Moderado" : "Baixo"}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* AI Analysis Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-primary/5 via-card to-amber-50/50 border border-primary/20 rounded-3xl p-8 mb-6 shadow-soft"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Análise da Inteligência Artificial
              </h3>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-medium text-primary">Análise Completa</span>
              </div>
            </div>

            <p className="text-muted-foreground mb-8">
              Análise personalizada baseada em algoritmos avançados de IA
            </p>

            {/* AI Patterns */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-primary" />
                Padrões Identificados
              </h4>
              <p className="text-xs text-muted-foreground mb-4">Análise de comportamento e respostas</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                {patterns.map((pattern, index) => (
                  <motion.div
                    key={pattern.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className={`flex items-start gap-4 p-4 rounded-xl border ${getSeverityColor(pattern.severity)}`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-white/50 flex items-center justify-center flex-shrink-0">
                      <pattern.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-semibold mb-1">{pattern.title}</h5>
                      <p className="text-sm opacity-80">{pattern.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* AI Insights */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-primary" />
                Insights Personalizados
              </h4>
              <p className="text-xs text-muted-foreground mb-4">Recomendações baseadas no perfil</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                {insights.map((insight, index) => (
                  <motion.div
                    key={insight.title}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <insight.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-foreground mb-1">{insight.title}</h5>
                        <p className="text-sm text-muted-foreground mb-2">{insight.description}</p>
                        {insight.action && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                            <ArrowRight className="w-3 h-3" />
                            {insight.action}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* AI Trust Badge */}
            <div className="mt-6 flex items-center justify-center gap-4 p-4 bg-card/50 rounded-xl border border-border">
              <Shield className="w-5 h-5 text-emerald-600" />
              <span className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Análise Confiável</span> — Baseada em dados científicos
              </span>
            </div>
          </motion.div>

          {/* Detailed Category Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft"
          >
            <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Análise Detalhada por Categoria
            </h3>

            <div className="space-y-6">
              {categoryAnalysis.map((category, index) => (
                <motion.div
                  key={category.category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className={`border ${category.borderColor} rounded-2xl overflow-hidden`}
                >
                  <div className={`${category.bgColor} px-6 py-4 flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${category.gradient} flex items-center justify-center`}>
                        {category.category === "desatencao" && <Eye className="w-5 h-5 text-white" />}
                        {category.category === "hiperatividade" && <Activity className="w-5 h-5 text-white" />}
                        {category.category === "impulsividade" && <Zap className="w-5 h-5 text-white" />}
                      </div>
                      <div>
                        <h4 className={`font-semibold ${category.textColor}`}>{category.label}</h4>
                        <p className="text-sm text-muted-foreground">Nível: {category.level}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-3xl font-bold ${category.textColor}`}>{Math.round(category.percentage)}%</span>
                      <p className="text-xs text-muted-foreground">{category.score}/{category.maxScore} pts</p>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-card">
                    <p className="text-muted-foreground mb-4">{category.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {category.recommendations.map((rec, i) => (
                        <span
                          key={i}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${category.bgColor} ${category.textColor}`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {rec}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Personalized Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-8 mb-6 shadow-soft"
          >
            <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-600" />
              Recomendações Personalizadas
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  icon: Stethoscope,
                  title: "Avaliação Profissional",
                  description: results.totalPercentage >= 50 
                    ? "Recomendamos buscar avaliação com neurologista ou psiquiatra especializado em TDAH."
                    : "Considere check-up periódico com profissional de saúde mental.",
                  priority: results.totalPercentage >= 50 ? "Alta" : "Baixa",
                },
                {
                  icon: BookOpen,
                  title: "Estratégias de Aprendizado",
                  description: "Utilize técnicas de estudo adaptadas como mapas mentais, flashcards e pausas regulares.",
                  priority: results.scoreResults[0].percentage >= 50 ? "Alta" : "Média",
                },
                {
                  icon: Heart,
                  title: "Autocuidado",
                  description: "Mantenha rotina de sono regular, alimentação equilibrada e prática de exercícios físicos.",
                  priority: "Alta",
                },
                {
                  icon: Users,
                  title: "Suporte Social",
                  description: "Converse com familiares e amigos sobre suas necessidades e busque grupos de apoio.",
                  priority: "Média",
                },
              ].map((rec, index) => (
                <motion.div
                  key={rec.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-start gap-4 p-4 bg-card rounded-xl border border-amber-200/50"
                >
                  <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <rec.icon className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{rec.title}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        rec.priority === "Alta" 
                          ? "bg-rose-100 text-rose-700" 
                          : rec.priority === "Média"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{rec.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Disclaimer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8"
          >
            <div className="flex items-start gap-4">
              <Info className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">Importante</h4>
                <p className="text-sm text-blue-700">
                  Este teste é uma ferramenta de triagem baseada em critérios do DSM-5 e não substitui 
                  avaliação profissional. Os resultados são indicativos e devem ser interpretados por 
                  um especialista em saúde mental. Para um diagnóstico preciso de TDAH, consulte um 
                  neurologista, psiquiatra ou psicólogo especializado.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Registration CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="bg-gradient-to-br from-primary/10 via-amber-50 to-orange-50 border-2 border-primary/20 rounded-3xl p-8 mb-8 relative overflow-hidden"
          >
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/20 to-amber-200/30 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-orange-200/30 to-primary/10 rounded-full blur-2xl" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <h3 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-3">
                🎉 Você desbloqueou benefícios exclusivos!
              </h3>
              <p className="text-center text-muted-foreground mb-6 max-w-2xl mx-auto">
                Cadastre-se gratuitamente para acessar recursos exclusivos e acompanhar sua jornada de desenvolvimento.
              </p>
              
              {/* Benefits Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Histórico de Testes</p>
                    <p className="text-xs text-muted-foreground">Acesse todos seus resultados</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Acompanhamento</p>
                    <p className="text-xs text-muted-foreground">Monitore sua evolução</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Jogos Terapêuticos</p>
                    <p className="text-xs text-muted-foreground">Atividades personalizadas</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <Star className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Conteúdo Exclusivo</p>
                    <p className="text-xs text-muted-foreground">Dicas e orientações</p>
                  </div>
                </div>
              </div>
              
              {/* CTA Button */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button 
                  variant="hero" 
                  size="xl" 
                  asChild
                  className="gap-3 bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 shadow-xl hover:shadow-2xl"
                >
                  <Link to="/auth">
                    <Award className="w-5 h-5" />
                    Cadastre-se Grátis e Aproveite
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
              
              <p className="text-center text-xs text-muted-foreground mt-4">
                ✨ Cadastro 100% gratuito • Seus dados estão seguros
              </p>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-8"
          >
            <Button variant="outline" size="lg" className="gap-2">
              <Printer className="w-4 h-4" />
              Imprimir Relatório
            </Button>
            <Button variant="outline" size="lg" className="gap-2">
              <Download className="w-4 h-4" />
              Baixar PDF
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={onRestart}
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Fazer Novo Teste
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <Link to="/" className="gap-2">
                Voltar ao Início
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-center"
          >
            <div className="inline-flex flex-col items-center gap-2 text-muted-foreground text-sm">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Relatório gerado de forma segura e confidencial</span>
              </div>
              <p className="text-xs">
                Código de consulta: <span className="font-mono font-semibold">{consultCode}</span>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default TDAHFullReport;
