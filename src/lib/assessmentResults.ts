// Assessment-specific result calculation logic

import { Answer, Question, CategoryConfig } from "@/types/assessment";

export interface CategoryScore {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  percentage: number;
  level: "low" | "moderate" | "elevated" | "high";
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  gradient: string;
  description: string;
}

export interface AssessmentResult {
  categoryScores: CategoryScore[];
  totalScore: number;
  maxTotalScore: number;
  totalPercentage: number;
  riskLevel: string;
  riskColor: string;
  riskBgColor: string;
  riskDescription: string;
  mainFindings: string[];
  recommendations: string[];
  interpretation: string;
  specialNotes?: string[];
}

// Calculate risk level from percentage
const getRiskLevel = (percentage: number): { level: "low" | "moderate" | "elevated" | "high"; label: string; color: string; bgColor: string } => {
  if (percentage < 25) return { level: "low", label: "Baixo", color: "text-emerald-600", bgColor: "bg-emerald-50" };
  if (percentage < 50) return { level: "moderate", label: "Moderado", color: "text-amber-600", bgColor: "bg-amber-50" };
  if (percentage < 75) return { level: "elevated", label: "Elevado", color: "text-orange-600", bgColor: "bg-orange-50" };
  return { level: "high", label: "Alto", color: "text-rose-600", bgColor: "bg-rose-50" };
};

// ====== TDAH-specific calculations ======
export const calculateTDAHResult = (
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  const categoryScores: Record<string, { score: number; count: number }> = {};
  categories.forEach(cat => { categoryScores[cat.key] = { score: 0, count: 0 }; });

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && categoryScores[question.category]) {
      categoryScores[question.category].score += answer.value;
      categoryScores[question.category].count++;
    }
  });

  const scoreResults: CategoryScore[] = categories.map(cat => {
    const score = categoryScores[cat.key].score;
    const maxScore = categoryScores[cat.key].count * 4;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const risk = getRiskLevel(percentage);
    
    const descriptions: Record<string, Record<string, string>> = {
      desatencao: {
        low: "Capacidade de atenção e foco dentro do esperado.",
        moderate: "Algumas dificuldades de atenção que merecem observação.",
        elevated: "Padrões significativos de desatenção identificados.",
        high: "Indicadores importantes de dificuldade de atenção.",
      },
      hiperatividade: {
        low: "Nível de atividade adequado para a idade.",
        moderate: "Alguns sinais de agitação que podem ser acompanhados.",
        elevated: "Padrões de hiperatividade que impactam atividades diárias.",
        high: "Hiperatividade significativa requer atenção profissional.",
      },
      impulsividade: {
        low: "Bom controle de impulsos para a faixa etária.",
        moderate: "Ocasionalmente age sem pensar nas consequências.",
        elevated: "Dificuldade consistente no controle de impulsos.",
        high: "Impulsividade significativa impactando comportamento.",
      },
    };

    return {
      key: cat.key,
      label: cat.label,
      score,
      maxScore,
      percentage,
      level: risk.level,
      color: cat.color,
      bgColor: cat.bgColor,
      borderColor: cat.borderColor,
      textColor: cat.textColor,
      gradient: cat.gradient,
      description: descriptions[cat.key]?.[risk.level] || "Avaliação em andamento.",
    };
  });

  const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const maxTotalScore = questions.length > 0 ? questions.length * 4 : 0;
  const totalPercentage = maxTotalScore > 0 ? Math.max(0, Math.min(100, (totalScore / maxTotalScore) * 100)) : 0;
  const risk = getRiskLevel(isNaN(totalPercentage) ? 0 : totalPercentage);

  // Determine predominant type
  const desatencaoScore = scoreResults.find(s => s.key === "desatencao");
  const hiperatividadeScore = scoreResults.find(s => s.key === "hiperatividade");
  const impulsividadeScore = scoreResults.find(s => s.key === "impulsividade");

  let predominantType = "";
  if (desatencaoScore && hiperatividadeScore && impulsividadeScore) {
    const combinedHI = (hiperatividadeScore.percentage + impulsividadeScore.percentage) / 2;
    if (desatencaoScore.percentage >= 50 && combinedHI >= 50) {
      predominantType = "Apresentação Combinada";
    } else if (desatencaoScore.percentage >= 50) {
      predominantType = "Predominantemente Desatento";
    } else if (combinedHI >= 50) {
      predominantType = "Predominantemente Hiperativo-Impulsivo";
    }
  }

  const mainFindings: string[] = [];
  scoreResults.filter(s => s.percentage >= 50).forEach(s => {
    mainFindings.push(`${s.label}: ${s.description}`);
  });

  const recommendations: string[] = [];
  if (totalPercentage >= 50) {
    recommendations.push("Buscar avaliação com neurologista ou psiquiatra infantil");
    recommendations.push("Considerar avaliação neuropsicológica completa");
  }
  if (desatencaoScore && desatencaoScore.percentage >= 50) {
    recommendations.push("Implementar estratégias de organização e rotina");
    recommendations.push("Dividir tarefas em etapas menores e objetivas");
  }
  if (hiperatividadeScore && hiperatividadeScore.percentage >= 50) {
    recommendations.push("Incluir atividades físicas regulares na rotina");
    recommendations.push("Criar espaços adequados para movimento");
  }
  if (impulsividadeScore && impulsividadeScore.percentage >= 50) {
    recommendations.push("Praticar técnicas de autocontrole (parar-pensar-agir)");
    recommendations.push("Estabelecer consequências claras e consistentes");
  }
  if (recommendations.length === 0) {
    recommendations.push("Manter acompanhamento do desenvolvimento");
    recommendations.push("Continuar estimulando atividades que promovam concentração");
  }

  return {
    categoryScores: scoreResults,
    totalScore,
    maxTotalScore,
    totalPercentage,
    riskLevel: risk.label,
    riskColor: risk.color,
    riskBgColor: risk.bgColor,
    riskDescription: predominantType || `Indicação de nível ${risk.label.toLowerCase()} para TDAH`,
    mainFindings,
    recommendations,
    interpretation: predominantType 
      ? `O perfil indica ${predominantType}. Recomenda-se avaliação profissional para confirmação diagnóstica.`
      : `Os indicadores estão dentro da faixa ${risk.label.toLowerCase()}. Continue monitorando o desenvolvimento.`,
    specialNotes: predominantType ? [`Tipo predominante: ${predominantType}`] : undefined,
  };
};

