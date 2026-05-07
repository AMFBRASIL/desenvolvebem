import { useMemo } from "react";
import { motion } from "framer-motion";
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
  ExternalLink
} from "lucide-react";
import { Link } from "react-router-dom";
import { UserData, Answer, tdahQuestions } from "@/pages/TesteTDAH";

interface TDAHResultProps {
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
}

const TDAHResult = ({ userData, answers, timeSpent, onRestart }: TDAHResultProps) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs}s`;
  };

  const results = useMemo(() => {
    // Calcular pontuação por categoria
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
        bgColor: "bg-blue-100",
        borderColor: "border-blue-300",
      },
      {
        category: "hiperatividade",
        label: "Hiperatividade",
        score: categories.hiperatividade.score,
        maxScore: categories.hiperatividade.count * 4,
        percentage: (categories.hiperatividade.score / (categories.hiperatividade.count * 4)) * 100,
        color: "text-orange-600",
        bgColor: "bg-orange-100",
        borderColor: "border-orange-300",
      },
      {
        category: "impulsividade",
        label: "Impulsividade",
        score: categories.impulsividade.score,
        maxScore: categories.impulsividade.count * 4,
        percentage: (categories.impulsividade.score / (categories.impulsividade.count * 4)) * 100,
        color: "text-rose-600",
        bgColor: "bg-rose-100",
        borderColor: "border-rose-300",
      },
    ];

    // Pontuação total
    const totalScore = answers.reduce((sum, a) => sum + a.value, 0);
    const maxTotalScore = tdahQuestions.length * 4;
    const totalPercentage = (totalScore / maxTotalScore) * 100;

    // Determinar nível de indicação
    let riskLevel: "baixo" | "moderado" | "elevado" | "alto";
    let riskColor: string;
    let riskBgColor: string;
    let riskIcon: typeof CheckCircle2;

    if (totalPercentage < 25) {
      riskLevel = "baixo";
      riskColor = "text-emerald-600";
      riskBgColor = "bg-emerald-100";
      riskIcon = CheckCircle2;
    } else if (totalPercentage < 50) {
      riskLevel = "moderado";
      riskColor = "text-amber-600";
      riskBgColor = "bg-amber-100";
      riskIcon = TrendingUp;
    } else if (totalPercentage < 75) {
      riskLevel = "elevado";
      riskColor = "text-orange-600";
      riskBgColor = "bg-orange-100";
      riskIcon = AlertTriangle;
    } else {
      riskLevel = "alto";
      riskColor = "text-rose-600";
      riskBgColor = "bg-rose-100";
      riskIcon = AlertTriangle;
    }

    // Determinar tipo predominante
    const desatencaoHigh = scoreResults[0].percentage >= 50;
    const hiperatividadeHigh = scoreResults[1].percentage >= 50 || scoreResults[2].percentage >= 50;
    
    let type: string;
    if (desatencaoHigh && hiperatividadeHigh) {
      type = "Tipo Combinado";
    } else if (desatencaoHigh) {
      type = "Tipo Predominantemente Desatento";
    } else if (hiperatividadeHigh) {
      type = "Tipo Predominantemente Hiperativo-Impulsivo";
    } else {
      type = "Sem indicação predominante";
    }

    return {
      scoreResults,
      totalScore,
      maxTotalScore,
      totalPercentage,
      riskLevel,
      riskColor,
      riskBgColor,
      riskIcon,
      type,
    };
  }, [answers]);

  const recommendations = useMemo(() => {
    const recs = [];
    
    if (results.totalPercentage >= 50) {
      recs.push({
        icon: User,
        title: "Consulte um especialista",
        description: "Recomendamos buscar avaliação com neurologista ou psiquiatra especializado em TDAH.",
      });
    }
    
    if (results.scoreResults[0].percentage >= 50) {
      recs.push({
        icon: Target,
        title: "Organize seu ambiente",
        description: "Utilize agendas, lembretes e minimize distrações no trabalho e estudo.",
      });
    }
    
    if (results.scoreResults[1].percentage >= 50 || results.scoreResults[2].percentage >= 50) {
      recs.push({
        icon: Zap,
        title: "Pratique atividades físicas",
        description: "Exercícios regulares ajudam a canalizar a energia e reduzir a inquietação.",
      });
    }

    recs.push({
      icon: Brain,
      title: "Técnicas de mindfulness",
      description: "Práticas de meditação podem ajudar a melhorar o foco e controle de impulsos.",
    });

    return recs;
  }, [results]);

  const RiskIcon = results.riskIcon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="py-12"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-glow">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Resultado da Triagem
            </h1>
            <p className="text-muted-foreground">
              Análise completa baseada nas suas respostas
            </p>
          </motion.div>

          {/* User Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl p-6 mb-6 flex flex-wrap gap-6 justify-center"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Nome</p>
                <p className="font-semibold text-foreground">{userData.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Idade</p>
                <p className="font-semibold text-foreground">{userData.age} anos</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tempo</p>
                <p className="font-semibold text-foreground">{formatTime(timeSpent)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Questões</p>
                <p className="font-semibold text-foreground">{answers.length} respondidas</p>
              </div>
            </div>
          </motion.div>

          {/* Main Result Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft"
          >
            <div className="text-center mb-8">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${results.riskBgColor} mb-4`}>
                <RiskIcon className={`w-5 h-5 ${results.riskColor}`} />
                <span className={`font-semibold ${results.riskColor} capitalize`}>
                  Indicação {results.riskLevel}a de TDAH
                </span>
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {results.type}
              </h2>
              <p className="text-muted-foreground">
                Pontuação: {results.totalScore} de {results.maxTotalScore} pontos ({Math.round(results.totalPercentage)}%)
              </p>
            </div>

            {/* Category Scores */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {results.scoreResults.map((result, index) => (
                <motion.div
                  key={result.category}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className={`${result.bgColor} border ${result.borderColor} rounded-2xl p-5`}
                >
                  <h3 className={`font-semibold ${result.color} mb-3`}>
                    {result.label}
                  </h3>
                  <div className="mb-2">
                    <Progress 
                      value={result.percentage} 
                      className="h-3"
                    />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className={result.color}>
                      {result.score}/{result.maxScore} pts
                    </span>
                    <span className={`font-semibold ${result.color}`}>
                      {Math.round(result.percentage)}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Visual Chart */}
            <div className="bg-muted/30 rounded-2xl p-6 mb-6">
              <h3 className="font-semibold text-foreground mb-4 text-center">
                Distribuição das Pontuações
              </h3>
              <div className="flex items-end justify-center gap-8 h-40">
                {results.scoreResults.map((result) => (
                  <div key={result.category} className="flex flex-col items-center gap-2">
                    <div className="relative w-16 bg-muted rounded-t-lg overflow-hidden" style={{ height: "120px" }}>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${result.percentage}%` }}
                        transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                        className={`absolute bottom-0 w-full ${result.bgColor} border-t-4 ${result.borderColor}`}
                      />
                    </div>
                    <span className={`text-xs font-medium ${result.color}`}>
                      {result.label.slice(0, 3).toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <strong>Importante:</strong> Este teste é uma ferramenta de triagem e não substitui 
                avaliação profissional. Para um diagnóstico preciso, consulte um especialista em saúde mental.
              </div>
            </div>
          </motion.div>

          {/* Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft"
          >
            <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Recomendações Personalizadas
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {recommendations.map((rec, index) => (
                <motion.div
                  key={rec.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <rec.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">
                      {rec.title}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {rec.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button variant="outline" size="lg" className="gap-2">
              <Download className="w-4 h-4" />
              Baixar Relatório PDF
            </Button>
            <Button
              variant="hero"
              size="lg"
              onClick={onRestart}
              className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500"
            >
              <RefreshCw className="w-4 h-4" />
              Refazer Teste
            </Button>
            <Button variant="glass" size="lg" asChild>
              <Link to="/" className="gap-2">
                Voltar ao Início
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </motion.div>

          {/* Security Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-10 text-center"
          >
            <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
              <Shield className="w-4 h-4" />
              <span>Resultado gerado de forma segura e confidencial</span>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default TDAHResult;
