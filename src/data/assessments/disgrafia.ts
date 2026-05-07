import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const disgrafiaQuestions: Question[] = [
  // PARTE 1 - QUALIDADE DA ESCRITA (10 perguntas)
  {
    id: 1,
    category: "qualidade_escrita",
    text: "A letra da criança é difícil de ler ou entender?",
    tip: "Considere se você ou a própria criança tem dificuldade para ler o que escreveu.",
  },
  {
    id: 2,
    category: "qualidade_escrita",
    text: "O tamanho das letras varia muito dentro de uma mesma palavra?",
    tip: "Letras muito grandes ao lado de muito pequenas.",
  },
  {
    id: 3,
    category: "qualidade_escrita",
    text: "As letras ficam fora das linhas ou muito acima/abaixo delas?",
    tip: "Dificuldade de usar o espaço do caderno.",
  },
  {
    id: 4,
    category: "qualidade_escrita",
    text: "O espaçamento entre letras e palavras é irregular?",
    tip: "Palavras muito juntas ou letras muito separadas.",
  },
  {
    id: 5,
    category: "qualidade_escrita",
    text: "A criança mistura letras maiúsculas e minúsculas sem padrão?",
    tip: "Uso inconsistente no meio de palavras.",
  },
  {
    id: 6,
    category: "qualidade_escrita",
    text: "A inclinação das letras varia muito (hora inclinada, hora reta)?",
    tip: "Falta de consistência na angulação.",
  },
  {
    id: 7,
    category: "qualidade_escrita",
    text: "As letras são formadas de maneira estranha ou invertida?",
    tip: "Traços feitos na ordem errada ou letras espelhadas.",
  },
  {
    id: 8,
    category: "qualidade_escrita",
    text: "Há muitos borrões, rasuras ou apagamentos?",
    tip: "Folhas sujas ou com muitas correções.",
  },
  {
    id: 9,
    category: "qualidade_escrita",
    text: "A pressão do lápis é muito forte ou muito fraca?",
    tip: "Marca muito o papel ou quase não aparece.",
  },
  {
    id: 10,
    category: "qualidade_escrita",
    text: "A letra cursiva é significativamente pior que a de forma?",
    tip: "Ou apresenta dificuldade em ambas.",
  },
  // PARTE 2 - VELOCIDADE E RESISTÊNCIA (7 perguntas)
  {
    id: 11,
    category: "velocidade",
    text: "A criança escreve muito devagar comparado aos colegas?",
    tip: "Não consegue terminar provas ou exercícios no tempo.",
  },
  {
    id: 12,
    category: "velocidade",
    text: "Reclama de dor ou cansaço na mão ao escrever?",
    tip: "Fadiga muscular durante a escrita.",
  },
  {
    id: 13,
    category: "velocidade",
    text: "A qualidade da letra piora muito quando precisa escrever rápido?",
    tip: "Início legível que deteriora ao longo do texto.",
  },
  {
    id: 14,
    category: "velocidade",
    text: "Evita tarefas que exigem escrita prolongada?",
    tip: "Resistência a deveres de casa escritos.",
  },
  {
    id: 15,
    category: "velocidade",
    text: "Segura o lápis de forma diferente ou desconfortável?",
    tip: "Pegada muito apertada ou posição incomum.",
  },
  {
    id: 16,
    category: "velocidade",
    text: "O braço ou corpo fica muito tenso durante a escrita?",
    tip: "Postura rígida, ombros levantados.",
  },
  {
    id: 17,
    category: "velocidade",
    text: "Tem dificuldade para copiar do quadro em tempo adequado?",
    tip: "Perde informações ou não consegue acompanhar.",
  },
  // PARTE 3 - COMPOSIÇÃO E ORGANIZAÇÃO (7 perguntas)
  {
    id: 18,
    category: "composicao",
    text: "Há diferença grande entre o que fala e o que escreve?",
    tip: "Ideias boas verbalmente, pobres na escrita.",
  },
  {
    id: 19,
    category: "composicao",
    text: "Omite palavras ou partes de palavras ao escrever?",
    tip: "Pula letras, sílabas ou palavras inteiras.",
  },
  {
    id: 20,
    category: "composicao",
    text: "Tem dificuldade para organizar ideias no papel?",
    tip: "Textos confusos, sem começo/meio/fim claro.",
  },
  {
    id: 21,
    category: "composicao",
    text: "Usa pouca pontuação ou a usa incorretamente?",
    tip: "Falta de vírgulas, pontos, parágrafos.",
  },
  {
    id: 22,
    category: "composicao",
    text: "Os textos são muito curtos para a proposta?",
    tip: "Escreve o mínimo possível.",
  },
  {
    id: 23,
    category: "composicao",
    text: "Tem dificuldade para revisar e corrigir o próprio texto?",
    tip: "Não identifica erros ou não sabe como corrigir.",
  },
  {
    id: 24,
    category: "composicao",
    text: "Apresenta dificuldade com ortografia além do esperado para a idade?",
    tip: "Erros persistentes mesmo em palavras conhecidas.",
  },
];

export const disgrafiaAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const disgrafiaCategories: CategoryConfig[] = [
  {
    key: "qualidade_escrita",
    label: "Qualidade da Escrita",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
    textColor: "text-indigo-700",
    gradient: "from-indigo-500 to-indigo-600",
  },
  {
    key: "velocidade",
    label: "Velocidade e Resistência",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    gradient: "from-purple-500 to-purple-600",
  },
  {
    key: "composicao",
    label: "Composição e Organização",
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    textColor: "text-violet-700",
    gradient: "from-violet-500 to-violet-600",
  },
];

export const disgrafiaConfig = {
  id: "disgrafia",
  name: "Disgrafia",
  fullName: "Disgrafia (Transtorno da Expressão Escrita)",
  description: "Avalia dificuldades na qualidade da escrita, velocidade de produção e organização do texto escrito.",
  shortDescription: "Triagem de Disgrafia",
  color: "indigo",
  gradient: "from-indigo-500 to-purple-500",
  duration: "~9 minutos",
  ageRange: { min: 6, max: 16 },
  features: [
    {
      title: "Análise Motora",
      description: "Avalia aspectos motores finos da escrita",
    },
    {
      title: "Velocidade e Fadiga",
      description: "Considera resistência e fluência",
    },
    {
      title: "Qualidade vs Conteúdo",
      description: "Diferencia forma e organização textual",
    },
    {
      title: "Orientações Práticas",
      description: "Sugestões para adaptações escolares",
    },
  ],
};
