import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const ansiedadeQuestions: Question[] = [
  // ANSIEDADE GENERALIZADA (8 perguntas)
  {
    id: 1,
    category: "generalizada",
    text: "A criança se preocupa excessivamente com muitas coisas diferentes?",
    tip: "Preocupações com escola, saúde, família, futuro.",
  },
  {
    id: 2,
    category: "generalizada",
    text: "A criança tem dificuldade para controlar suas preocupações?",
    tip: "As preocupações parecem incontroláveis mesmo com reasseguramento.",
  },
  {
    id: 3,
    category: "generalizada",
    text: "A criança fica inquieta ou agitada quando está preocupada?",
    tip: "Observe comportamentos como roer unhas, balançar pernas.",
  },
  {
    id: 4,
    category: "generalizada",
    text: "A criança tem dificuldade para dormir por causa de preocupações?",
    tip: "Demora para adormecer, acorda durante a noite, pesadelos.",
  },
  {
    id: 5,
    category: "generalizada",
    text: "A criança apresenta tensão muscular ou dores (cabeça, barriga)?",
    tip: "Queixas físicas frequentes sem causa médica identificada.",
  },
  {
    id: 6,
    category: "generalizada",
    text: "A criança se cansa facilmente ou parece sempre exausta?",
    tip: "Fadiga que não é explicada por atividade física.",
  },
  {
    id: 7,
    category: "generalizada",
    text: "A criança tem dificuldade de concentração por causa de preocupações?",
    tip: "A mente parece 'em branco' ou muito ocupada com preocupações.",
  },
  {
    id: 8,
    category: "generalizada",
    text: "A criança fica irritada com facilidade?",
    tip: "Irritabilidade frequente, especialmente em situações de estresse.",
  },
  // ANSIEDADE SOCIAL (8 perguntas)
  {
    id: 9,
    category: "social",
    text: "A criança evita situações onde precisa interagir com pessoas desconhecidas?",
    tip: "Festas, eventos, lugares novos com pessoas novas.",
  },
  {
    id: 10,
    category: "social",
    text: "A criança tem medo de ser julgada ou avaliada negativamente pelos outros?",
    tip: "Preocupação intensa com o que os outros pensam.",
  },
  {
    id: 11,
    category: "social",
    text: "A criança evita falar em público ou participar de atividades na frente dos outros?",
    tip: "Apresentações na escola, leitura em voz alta, etc.",
  },
  {
    id: 12,
    category: "social",
    text: "A criança fica vermelha, sua ou tremendo em situações sociais?",
    tip: "Sintomas físicos visíveis de ansiedade social.",
  },
  {
    id: 13,
    category: "social",
    text: "A criança tem poucos amigos ou dificuldade para fazer amizades?",
    tip: "Por evitação, não por falta de interesse.",
  },
  {
    id: 14,
    category: "social",
    text: "A criança precisa de muito tempo para 'se soltar' com pessoas novas?",
    tip: "Demora significativa para se sentir confortável.",
  },
  {
    id: 15,
    category: "social",
    text: "A criança evita comer ou beber na frente dos outros?",
    tip: "Desconforto em refeitórios, festas, restaurantes.",
  },
  {
    id: 16,
    category: "social",
    text: "A criança evita usar banheiros públicos?",
    tip: "Medo de ser observada ou julgada.",
  },
  // ANSIEDADE DE SEPARAÇÃO (9 perguntas)
  {
    id: 17,
    category: "separacao",
    text: "A criança fica extremamente angustiada quando se separa dos pais?",
    tip: "Choro intenso, birras, agarrar-se aos pais.",
  },
  {
    id: 18,
    category: "separacao",
    text: "A criança tem medo de que algo ruim aconteça com os pais quando estão separados?",
    tip: "Preocupações com acidentes, doenças, morte.",
  },
  {
    id: 19,
    category: "separacao",
    text: "A criança se recusa a ir para a escola por medo de ficar longe dos pais?",
    tip: "Recusa escolar motivada por ansiedade de separação.",
  },
  {
    id: 20,
    category: "separacao",
    text: "A criança tem dificuldade para dormir sozinha ou longe de casa?",
    tip: "Precisa dormir com os pais, não consegue pernoitar fora.",
  },
  {
    id: 21,
    category: "separacao",
    text: "A criança tem pesadelos sobre separação dos pais?",
    tip: "Sonhos recorrentes sobre se perder ou perder os pais.",
  },
  {
    id: 22,
    category: "separacao",
    text: "A criança segue os pais pela casa constantemente?",
    tip: "Não consegue ficar em outro cômodo sozinha.",
  },
  {
    id: 23,
    category: "separacao",
    text: "A criança apresenta sintomas físicos (dor de barriga, cabeça) antes de separações?",
    tip: "Queixas que desaparecem quando a separação é cancelada.",
  },
  {
    id: 24,
    category: "separacao",
    text: "A criança liga constantemente para os pais quando está longe deles?",
    tip: "Necessidade excessiva de contato e reasseguramento.",
  },
  {
    id: 25,
    category: "separacao",
    text: "A criança se recusa a ficar com babás, avós ou outros cuidadores?",
    tip: "Apenas aceita ficar com os pais ou cuidadores específicos.",
  },
];

export const ansiedadeAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const ansiedadeCategories: CategoryConfig[] = [
  {
    key: "generalizada",
    label: "Ansiedade Generalizada",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
    gradient: "from-red-500 to-red-600",
  },
  {
    key: "social",
    label: "Ansiedade Social",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    gradient: "from-purple-500 to-purple-600",
  },
  {
    key: "separacao",
    label: "Ansiedade de Separação",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-200",
    textColor: "text-pink-700",
    gradient: "from-pink-500 to-pink-600",
  },
];

export const ansiedadeConfig = {
  id: "ansiedade",
  name: "Ansiedade Infantil",
  fullName: "Transtornos de Ansiedade na Infância",
  description: "Avalia sintomas de ansiedade generalizada, social e de separação em crianças e adolescentes.",
  shortDescription: "Teste de Triagem Ansiedade",
  color: "red",
  gradient: "from-red-500 to-rose-500",
  duration: "~10 minutos",
  ageRange: { min: 6, max: 17 },
  features: [
    {
      title: "3 Tipos de Ansiedade",
      description: "Generalizada, social e de separação",
    },
    {
      title: "Baseado no DSM-5",
      description: "Critérios diagnósticos atualizados",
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
