import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const tdahQuestions: Question[] = [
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

export const tdahAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Muito frequentemente", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const tdahCategories: CategoryConfig[] = [
  {
    key: "desatencao",
    label: "Desatenção",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    gradient: "from-blue-500 to-blue-600",
  },
  {
    key: "hiperatividade",
    label: "Hiperatividade",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    textColor: "text-orange-700",
    gradient: "from-orange-500 to-orange-600",
  },
  {
    key: "impulsividade",
    label: "Impulsividade",
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    textColor: "text-rose-700",
    gradient: "from-rose-500 to-rose-600",
  },
];

export const tdahConfig = {
  id: "tdah",
  name: "TDAH",
  fullName: "Transtorno do Déficit de Atenção e Hiperatividade",
  description: "Avalia sintomas de desatenção, hiperatividade e impulsividade baseado no DSM-5 e CID-11.",
  shortDescription: "Teste de Triagem TDAH",
  color: "amber",
  gradient: "from-amber-500 to-orange-500",
  duration: "~8 minutos",
  ageRange: { min: 4, max: 100 },
  features: [
    {
      title: "Baseado no DSM-5",
      description: "Critérios diagnósticos reconhecidos internacionalmente",
    },
    {
      title: "3 Tipos de TDAH",
      description: "Avalia desatenção, hiperatividade e tipo combinado",
    },
    {
      title: "Análise Inteligente",
      description: "Resultados detalhados com recomendações personalizadas",
    },
    {
      title: "100% Confidencial",
      description: "Seus dados são protegidos e anônimos",
    },
  ],
};
