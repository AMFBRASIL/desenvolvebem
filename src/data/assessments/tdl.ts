import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const tdlQuestions: Question[] = [
  // PARTE 1 - COMPREENSÃO (8 perguntas)
  {
    id: 1,
    category: "compreensao",
    text: "A criança tem dificuldade para entender instruções com múltiplos passos?",
    tip: "Ex: 'Pegue o livro, coloque na mesa e sente-se'.",
  },
  {
    id: 2,
    category: "compreensao",
    text: "Precisa de mais tempo que outras crianças para processar o que ouve?",
    tip: "Demora para responder ou pede para repetir.",
  },
  {
    id: 3,
    category: "compreensao",
    text: "Tem dificuldade para entender histórias ou narrativas?",
    tip: "Dificuldade em seguir enredo ou responder perguntas sobre a história.",
  },
  {
    id: 4,
    category: "compreensao",
    text: "Confunde palavras com sons parecidos?",
    tip: "Ex: confunde 'pato' com 'gato'.",
  },
  {
    id: 5,
    category: "compreensao",
    text: "Tem dificuldade com linguagem figurada (metáforas, expressões)?",
    tip: "Interpreta 'chovendo canivetes' literalmente.",
  },
  {
    id: 6,
    category: "compreensao",
    text: "Apresenta dificuldade para seguir conversas em grupo?",
    tip: "Perde o fio da conversa com múltiplos falantes.",
  },
  {
    id: 7,
    category: "compreensao",
    text: "Tem dificuldade para entender perguntas complexas (por quê, como)?",
    tip: "Perguntas simples (quem, o quê) são mais fáceis.",
  },
  {
    id: 8,
    category: "compreensao",
    text: "Depende muito de pistas visuais para entender a linguagem?",
    tip: "Entende melhor quando há gestos ou demonstrações.",
  },
  // PARTE 2 - EXPRESSÃO (10 perguntas)
  {
    id: 9,
    category: "expressao",
    text: "Tem vocabulário limitado para a idade?",
    tip: "Usa poucas palavras ou sempre as mesmas.",
  },
  {
    id: 10,
    category: "expressao",
    text: "Comete erros gramaticais frequentes na fala?",
    tip: "Erros de concordância, tempos verbais, plural.",
  },
  {
    id: 11,
    category: "expressao",
    text: "Tem dificuldade para formar frases completas?",
    tip: "Frases curtas, telegráficas ou fragmentadas.",
  },
  {
    id: 12,
    category: "expressao",
    text: "Encontra dificuldade para achar a palavra certa?",
    tip: "Fala 'aquela coisa' ou descreve ao invés de nomear.",
  },
  {
    id: 13,
    category: "expressao",
    text: "Tem dificuldade para contar histórias de forma organizada?",
    tip: "Narrativas confusas, sem sequência lógica.",
  },
  {
    id: 14,
    category: "expressao",
    text: "Usa frases muito simples comparado aos colegas?",
    tip: "Estruturas frasais menos complexas.",
  },
  {
    id: 15,
    category: "expressao",
    text: "Tem dificuldade para explicar suas ideias ou o que aconteceu?",
    tip: "Não consegue se fazer entender facilmente.",
  },
  {
    id: 16,
    category: "expressao",
    text: "Apresenta dificuldade com pronomes (eu/você, ele/ela)?",
    tip: "Confunde ou evita usar pronomes.",
  },
  {
    id: 17,
    category: "expressao",
    text: "A fala parece imatura para a idade?",
    tip: "Modo de falar de criança mais nova.",
  },
  {
    id: 18,
    category: "expressao",
    text: "Tem dificuldade para aprender novas palavras?",
    tip: "Precisa de muita repetição para incorporar vocabulário.",
  },
  // PARTE 3 - PRAGMÁTICA (7 perguntas)
  {
    id: 19,
    category: "pragmatica",
    text: "Tem dificuldade para manter uma conversa de forma adequada?",
    tip: "Não faz perguntas, não mantém o tópico.",
  },
  {
    id: 20,
    category: "pragmatica",
    text: "Interrompe ou fala fora de hora nas conversas?",
    tip: "Dificuldade com turnos conversacionais.",
  },
  {
    id: 21,
    category: "pragmatica",
    text: "Tem dificuldade para adaptar a linguagem ao contexto?",
    tip: "Fala igual com professor e amigos.",
  },
  {
    id: 22,
    category: "pragmatica",
    text: "Dá respostas que não parecem conectadas à pergunta?",
    tip: "Respostas tangenciais ou fora do assunto.",
  },
  {
    id: 23,
    category: "pragmatica",
    text: "Tem dificuldade para entender piadas ou sarcasmo?",
    tip: "Não percebe quando alguém está brincando.",
  },
  {
    id: 24,
    category: "pragmatica",
    text: "Apresenta dificuldade para iniciar conversas apropriadamente?",
    tip: "Começa a falar sem contexto adequado.",
  },
  {
    id: 25,
    category: "pragmatica",
    text: "Tem dificuldade para fazer amigos devido à comunicação?",
    tip: "Problemas de linguagem afetam socialização.",
  },
];

export const tdlAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const tdlCategories: CategoryConfig[] = [
  {
    key: "compreensao",
    label: "Compreensão",
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
    borderColor: "border-cyan-200",
    textColor: "text-cyan-700",
    gradient: "from-cyan-500 to-cyan-600",
  },
  {
    key: "expressao",
    label: "Expressão",
    color: "text-sky-600",
    bgColor: "bg-sky-50",
    borderColor: "border-sky-200",
    textColor: "text-sky-700",
    gradient: "from-sky-500 to-sky-600",
  },
  {
    key: "pragmatica",
    label: "Pragmática",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    gradient: "from-blue-500 to-blue-600",
  },
];

export const tdlConfig = {
  id: "tdl",
  name: "TDL",
  fullName: "Transtorno do Desenvolvimento da Linguagem",
  description: "Avalia dificuldades de compreensão, expressão e uso social da linguagem que impactam o desenvolvimento comunicativo.",
  shortDescription: "Triagem de Transtorno da Linguagem",
  color: "cyan",
  gradient: "from-cyan-500 to-blue-500",
  duration: "~10 minutos",
  ageRange: { min: 3, max: 12 },
  features: [
    {
      title: "Três Dimensões",
      description: "Compreensão, expressão e pragmática",
    },
    {
      title: "Terminologia Atualizada",
      description: "Conforme consenso internacional (CATALISE)",
    },
    {
      title: "Diferenciação Diagnóstica",
      description: "Ajuda a distinguir de outros transtornos",
    },
    {
      title: "Indicação para Fono",
      description: "Orienta busca por avaliação especializada",
    },
  ],
};