// ====== TEA-specific calculations ======
// Note: TEA has INVERTED scale - 0 means positive behavior, 4 means concerning
export const calculateTEAResult = (
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  const categoryScores: Record<string, { score: number; count: number }> = {};
  categories.forEach(cat => { categoryScores[cat.key] = { score: 0, count: 0 }; });

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && categoryScores[question.category]) {
      categoryScores[question.category].score += answer.value;
      categoryScores[question.category].count++;
    }
  });

  const scoreResults: CategoryScore[] = categories.map(cat => {
    const score = categoryScores[cat.key].score;
    const maxScore = categoryScores[cat.key].count * 4;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const risk = getRiskLevel(percentage);
    
    const descriptions: Record<string, Record<string, string>> = {
      comunicacao_social: {
        low: "Habilidades de comunicação social dentro do esperado.",
        moderate: "Algumas dificuldades de interação social observadas.",
        elevated: "Padrões atípicos de comunicação social identificados.",
        high: "Dificuldades significativas na comunicação e interação social.",
      },
      comportamentos_repetitivos: {
        low: "Flexibilidade comportamental adequada.",
        moderate: "Alguns comportamentos repetitivos ou interesses restritos.",
        elevated: "Padrões repetitivos que impactam atividades diárias.",
        high: "Comportamentos repetitivos significativos e inflexibilidade.",
      },
      desenvolvimento: {
        low: "Desenvolvimento geral dentro dos marcos esperados.",
        moderate: "Alguns aspectos do desenvolvimento merecem atenção.",
        elevated: "Atrasos ou diferenças no desenvolvimento observados.",
        high: "Diferenças significativas no padrão de desenvolvimento.",
      },
    };

    return {
      key: cat.key,
      label: cat.label,
      score,
      maxScore,
      percentage,
      level: risk.level,
      color: cat.color,
      bgColor: cat.bgColor,
      borderColor: cat.borderColor,
      textColor: cat.textColor,
      gradient: cat.gradient,
      description: descriptions[cat.key]?.[risk.level] || "Avaliação em andamento.",
    };
  });

  const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const maxTotalScore = questions.length > 0 ? questions.length * 4 : 0;
  const totalPercentage = maxTotalScore > 0 ? Math.max(0, Math.min(100, (totalScore / maxTotalScore) * 100)) : 0;
  const risk = getRiskLevel(isNaN(totalPercentage) ? 0 : totalPercentage);

  // Determine support level based on DSM-5 criteria
  let supportLevel = "";
  if (totalPercentage >= 75) {
    supportLevel = "Nível 3 - Necessita de apoio muito substancial";
  } else if (totalPercentage >= 50) {
    supportLevel = "Nível 2 - Necessita de apoio substancial";
  } else if (totalPercentage >= 25) {
    supportLevel = "Nível 1 - Necessita de apoio";
  }

  const mainFindings: string[] = [];
  scoreResults.filter(s => s.percentage >= 50).forEach(s => {
    mainFindings.push(`${s.label}: ${s.description}`);
  });

  const recommendations: string[] = [];
  if (totalPercentage >= 50) {
    recommendations.push("Buscar avaliação multidisciplinar especializada em TEA");
    recommendations.push("Considerar avaliação com neuropediatra");
  }
  
  const comunicacaoScore = scoreResults.find(s => s.key === "comunicacao_social");
  if (comunicacaoScore && comunicacaoScore.percentage >= 50) {
    recommendations.push("Terapia focada em habilidades sociais");
    recommendations.push("Considerar fonoaudiologia para comunicação");
  }
  
  const comportamentoScore = scoreResults.find(s => s.key === "comportamentos_repetitivos");
  if (comportamentoScore && comportamentoScore.percentage >= 50) {
    recommendations.push("Terapia Ocupacional para flexibilidade comportamental");
    recommendations.push("Criar rotinas visuais estruturadas");
  }
  
  const desenvolvimentoScore = scoreResults.find(s => s.key === "desenvolvimento");
  if (desenvolvimentoScore && desenvolvimentoScore.percentage >= 50) {
    recommendations.push("Avaliação neuropsicológica completa");
    recommendations.push("Estimulação precoce/intervenção intensiva");
  }

  if (recommendations.length === 0) {
    recommendations.push("Manter acompanhamento do desenvolvimento");
    recommendations.push("Observar marcos do desenvolvimento");
  }

  return {
    categoryScores: scoreResults,
    totalScore,
    maxTotalScore,
    totalPercentage,
    riskLevel: risk.label,
    riskColor: risk.color,
    riskBgColor: risk.bgColor,
    riskDescription: supportLevel || `Indicação de nível ${risk.label.toLowerCase()} para características de TEA`,
    mainFindings,
    recommendations,
    interpretation: supportLevel 
      ? `O perfil sugere ${supportLevel}. Esta é uma triagem inicial - diagnóstico definitivo requer avaliação especializada.`
      : `Os indicadores sugerem nível ${risk.label.toLowerCase()} de características associadas ao TEA. Continue monitorando.`,
    specialNotes: supportLevel ? [`Classificação sugerida: ${supportLevel}`] : undefined,
  };
};

