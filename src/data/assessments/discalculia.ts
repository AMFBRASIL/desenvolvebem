import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const discalculiaQuestions: Question[] = [
  // SENSO NUMÉRICO (9 perguntas)
  {
    id: 1,
    category: "senso_numerico",
    text: "A criança tem dificuldade para entender que números representam quantidades?",
    tip: "Por exemplo: entender que '5' significa cinco objetos.",
  },
  {
    id: 2,
    category: "senso_numerico",
    text: "A criança confunde números de aparência semelhante (6/9, 12/21)?",
    tip: "Inversões frequentes na leitura ou escrita de números.",
  },
  {
    id: 3,
    category: "senso_numerico",
    text: "A criança tem dificuldade para contar de forma sequencial?",
    tip: "Pula números, repete ou se perde na contagem.",
  },
  {
    id: 4,
    category: "senso_numerico",
    text: "A criança tem dificuldade para comparar quantidades (mais, menos, igual)?",
    tip: "Identificar qual grupo tem mais ou menos objetos.",
  },
  {
    id: 5,
    category: "senso_numerico",
    text: "A criança precisa usar os dedos para cálculos simples mesmo em idade avançada?",
    tip: "Dependência de estratégias concretas para contas básicas.",
  },
  {
    id: 6,
    category: "senso_numerico",
    text: "A criança tem dificuldade para estimar quantidades aproximadas?",
    tip: "Por exemplo: 'quantos lápis você acha que tem nessa caixa?'",
  },
  {
    id: 7,
    category: "senso_numerico",
    text: "A criança tem dificuldade para ordenar números do menor para o maior?",
    tip: "Organizar sequências numéricas corretamente.",
  },
  {
    id: 8,
    category: "senso_numerico",
    text: "A criança tem dificuldade para entender o valor posicional (unidade, dezena, centena)?",
    tip: "Compreender que '23' tem 2 dezenas e 3 unidades.",
  },
  {
    id: 9,
    category: "senso_numerico",
    text: "A criança tem dificuldade para reconhecer padrões numéricos simples?",
    tip: "Por exemplo: 2, 4, 6, 8... qual é o próximo?",
  },
  // OPERAÇÕES MATEMÁTICAS (10 perguntas)
  {
    id: 10,
    category: "operacoes",
    text: "A criança tem dificuldade para memorizar fatos matemáticos básicos?",
    tip: "Tabuada, somas e subtrações simples.",
  },
  {
    id: 11,
    category: "operacoes",
    text: "A criança confunde os sinais de operações (+, -, x, ÷)?",
    tip: "Usa a operação errada mesmo lendo o sinal corretamente.",
  },
  {
    id: 12,
    category: "operacoes",
    text: "A criança demora muito mais que os colegas para fazer cálculos?",
    tip: "Velocidade significativamente menor em matemática.",
  },
  {
    id: 13,
    category: "operacoes",
    text: "A criança tem dificuldade para entender o conceito de emprestar e transportar?",
    tip: "Operações que envolvem 'vai um' ou 'empresta'.",
  },
  {
    id: 14,
    category: "operacoes",
    text: "A criança comete erros frequentes alinhando números em colunas?",
    tip: "Desorganização espacial nas contas armadas.",
  },
  {
    id: 15,
    category: "operacoes",
    text: "A criança tem dificuldade para entender frações e decimais?",
    tip: "Conceitos de partes de um todo.",
  },
  {
    id: 16,
    category: "operacoes",
    text: "A criança não consegue verificar se uma resposta faz sentido?",
    tip: "Não percebe erros absurdos nos resultados.",
  },
  {
    id: 17,
    category: "operacoes",
    text: "A criança tem dificuldade para seguir múltiplos passos em problemas?",
    tip: "Perde-se em problemas com mais de uma operação.",
  },
  {
    id: 18,
    category: "operacoes",
    text: "A criança evita ou fica muito ansiosa com tarefas de matemática?",
    tip: "Resistência ou reações emocionais negativas.",
  },
  {
    id: 19,
    category: "operacoes",
    text: "A criança esquece procedimentos matemáticos recém-aprendidos?",
    tip: "Dificuldade de reter informações matemáticas.",
  },
  // APLICAÇÕES PRÁTICAS (9 perguntas)
  {
    id: 20,
    category: "aplicacoes",
    text: "A criança tem dificuldade para ler as horas em relógio analógico?",
    tip: "Entender ponteiros de horas e minutos.",
  },
  {
    id: 21,
    category: "aplicacoes",
    text: "A criança tem dificuldade para lidar com dinheiro?",
    tip: "Contar moedas, dar troco, entender preços.",
  },
  {
    id: 22,
    category: "aplicacoes",
    text: "A criança tem dificuldade para entender conceitos de tempo (ontem, amanhã, semanas)?",
    tip: "Noções temporais e sequência de eventos.",
  },
  {
    id: 23,
    category: "aplicacoes",
    text: "A criança tem dificuldade para seguir direções espaciais (esquerda, direita)?",
    tip: "Orientação espacial e direções.",
  },
  {
    id: 24,
    category: "aplicacoes",
    text: "A criança tem dificuldade para entender medidas (comprimento, peso, volume)?",
    tip: "Usar régua, balança ou recipientes de medida.",
  },
  {
    id: 25,
    category: "aplicacoes",
    text: "A criança tem dificuldade para resolver problemas do dia a dia que envolvem números?",
    tip: "Dividir pizza, calcular distâncias, etc.",
  },
  {
    id: 26,
    category: "aplicacoes",
    text: "A criança tem dificuldade para estimar se tem dinheiro suficiente para comprar algo?",
    tip: "Cálculos mentais práticos.",
  },
  {
    id: 27,
    category: "aplicacoes",
    text: "A criança tem dificuldade para lembrar números de telefone ou senhas numéricas?",
    tip: "Memória para sequências numéricas.",
  },
  {
    id: 28,
    category: "aplicacoes",
    text: "A criança tem dificuldade para interpretar gráficos e tabelas simples?",
    tip: "Leitura de informações visuais com números.",
  },
];

export const discalculiaAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const discalculiaCategories: CategoryConfig[] = [
  {
    key: "senso_numerico",
    label: "Senso Numérico",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
    textColor: "text-indigo-700",
    gradient: "from-indigo-500 to-indigo-600",
  },
  {
    key: "operacoes",
    label: "Operações Matemáticas",
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    textColor: "text-violet-700",
    gradient: "from-violet-500 to-violet-600",
  },
  {
    key: "aplicacoes",
    label: "Aplicações Práticas",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    gradient: "from-purple-500 to-purple-600",
  },
];

export const discalculiaConfig = {
  id: "discalculia",
  name: "Discalculia",
  fullName: "Transtorno Específico de Aprendizagem com Prejuízo na Matemática",
  description: "Avalia dificuldades específicas com números, cálculos e raciocínio matemático.",
  shortDescription: "Teste de Triagem Discalculia",
  color: "indigo",
  gradient: "from-indigo-500 to-violet-500",
  duration: "~12 minutos",
  ageRange: { min: 6, max: 14 },
  features: [
    {
      title: "3 Áreas Avaliadas",
      description: "Senso numérico, operações e aplicações",
    },
    {
      title: "Baseado em Pesquisas",
      description: "Critérios científicos validados",
    },
    {
      title: "Análise Inteligente",
      description: "Resultados detalhados com recomendações",
    },
    {
      title: "100% Confidencial",
      description: "Seus dados são protegidos e anônimos",
    },
  ],
};
