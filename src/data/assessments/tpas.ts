import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const tpasQuestions: Question[] = [
  // PARTE 1 - DISCRIMINAÇÃO AUDITIVA (8 perguntas)
  {
    id: 1,
    category: "discriminacao",
    text: "A criança confunde palavras com sons parecidos (pato/gato, faca/vaca)?",
    tip: "Observe se troca palavras similares ao ouvir.",
  },
  {
    id: 2,
    category: "discriminacao",
    text: "Tem dificuldade para perceber diferenças sutis entre sons?",
    tip: "Sons como p/b, t/d, f/v que diferem apenas em um aspecto.",
  },
  {
    id: 3,
    category: "discriminacao",
    text: "Precisa de mais repetições para entender o que foi dito?",
    tip: "Pede frequentemente 'o quê?' ou 'como?'.",
  },
  {
    id: 4,
    category: "discriminacao",
    text: "Tem dificuldade para aprender músicas ou rimas?",
    tip: "Problemas com padrões sonoros repetitivos.",
  },
  {
    id: 5,
    category: "discriminacao",
    text: "Confunde instruções similares (senta/deita, abre/fecha)?",
    tip: "Faz a ação errada por confundir as palavras.",
  },
  {
    id: 6,
    category: "discriminacao",
    text: "Tem dificuldade para identificar de onde vem um som?",
    tip: "Localização espacial de sons.",
  },
  {
    id: 7,
    category: "discriminacao",
    text: "Apresenta dificuldade para aprender novos idiomas?",
    tip: "Sons de outras línguas são muito difíceis.",
  },
  {
    id: 8,
    category: "discriminacao",
    text: "Tem problemas para seguir ditados na escola?",
    tip: "Dificuldade em converter sons em escrita.",
  },
  // PARTE 2 - ATENÇÃO AUDITIVA (8 perguntas)
  {
    id: 9,
    category: "atencao_auditiva",
    text: "A criança se distrai facilmente com ruídos de fundo?",
    tip: "Qualquer som atrapalha a concentração.",
  },
  {
    id: 10,
    category: "atencao_auditiva",
    text: "Tem dificuldade para entender em ambientes barulhentos?",
    tip: "Festas, refeitório, sala de aula ruidosa.",
  },
  {
    id: 11,
    category: "atencao_auditiva",
    text: "Parece não ouvir quando está focado em algo?",
    tip: "Precisa chamar várias vezes.",
  },
  {
    id: 12,
    category: "atencao_auditiva",
    text: "Tem dificuldade para manter atenção em aulas expositivas?",
    tip: "Perde o fio em explicações longas.",
  },
  {
    id: 13,
    category: "atencao_auditiva",
    text: "Fica sobrecarregado em ambientes com muitos sons?",
    tip: "Evita ou fica irritado em lugares barulhentos.",
  },
  {
    id: 14,
    category: "atencao_auditiva",
    text: "Apresenta dificuldade para acompanhar conversas em grupo?",
    tip: "Perde-se quando há múltiplos falantes.",
  },
  {
    id: 15,
    category: "atencao_auditiva",
    text: "Precisa de ambiente silencioso para se concentrar?",
    tip: "Qualquer ruído atrapalha o foco.",
  },
  {
    id: 16,
    category: "atencao_auditiva",
    text: "Fadiga-se rapidamente em atividades que exigem ouvir?",
    tip: "Cansaço após aulas ou atividades auditivas.",
  },
  // PARTE 3 - MEMÓRIA AUDITIVA (6 perguntas)
  {
    id: 17,
    category: "memoria_auditiva",
    text: "Tem dificuldade para lembrar instruções verbais?",
    tip: "Esquece o que foi pedido rapidamente.",
  },
  {
    id: 18,
    category: "memoria_auditiva",
    text: "Apresenta dificuldade para decorar números de telefone ou sequências?",
    tip: "Informações numéricas faladas.",
  },
  {
    id: 19,
    category: "memoria_auditiva",
    text: "Tem problemas para recontar histórias que ouviu?",
    tip: "Esquece detalhes ou sequência dos eventos.",
  },
  {
    id: 20,
    category: "memoria_auditiva",
    text: "Dificuldade para aprender através de explicações orais?",
    tip: "Aprende melhor lendo ou vendo.",
  },
  {
    id: 21,
    category: "memoria_auditiva",
    text: "Tem dificuldade para seguir instruções com vários passos?",
    tip: "Esquece passos intermediários.",
  },
  {
    id: 22,
    category: "memoria_auditiva",
    text: "Apresenta dificuldade para lembrar nomes de pessoas?",
    tip: "Nomes ouvidos são difíceis de reter.",
  },
];

export const tpasAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const tpasCategories: CategoryConfig[] = [
  {
    key: "discriminacao",
    label: "Discriminação Auditiva",
    color: "text-lime-600",
    bgColor: "bg-lime-50",
    borderColor: "border-lime-200",
    textColor: "text-lime-700",
    gradient: "from-lime-500 to-lime-600",
  },
  {
    key: "atencao_auditiva",
    label: "Atenção Auditiva",
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
    gradient: "from-green-500 to-green-600",
  },
  {
    key: "memoria_auditiva",
    label: "Memória Auditiva",
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textColor: "text-emerald-700",
    gradient: "from-emerald-500 to-emerald-600",
  },
];

export const tpasConfig = {
  id: "tpas",
  name: "TPAS",
  fullName: "Transtorno do Processamento Auditivo (Central)",
  description: "Avalia dificuldades na discriminação, atenção e memória auditiva que afetam o processamento de informações sonoras.",
  shortDescription: "Triagem de Processamento Auditivo",
  color: "lime",
  gradient: "from-lime-500 to-green-500",
  duration: "~8 minutos",
  ageRange: { min: 5, max: 16 },
  features: [
    {
      title: "Três Componentes",
      description: "Discriminação, atenção e memória auditiva",
    },
    {
      title: "Diferente de Perda Auditiva",
      description: "Avalia processamento, não audição periférica",
    },
    {
      title: "Impacto Escolar",
      description: "Relaciona com dificuldades de aprendizagem",
    },
    {
      title: "Orientação para Audiologia",
      description: "Indica necessidade de avaliação completa",
    },
  ],
};