// ====== Dislexia-specific calculations ======
export const calculateDislexiaResult = (
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  const categoryScores: Record<string, { score: number; count: number }> = {};
  categories.forEach(cat => { categoryScores[cat.key] = { score: 0, count: 0 }; });

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && categoryScores[question.category]) {
      categoryScores[question.category].score += answer.value;
      categoryScores[question.category].count++;
    }
  });

  const scoreResults: CategoryScore[] = categories.map(cat => {
    const score = categoryScores[cat.key].score;
    const maxScore = categoryScores[cat.key].count * 4;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const risk = getRiskLevel(percentage);
    
    const descriptions: Record<string, Record<string, string>> = {
      leitura: {
        low: "Habilidades de leitura dentro do esperado para a idade.",
        moderate: "Algumas dificuldades na decodificação e fluência leitora.",
        elevated: "Padrões significativos de dificuldade na leitura.",
        high: "Dificuldades severas que impactam a aprendizagem da leitura.",
      },
      escrita: {
        low: "Habilidades de escrita adequadas para a idade.",
        moderate: "Algumas dificuldades ortográficas e de organização escrita.",
        elevated: "Padrões consistentes de erros na escrita.",
        high: "Dificuldades significativas que afetam a expressão escrita.",
      },
      fonologia: {
        low: "Processamento fonológico dentro do esperado.",
        moderate: "Algumas dificuldades na consciência fonológica.",
        elevated: "Dificuldades consistentes no processamento de sons.",
        high: "Déficits significativos no processamento fonológico.",
      },
    };

    return {
      key: cat.key,
      label: cat.label,
      score,
      maxScore,
      percentage,
      level: risk.level,
      color: cat.color,
      bgColor: cat.bgColor,
      borderColor: cat.borderColor,
      textColor: cat.textColor,
      gradient: cat.gradient,
      description: descriptions[cat.key]?.[risk.level] || "Avaliação em andamento.",
    };
  });

  const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const maxTotalScore = questions.length > 0 ? questions.length * 4 : 0;
  const totalPercentage = maxTotalScore > 0 ? Math.max(0, Math.min(100, (totalScore / maxTotalScore) * 100)) : 0;
  const risk = getRiskLevel(isNaN(totalPercentage) ? 0 : totalPercentage);

  const mainFindings: string[] = [];
  scoreResults.filter(s => s.percentage >= 50).forEach(s => {
    mainFindings.push(`${s.label}: ${s.description}`);
  });

  const recommendations: string[] = [];
  const leituraScore = scoreResults.find(s => s.key === "leitura");
  const escritaScore = scoreResults.find(s => s.key === "escrita");
  const fonologiaScore = scoreResults.find(s => s.key === "fonologia");

  if (totalPercentage >= 50) {
    recommendations.push("Avaliação com psicopedagogo ou neuropsicólogo");
    recommendations.push("Considerar intervenção especializada em leitura e escrita");
  }
  if (leituraScore && leituraScore.percentage >= 50) {
    recommendations.push("Trabalhar fluência leitora com textos adequados ao nível");
    recommendations.push("Usar recursos multissensoriais para leitura");
  }
  if (escritaScore && escritaScore.percentage >= 50) {
    recommendations.push("Exercícios de consciência ortográfica");
    recommendations.push("Estratégias visuais para memorização de palavras");
  }
  if (fonologiaScore && fonologiaScore.percentage >= 50) {
    recommendations.push("Treino de consciência fonêmica");
    recommendations.push("Jogos de rimas e segmentação silábica");
  }

  if (recommendations.length === 0) {
    recommendations.push("Manter estimulação da leitura e escrita");
    recommendations.push("Incentivar leitura prazerosa em casa");
  }

  return {
    categoryScores: scoreResults,
    totalScore,
    maxTotalScore,
    totalPercentage,
    riskLevel: risk.label,
    riskColor: risk.color,
    riskBgColor: risk.bgColor,
    riskDescription: `Indicação de nível ${risk.label.toLowerCase()} para dificuldades de leitura e escrita`,
    mainFindings,
    recommendations,
    interpretation: totalPercentage >= 50
      ? "O perfil sugere dificuldades significativas que podem indicar dislexia. Recomenda-se avaliação especializada."
      : `Os indicadores estão na faixa ${risk.label.toLowerCase()}. Continue estimulando as habilidades de leitura e escrita.`,
  };
};

