import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const apraxiaQuestions: Question[] = [
  // PARTE 1 - PRODUÇÃO DE FALA (10 perguntas)
  {
    id: 1,
    category: "producao_fala",
    text: "A criança tem dificuldade para produzir sons da fala corretamente?",
    tip: "Observe se troca, omite ou distorce sons ao falar.",
  },
  {
    id: 2,
    category: "producao_fala",
    text: "A fala fica mais difícil de entender em palavras ou frases longas?",
    tip: "Compare a clareza em palavras curtas vs. sentenças longas.",
  },
  {
    id: 3,
    category: "producao_fala",
    text: "A criança parece saber o que quer dizer mas não consegue produzir?",
    tip: "Observe sinais de frustração ao tentar se expressar.",
  },
  {
    id: 4,
    category: "producao_fala",
    text: "Há inconsistência nos erros de fala (o mesmo som hora certo, hora errado)?",
    tip: "O mesmo som pode sair correto em uma palavra e errado em outra.",
  },
  {
    id: 5,
    category: "producao_fala",
    text: "A criança tem dificuldade para imitar sons ou palavras?",
    tip: "Observe quando você pede para repetir algo.",
  },
  {
    id: 6,
    category: "producao_fala",
    text: "Apresenta movimentos de 'tateio' com a boca ao tentar falar?",
    tip: "Parece buscar a posição correta para produzir o som.",
  },
  {
    id: 7,
    category: "producao_fala",
    text: "A fala parece exigir muito esforço para ser produzida?",
    tip: "Observe tensão facial ou corporal ao falar.",
  },
  {
    id: 8,
    category: "producao_fala",
    text: "Teve atraso significativo no desenvolvimento da fala?",
    tip: "Primeiras palavras ou frases muito atrasadas.",
  },
  {
    id: 9,
    category: "producao_fala",
    text: "A fala automática (contar, cantar) é melhor que a fala voluntária?",
    tip: "Compare músicas conhecidas vs. fala espontânea.",
  },
  {
    id: 10,
    category: "producao_fala",
    text: "Há regressão na fala (perdeu habilidades que já tinha)?",
    tip: "Palavras que falava antes e não fala mais.",
  },
  // PARTE 2 - PROSÓDIA E RITMO (6 perguntas)
  {
    id: 11,
    category: "prosodia",
    text: "A fala tem ritmo monótono ou 'robótico'?",
    tip: "Pouca variação de entonação ao falar.",
  },
  {
    id: 12,
    category: "prosodia",
    text: "A velocidade da fala é irregular (muito lenta ou com pausas inadequadas)?",
    tip: "Pausas em lugares estranhos, ritmo quebrado.",
  },
  {
    id: 13,
    category: "prosodia",
    text: "A ênfase nas sílabas das palavras está incorreta?",
    tip: "Acentuação em sílabas erradas.",
  },
  {
    id: 14,
    category: "prosodia",
    text: "A entonação das perguntas e afirmações parece inadequada?",
    tip: "Perguntas que não soam como perguntas.",
  },
  {
    id: 15,
    category: "prosodia",
    text: "O volume da voz é inadequado ou inconsistente?",
    tip: "Muito alto, muito baixo ou variando sem motivo.",
  },
  {
    id: 16,
    category: "prosodia",
    text: "A respiração durante a fala parece descoordenada?",
    tip: "Fica sem ar no meio de frases.",
  },
  // PARTE 3 - ASPECTOS MOTORES ORAIS (6 perguntas)
  {
    id: 17,
    category: "motor_oral",
    text: "Teve dificuldades para comer ou mastigar na infância?",
    tip: "Problemas com texturas, engasgos frequentes.",
  },
  {
    id: 18,
    category: "motor_oral",
    text: "Apresenta dificuldade para mover língua e lábios intencionalmente?",
    tip: "Dificuldade em fazer movimentos quando solicitado.",
  },
  {
    id: 19,
    category: "motor_oral",
    text: "Tem dificuldade para soprar, beijar ou assoprar vela?",
    tip: "Movimentos orais não verbais afetados.",
  },
  {
    id: 20,
    category: "motor_oral",
    text: "Babou mais que o esperado para a idade?",
    tip: "Controle de saliva tardio ou ainda presente.",
  },
  {
    id: 21,
    category: "motor_oral",
    text: "Apresenta dificuldades de coordenação motora geral?",
    tip: "Atrasos em andar, correr, movimentos finos.",
  },
  {
    id: 22,
    category: "motor_oral",
    text: "Há histórico familiar de dificuldades de fala ou linguagem?",
    tip: "Pais, irmãos ou parentes próximos com problemas.",
  },
];

export const apraxiaAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const apraxiaCategories: CategoryConfig[] = [
  {
    key: "producao_fala",
    label: "Produção de Fala",
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    textColor: "text-rose-700",
    gradient: "from-rose-500 to-rose-600",
  },
  {
    key: "prosodia",
    label: "Prosódia e Ritmo",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-200",
    textColor: "text-pink-700",
    gradient: "from-pink-500 to-pink-600",
  },
  {
    key: "motor_oral",
    label: "Aspectos Motores Orais",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
    gradient: "from-red-500 to-red-600",
  },
];

export const apraxiaConfig = {
  id: "apraxia",
  name: "Apraxia de Fala",
  fullName: "Apraxia de Fala na Infância (AFI)",
  description: "Avalia sinais de dificuldade no planejamento motor da fala, incluindo produção de sons, prosódia e aspectos motores orais.",
  shortDescription: "Triagem de Apraxia de Fala",
  color: "rose",
  gradient: "from-rose-500 to-pink-500",
  duration: "~8 minutos",
  ageRange: { min: 2, max: 12 },
  features: [
    {
      title: "Foco em Planejamento Motor",
      description: "Diferencia de outros transtornos de fala",
    },
    {
      title: "Análise de Prosódia",
      description: "Avalia ritmo, entonação e fluidez",
    },
    {
      title: "Aspectos Orais Amplos",
      description: "Inclui funções não verbais relacionadas",
    },
    {
      title: "Orientação para Fonoaudiologia",
      description: "Indica necessidade de avaliação especializada",
    },
  ],
};
