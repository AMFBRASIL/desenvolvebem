import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const tdcQuestions: Question[] = [
  // PARTE 1 - COORDENAÇÃO MOTORA GROSSA (9 perguntas)
  {
    id: 1,
    category: "motora_grossa",
    text: "A criança apresenta dificuldade para correr, pular ou saltar?",
    tip: "Movimentos parecem desajeitados ou inseguros.",
  },
  {
    id: 2,
    category: "motora_grossa",
    text: "Tem problemas para subir ou descer escadas de forma coordenada?",
    tip: "Precisa de apoio, alterna pés com dificuldade.",
  },
  {
    id: 3,
    category: "motora_grossa",
    text: "Cai ou tropeça mais frequentemente que outras crianças?",
    tip: "Quedas frequentes sem razão aparente.",
  },
  {
    id: 4,
    category: "motora_grossa",
    text: "Tem dificuldade para pegar ou chutar bolas?",
    tip: "Falha frequentemente em esportes com bola.",
  },
  {
    id: 5,
    category: "motora_grossa",
    text: "Apresenta dificuldade para andar de bicicleta?",
    tip: "Demora muito mais que outras crianças para aprender.",
  },
  {
    id: 6,
    category: "motora_grossa",
    text: "Evita atividades físicas ou esportivas?",
    tip: "Prefere atividades sedentárias, evita brincadeiras ativas.",
  },
  {
    id: 7,
    category: "motora_grossa",
    text: "Tem dificuldade para manter equilíbrio?",
    tip: "Andar na linha, ficar em um pé só.",
  },
  {
    id: 8,
    category: "motora_grossa",
    text: "Os movimentos parecem 'duros' ou pouco fluidos?",
    tip: "Falta de suavidade nos movimentos.",
  },
  {
    id: 9,
    category: "motora_grossa",
    text: "Apresenta dificuldade em aulas de educação física?",
    tip: "Problemas com ginástica, jogos, atividades.",
  },
  // PARTE 2 - COORDENAÇÃO MOTORA FINA (9 perguntas)
  {
    id: 10,
    category: "motora_fina",
    text: "Tem dificuldade para segurar o lápis corretamente?",
    tip: "Pegada inadequada, muita força ou muito frouxa.",
  },
  {
    id: 11,
    category: "motora_fina",
    text: "A escrita é muito lenta ou ilegível?",
    tip: "Comparado com outras crianças da mesma idade.",
  },
  {
    id: 12,
    category: "motora_fina",
    text: "Tem dificuldade para usar tesoura?",
    tip: "Cortes irregulares, dificuldade para seguir linhas.",
  },
  {
    id: 13,
    category: "motora_fina",
    text: "Apresenta dificuldade para abotoar, amarrar ou fechar zíperes?",
    tip: "Tarefas de autocuidado que exigem precisão.",
  },
  {
    id: 14,
    category: "motora_fina",
    text: "Tem problemas para montar legos ou brinquedos pequenos?",
    tip: "Dificuldade com peças pequenas ou encaixes.",
  },
  {
    id: 15,
    category: "motora_fina",
    text: "Apresenta dificuldade para usar talheres adequadamente?",
    tip: "Comer com faca e garfo, usar colher sem derramar.",
  },
  {
    id: 16,
    category: "motora_fina",
    text: "Tem dificuldade para colorir dentro das linhas?",
    tip: "Controle do traçado em áreas delimitadas.",
  },
  {
    id: 17,
    category: "motora_fina",
    text: "Os desenhos são muito imaturos para a idade?",
    tip: "Comparado com o que é esperado para a faixa etária.",
  },
  {
    id: 18,
    category: "motora_fina",
    text: "Tem dificuldade para manipular objetos pequenos?",
    tip: "Moedas, botões, miçangas, peças pequenas.",
  },
  // PARTE 3 - PLANEJAMENTO MOTOR (7 perguntas)
  {
    id: 19,
    category: "planejamento_motor",
    text: "A criança tem dificuldade para aprender novas habilidades motoras?",
    tip: "Precisa de muito mais prática que os colegas.",
  },
  {
    id: 20,
    category: "planejamento_motor",
    text: "Apresenta dificuldade para imitar movimentos ou gestos?",
    tip: "Copiar danças, exercícios demonstrados.",
  },
  {
    id: 21,
    category: "planejamento_motor",
    text: "Tem problemas para planejar sequências de movimentos?",
    tip: "Passos de uma coreografia, sequência de exercícios.",
  },
  {
    id: 22,
    category: "planejamento_motor",
    text: "Apresenta dificuldade para se organizar no espaço?",
    tip: "Esbarra em móveis, não calcula distâncias.",
  },
  {
    id: 23,
    category: "planejamento_motor",
    text: "Os movimentos parecem descoordenados ou desorganizados?",
    tip: "Braços e pernas não trabalham bem juntos.",
  },
  {
    id: 24,
    category: "planejamento_motor",
    text: "Tem dificuldade para automatizar movimentos aprendidos?",
    tip: "Precisa pensar conscientemente em cada passo.",
  },
  {
    id: 25,
    category: "planejamento_motor",
    text: "Apresenta dificuldade com ritmo e tempo em movimentos?",
    tip: "Bater palmas no ritmo, seguir marcações musicais.",
  },
];

export const tdcAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const tdcCategories: CategoryConfig[] = [
  {
    key: "motora_grossa",
    label: "Coordenação Motora Grossa",
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    borderColor: "border-teal-200",
    textColor: "text-teal-700",
    gradient: "from-teal-500 to-teal-600",
  },
  {
    key: "motora_fina",
    label: "Coordenação Motora Fina",
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
    borderColor: "border-cyan-200",
    textColor: "text-cyan-700",
    gradient: "from-cyan-500 to-cyan-600",
  },
  {
    key: "planejamento_motor",
    label: "Planejamento Motor",
    color: "text-sky-600",
    bgColor: "bg-sky-50",
    borderColor: "border-sky-200",
    textColor: "text-sky-700",
    gradient: "from-sky-500 to-sky-600",
  },
];

export const tdcConfig = {
  id: "tdc",
  name: "TDC",
  fullName: "Transtorno do Desenvolvimento da Coordenação",
  description: "Avalia dificuldades na coordenação motora grossa, fina e planejamento motor que impactam atividades diárias.",
  shortDescription: "Triagem de Coordenação Motora",
  color: "teal",
  gradient: "from-teal-500 to-cyan-500",
  duration: "~10 minutos",
  ageRange: { min: 4, max: 16 },
  features: [
    {
      title: "Análise Completa",
      description: "Motricidade grossa, fina e planejamento",
    },
    {
      title: "Baseado no DSM-5",
      description: "Critérios diagnósticos reconhecidos",
    },
    {
      title: "Impacto Funcional",
      description: "Avalia atividades do dia a dia",
    },
    {
      title: "Orientação Terapêutica",
      description: "Indica necessidade de terapia ocupacional",
    },
  ],
};