// ====== Ansiedade Infantil calculations ======
export const calculateAnsiedadeResult = (
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  const categoryScores: Record<string, { score: number; count: number }> = {};
  categories.forEach(cat => { categoryScores[cat.key] = { score: 0, count: 0 }; });

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && categoryScores[question.category]) {
      categoryScores[question.category].score += answer.value;
      categoryScores[question.category].count++;
    }
  });

  const scoreResults: CategoryScore[] = categories.map(cat => {
    const score = categoryScores[cat.key].score;
    const maxScore = categoryScores[cat.key].count * 4;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const risk = getRiskLevel(percentage);
    
    const descriptions: Record<string, Record<string, string>> = {
      generalizada: {
        low: "Níveis de preocupação dentro do esperado para a idade.",
        moderate: "Algumas preocupações excessivas merecem atenção.",
        elevated: "Padrão consistente de preocupações excessivas.",
        high: "Ansiedade generalizada significativa impactando o dia a dia.",
      },
      social: {
        low: "Conforto adequado em situações sociais.",
        moderate: "Algum desconforto em situações sociais específicas.",
        elevated: "Evitação consistente de situações sociais.",
        high: "Ansiedade social significativa limitando atividades.",
      },
      separacao: {
        low: "Separação dos cuidadores dentro do esperado para a idade.",
        moderate: "Alguma dificuldade com separação em situações novas.",
        elevated: "Ansiedade frequente relacionada à separação.",
        high: "Ansiedade de separação significativa afetando rotina.",
      },
    };

    return {
      key: cat.key,
      label: cat.label,
      score,
      maxScore,
      percentage,
      level: risk.level,
      color: cat.color,
      bgColor: cat.bgColor,
      borderColor: cat.borderColor,
      textColor: cat.textColor,
      gradient: cat.gradient,
      description: descriptions[cat.key]?.[risk.level] || "Avaliação em andamento.",
    };
  });

  const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const maxTotalScore = questions.length > 0 ? questions.length * 4 : 0;
  const totalPercentage = maxTotalScore > 0 ? Math.max(0, Math.min(100, (totalScore / maxTotalScore) * 100)) : 0;
  const risk = getRiskLevel(isNaN(totalPercentage) ? 0 : totalPercentage);

  // Find predominant anxiety type
  const highestCategory = scoreResults.reduce((prev, curr) => 
    prev.percentage > curr.percentage ? prev : curr
  );

  const mainFindings: string[] = [];
  scoreResults.filter(s => s.percentage >= 50).forEach(s => {
    mainFindings.push(`${s.label}: ${s.description}`);
  });

  const recommendations: string[] = [];
  if (totalPercentage >= 50) {
    recommendations.push("Avaliação com psicólogo infantil especializado em ansiedade");
    recommendations.push("Considerar terapia cognitivo-comportamental (TCC)");
  }
  
  const generalizadaScore = scoreResults.find(s => s.key === "generalizada");
  if (generalizadaScore && generalizadaScore.percentage >= 50) {
    recommendations.push("Técnicas de relaxamento e respiração");
    recommendations.push("Limitar exposição a notícias e conteúdos ansiogênicos");
  }
  
  const socialScore = scoreResults.find(s => s.key === "social");
  if (socialScore && socialScore.percentage >= 50) {
    recommendations.push("Exposição gradual a situações sociais");
    recommendations.push("Treino de habilidades sociais");
  }
  
  const separacaoScore = scoreResults.find(s => s.key === "separacao");
  if (separacaoScore && separacaoScore.percentage >= 50) {
    recommendations.push("Despedidas breves e consistentes");
    recommendations.push("Criar rotinas de transição previsíveis");
  }

  if (recommendations.length === 0) {
    recommendations.push("Manter ambiente seguro e acolhedor");
    recommendations.push("Validar emoções da criança");
  }

  return {
    categoryScores: scoreResults,
    totalScore,
    maxTotalScore,
    totalPercentage,
    riskLevel: risk.label,
    riskColor: risk.color,
    riskBgColor: risk.bgColor,
    riskDescription: highestCategory.percentage >= 50 
      ? `Predominância em ${highestCategory.label}`
      : `Indicação de nível ${risk.label.toLowerCase()} de ansiedade`,
    mainFindings,
    recommendations,
    interpretation: totalPercentage >= 50
      ? `O perfil indica sinais significativos de ansiedade, com predominância em ${highestCategory.label}. Recomenda-se avaliação profissional.`
      : `Os indicadores sugerem nível ${risk.label.toLowerCase()} de ansiedade. Continue observando e oferecendo suporte emocional.`,
    specialNotes: highestCategory.percentage >= 50 
      ? [`Tipo predominante: ${highestCategory.label}`] 
      : undefined,
  };
};

