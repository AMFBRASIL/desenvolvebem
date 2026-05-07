import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const superdotacaoQuestions: Question[] = [
  // PARTE 1 - HABILIDADE INTELECTUAL (10 perguntas)
  {
    id: 1,
    category: "intelectual",
    text: "A criança demonstra vocabulário avançado para a idade?",
    tip: "Considere se usa palavras complexas e se comunica de forma elaborada.",
  },
  {
    id: 2,
    category: "intelectual",
    text: "Apresenta raciocínio lógico e resolução de problemas acima do esperado?",
    tip: "Observe como resolve desafios e quebra-cabeças.",
  },
  {
    id: 3,
    category: "intelectual",
    text: "Demonstra memória excepcional para fatos, datas ou detalhes?",
    tip: "Avalie se lembra de informações por longos períodos.",
  },
  {
    id: 4,
    category: "intelectual",
    text: "Faz perguntas profundas e filosóficas para a idade?",
    tip: "Questões sobre vida, morte, universo, justiça, etc.",
  },
  {
    id: 5,
    category: "intelectual",
    text: "Aprende conceitos novos com facilidade e rapidez incomuns?",
    tip: "Observe se precisa de poucas explicações para entender.",
  },
  {
    id: 6,
    category: "intelectual",
    text: "Lê e compreende textos avançados para sua faixa etária?",
    tip: "Considere livros, artigos ou conteúdos que consome.",
  },
  {
    id: 7,
    category: "intelectual",
    text: "Demonstra interesse por assuntos complexos (ciência, história, matemática)?",
    tip: "Observe os temas que desperta curiosidade natural.",
  },
  {
    id: 8,
    category: "intelectual",
    text: "Apresenta pensamento abstrato e capacidade de fazer conexões não óbvias?",
    tip: "Avalie se relaciona conceitos de áreas diferentes.",
  },
  {
    id: 9,
    category: "intelectual",
    text: "Questiona regras e busca entender o 'porquê' das coisas?",
    tip: "Observe se aceita respostas superficiais ou busca mais.",
  },
  {
    id: 10,
    category: "intelectual",
    text: "Demonstra habilidades numéricas ou matemáticas avançadas?",
    tip: "Cálculos mentais, padrões numéricos, etc.",
  },
  // PARTE 2 - CRIATIVIDADE (8 perguntas)
  {
    id: 11,
    category: "criatividade",
    text: "Apresenta ideias originais e soluções criativas para problemas?",
    tip: "Observe se propõe formas diferentes de fazer as coisas.",
  },
  {
    id: 12,
    category: "criatividade",
    text: "Demonstra imaginação rica e elaborada?",
    tip: "Histórias inventadas, mundos imaginários, personagens.",
  },
  {
    id: 13,
    category: "criatividade",
    text: "Mostra senso de humor sofisticado para a idade?",
    tip: "Entende ironias, trocadilhos, humor inteligente.",
  },
  {
    id: 14,
    category: "criatividade",
    text: "Expressa-se de forma artística (desenho, música, escrita, teatro)?",
    tip: "Produções artísticas com qualidade ou originalidade notável.",
  },
  {
    id: 15,
    category: "criatividade",
    text: "Cria jogos, histórias ou invenções próprias?",
    tip: "Observe a frequência e complexidade das criações.",
  },
  {
    id: 16,
    category: "criatividade",
    text: "Demonstra flexibilidade de pensamento e aceita múltiplas perspectivas?",
    tip: "Capacidade de ver um problema de vários ângulos.",
  },
  {
    id: 17,
    category: "criatividade",
    text: "Mostra curiosidade intensa e persistente sobre tópicos de interesse?",
    tip: "Pesquisa profundamente sobre assuntos que lhe interessam.",
  },
  {
    id: 18,
    category: "criatividade",
    text: "Apresenta pensamento divergente (múltiplas soluções para um problema)?",
    tip: "Não se contenta com uma única resposta correta.",
  },
  // PARTE 3 - CARACTERÍSTICAS SOCIOEMOCIONAIS (7 perguntas)
  {
    id: 19,
    category: "socioemocional",
    text: "Demonstra sensibilidade emocional intensa (própria ou dos outros)?",
    tip: "Reações emocionais fortes, empatia profunda.",
  },
  {
    id: 20,
    category: "socioemocional",
    text: "Apresenta senso de justiça e preocupação com questões sociais?",
    tip: "Incomoda-se com injustiças, desigualdades.",
  },
  {
    id: 21,
    category: "socioemocional",
    text: "Prefere a companhia de adultos ou crianças mais velhas?",
    tip: "Dificuldade de se relacionar com pares da mesma idade.",
  },
  {
    id: 22,
    category: "socioemocional",
    text: "Mostra perfeccionismo intenso em suas atividades?",
    tip: "Frustração quando não atinge padrões elevados.",
  },
  {
    id: 23,
    category: "socioemocional",
    text: "Demonstra autocrítica excessiva?",
    tip: "Julga-se duramente, mesmo quando bem-sucedido.",
  },
  {
    id: 24,
    category: "socioemocional",
    text: "Apresenta intensidade emocional em geral?",
    tip: "Alegrias e tristezas mais intensas que o típico.",
  },
  {
    id: 25,
    category: "socioemocional",
    text: "Sente-se 'diferente' dos colegas da mesma idade?",
    tip: "Dificuldade de encontrar pares com interesses similares.",
  },
];

export const superdotacaoAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca/Raramente", color: "bg-gray-100 border-gray-300 text-gray-700" },
  { value: 1, label: "Às vezes", color: "bg-blue-100 border-blue-300 text-blue-700" },
  { value: 2, label: "Frequentemente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 3, label: "Muito frequentemente", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 4, label: "Sempre/Intensamente", color: "bg-violet-100 border-violet-300 text-violet-700" },
];

export const superdotacaoCategories: CategoryConfig[] = [
  {
    key: "intelectual",
    label: "Habilidade Intelectual",
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    textColor: "text-violet-700",
    gradient: "from-violet-500 to-violet-600",
  },
  {
    key: "criatividade",
    label: "Criatividade",
    color: "text-fuchsia-600",
    bgColor: "bg-fuchsia-50",
    borderColor: "border-fuchsia-200",
    textColor: "text-fuchsia-700",
    gradient: "from-fuchsia-500 to-fuchsia-600",
  },
  {
    key: "socioemocional",
    label: "Aspectos Socioemocionais",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-200",
    textColor: "text-pink-700",
    gradient: "from-pink-500 to-pink-600",
  },
];

export const superdotacaoConfig = {
  id: "superdotacao",
  name: "Superdotação",
  fullName: "Altas Habilidades/Superdotação",
  description: "Identifica indicadores de altas habilidades intelectuais, criativas e características socioemocionais associadas à superdotação.",
  shortDescription: "Triagem de Altas Habilidades",
  color: "violet",
  gradient: "from-violet-500 to-fuchsia-500",
  duration: "~10 minutos",
  ageRange: { min: 4, max: 100 },
  features: [
    {
      title: "Modelo Multidimensional",
      description: "Avalia inteligência, criatividade e aspectos emocionais",
    },
    {
      title: "Baseado em Pesquisas",
      description: "Critérios reconhecidos internacionalmente para AH/SD",
    },
    {
      title: "Perfil Completo",
      description: "Identifica áreas de destaque e necessidades específicas",
    },
    {
      title: "Orientações Específicas",
      description: "Recomendações para estimulação adequada",
    },
  ],
};