// ====== Discalculia calculations ======
export const calculateDiscalculiaResult = (
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  const categoryScores: Record<string, { score: number; count: number }> = {};
  categories.forEach(cat => { categoryScores[cat.key] = { score: 0, count: 0 }; });

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && categoryScores[question.category]) {
      categoryScores[question.category].score += answer.value;
      categoryScores[question.category].count++;
    }
  });

  const scoreResults: CategoryScore[] = categories.map(cat => {
    const score = categoryScores[cat.key].score;
    const maxScore = categoryScores[cat.key].count * 4;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const risk = getRiskLevel(percentage);
    
    const descriptions: Record<string, Record<string, string>> = {
      senso_numerico: {
        low: "Compreensão numérica dentro do esperado para a idade.",
        moderate: "Algumas dificuldades na compreensão de quantidades.",
        elevated: "Dificuldades consistentes no senso numérico básico.",
        high: "Déficit significativo na compreensão de números e quantidades.",
      },
      operacoes: {
        low: "Habilidades matemáticas operacionais adequadas.",
        moderate: "Algumas dificuldades com cálculos e procedimentos.",
        elevated: "Dificuldades frequentes com operações matemáticas.",
        high: "Dificuldades severas em realizar cálculos básicos.",
      },
      aplicacoes: {
        low: "Aplica conceitos matemáticos adequadamente.",
        moderate: "Alguma dificuldade em aplicar matemática no dia a dia.",
        elevated: "Dificuldade consistente em situações práticas.",
        high: "Grande dificuldade em aplicar matemática na vida real.",
      },
    };

    return {
      key: cat.key,
      label: cat.label,
      score,
      maxScore,
      percentage,
      level: risk.level,
      color: cat.color,
      bgColor: cat.bgColor,
      borderColor: cat.borderColor,
      textColor: cat.textColor,
      gradient: cat.gradient,
      description: descriptions[cat.key]?.[risk.level] || "Avaliação em andamento.",
    };
  });

  const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const maxTotalScore = questions.length > 0 ? questions.length * 4 : 0;
  const totalPercentage = maxTotalScore > 0 ? Math.max(0, Math.min(100, (totalScore / maxTotalScore) * 100)) : 0;
  const risk = getRiskLevel(isNaN(totalPercentage) ? 0 : totalPercentage);

  const mainFindings: string[] = [];
  scoreResults.filter(s => s.percentage >= 50).forEach(s => {
    mainFindings.push(`${s.label}: ${s.description}`);
  });

  const recommendations: string[] = [];
  const sensoScore = scoreResults.find(s => s.key === "senso_numerico");
  const operacoesScore = scoreResults.find(s => s.key === "operacoes");
  const aplicacoesScore = scoreResults.find(s => s.key === "aplicacoes");

  if (totalPercentage >= 50) {
    recommendations.push("Avaliação com psicopedagogo especializado em matemática");
    recommendations.push("Considerar intervenção multissensorial em matemática");
  }
  if (sensoScore && sensoScore.percentage >= 50) {
    recommendations.push("Usar materiais concretos para conceitos numéricos");
    recommendations.push("Jogos que trabalham noção de quantidade");
  }
  if (operacoesScore && operacoesScore.percentage >= 50) {
    recommendations.push("Decompor operações em passos menores");
    recommendations.push("Usar calculadora como apoio quando necessário");
  }
  if (aplicacoesScore && aplicacoesScore.percentage >= 50) {
    recommendations.push("Conectar matemática a situações do cotidiano");
    recommendations.push("Usar recursos visuais como diagramas e desenhos");
  }

  if (recommendations.length === 0) {
    recommendations.push("Continuar estimulando raciocínio matemático");
    recommendations.push("Jogos de tabuleiro que envolvem números");
  }

  return {
    categoryScores: scoreResults,
    totalScore,
    maxTotalScore,
    totalPercentage,
    riskLevel: risk.label,
    riskColor: risk.color,
    riskBgColor: risk.bgColor,
    riskDescription: `Indicação de nível ${risk.label.toLowerCase()} para dificuldades matemáticas`,
    mainFindings,
    recommendations,
    interpretation: totalPercentage >= 50
      ? "O perfil sugere dificuldades significativas que podem indicar discalculia. Recomenda-se avaliação especializada."
      : `Os indicadores estão na faixa ${risk.label.toLowerCase()}. Continue estimulando as habilidades matemáticas.`,
  };
};

// Main function to calculate results based on assessment type
export const calculateAssessmentResult = (
  type: string,
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  switch (type) {
    case "tdah":
      return calculateTDAHResult(answers, questions, categories);
    case "tea":
      return calculateTEAResult(answers, questions, categories);
    case "dislexia":
      return calculateDislexiaResult(answers, questions, categories);
    case "ansiedade":
      return calculateAnsiedadeResult(answers, questions, categories);
    case "discalculia":
      return calculateDiscalculiaResult(answers, questions, categories);
    case "superdotacao":
    case "apraxia":
    case "tdl":
    case "disgrafia":
    case "tpas":
    case "tpv":
    case "tdc":
    default:
      return calculateGenericResult(answers, questions, categories);
  }
};

// Generic calculation for assessments without specific logic
const calculateGenericResult = (
  answers: Answer[],
  questions: Question[],
  categories: CategoryConfig[]
): AssessmentResult => {
  const categoryScores: Record<string, { score: number; count: number }> = {};
  categories.forEach(cat => { categoryScores[cat.key] = { score: 0, count: 0 }; });

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && categoryScores[question.category]) {
      categoryScores[question.category].score += answer.value;
      categoryScores[question.category].count++;
    }
  });

  const scoreResults: CategoryScore[] = categories.map(cat => {
    const score = categoryScores[cat.key].score;
    const maxScore = categoryScores[cat.key].count * 4;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const risk = getRiskLevel(percentage);

    return {
      key: cat.key,
      label: cat.label,
      score,
      maxScore,
      percentage,
      level: risk.level,
      color: cat.color,
      bgColor: cat.bgColor,
      borderColor: cat.borderColor,
      textColor: cat.textColor,
      gradient: cat.gradient,
      description: `Nível ${risk.label.toLowerCase()} identificado nesta categoria.`,
    };
  });

  const totalScore = answers.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const maxTotalScore = questions.length > 0 ? questions.length * 4 : 0;
  const totalPercentage = maxTotalScore > 0 ? Math.max(0, Math.min(100, (totalScore / maxTotalScore) * 100)) : 0;
  const risk = getRiskLevel(isNaN(totalPercentage) ? 0 : totalPercentage);

  return {
    categoryScores: scoreResults,
    totalScore,
    maxTotalScore,
    totalPercentage,
    riskLevel: risk.label,
    riskColor: risk.color,
    riskBgColor: risk.bgColor,
    riskDescription: `Indicação de nível ${risk.label.toLowerCase()}`,
    mainFindings: scoreResults.filter(s => s.percentage >= 50).map(s => `${s.label}: ${s.description}`),
    recommendations: totalPercentage >= 50 
      ? ["Buscar avaliação profissional especializada", "Acompanhamento contínuo recomendado"]
      : ["Manter acompanhamento do desenvolvimento", "Continuar estimulando as habilidades"],
    interpretation: `Os indicadores sugerem nível ${risk.label.toLowerCase()}. Recomenda-se acompanhamento adequado.`,
  };
};
