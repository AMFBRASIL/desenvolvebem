import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const tpvQuestions: Question[] = [
  // PARTE 1 - DISCRIMINAÇÃO VISUAL (8 perguntas)
  {
    id: 1,
    category: "discriminacao_visual",
    text: "A criança confunde letras visualmente parecidas (b/d, p/q, m/n)?",
    tip: "Observe na leitura e escrita.",
  },
  {
    id: 2,
    category: "discriminacao_visual",
    text: "Tem dificuldade para encontrar objetos entre outros semelhantes?",
    tip: "Encontrar uma meia específica, um brinquedo.",
  },
  {
    id: 3,
    category: "discriminacao_visual",
    text: "Apresenta dificuldade para perceber diferenças em imagens similares?",
    tip: "Jogos de 'encontre as diferenças'.",
  },
  {
    id: 4,
    category: "discriminacao_visual",
    text: "Confunde números parecidos (6/9, 2/5, 1/7)?",
    tip: "Na leitura de números ou cálculos.",
  },
  {
    id: 5,
    category: "discriminacao_visual",
    text: "Tem dificuldade para identificar formas ou padrões?",
    tip: "Reconhecer triângulos, quadrados, padrões em sequência.",
  },
  {
    id: 6,
    category: "discriminacao_visual",
    text: "Apresenta dificuldade com quebra-cabeças ou jogos de encaixe?",
    tip: "Problemas para identificar onde as peças vão.",
  },
  {
    id: 7,
    category: "discriminacao_visual",
    text: "Tem problemas para ler mapas ou diagramas?",
    tip: "Dificuldade em interpretar informações visuais espaciais.",
  },
  {
    id: 8,
    category: "discriminacao_visual",
    text: "Confunde palavras visualmente similares ao ler (casa/cada, bola/bota)?",
    tip: "Troca palavras parecidas graficamente.",
  },
  // PARTE 2 - MEMÓRIA VISUAL (7 perguntas)
  {
    id: 9,
    category: "memoria_visual",
    text: "Tem dificuldade para lembrar como as palavras são escritas?",
    tip: "Precisa ver a palavra várias vezes para memorizar.",
  },
  {
    id: 10,
    category: "memoria_visual",
    text: "Apresenta dificuldade para lembrar rostos ou lugares?",
    tip: "Não reconhece pessoas ou ambientes conhecidos.",
  },
  {
    id: 11,
    category: "memoria_visual",
    text: "Tem problemas para lembrar sequências visuais?",
    tip: "Ordem de imagens, padrões, rotinas visuais.",
  },
  {
    id: 12,
    category: "memoria_visual",
    text: "Dificuldade para copiar formas ou desenhos de memória?",
    tip: "Precisa olhar constantemente para copiar.",
  },
  {
    id: 13,
    category: "memoria_visual",
    text: "Tem problemas para lembrar onde guardou objetos?",
    tip: "Perde coisas frequentemente.",
  },
  {
    id: 14,
    category: "memoria_visual",
    text: "Apresenta dificuldade para visualizar mentalmente objetos ou situações?",
    tip: "Não consegue 'ver' na mente o que está descrevendo.",
  },
  {
    id: 15,
    category: "memoria_visual",
    text: "Tem problemas para aprender através de demonstrações visuais?",
    tip: "Precisa de mais repetições para aprender visualmente.",
  },
  // PARTE 3 - COORDENAÇÃO VISUO-MOTORA (7 perguntas)
  {
    id: 16,
    category: "visuomotora",
    text: "A criança tem dificuldade para copiar do quadro para o caderno?",
    tip: "Erros frequentes, lentidão, perda de linha.",
  },
  {
    id: 17,
    category: "visuomotora",
    text: "Apresenta dificuldade para escrever dentro das linhas?",
    tip: "Letras muito grandes, saindo dos espaços.",
  },
  {
    id: 18,
    category: "visuomotora",
    text: "Tem problemas com atividades que exigem coordenação olho-mão?",
    tip: "Cortar com tesoura, colorir dentro das linhas.",
  },
  {
    id: 19,
    category: "visuomotora",
    text: "Apresenta dificuldade para pegar objetos em movimento?",
    tip: "Bolas, brinquedos lançados.",
  },
  {
    id: 20,
    category: "visuomotora",
    text: "Tem problemas com alinhamento e organização espacial na escrita?",
    tip: "Espaços irregulares, colunas desalinhadas.",
  },
  {
    id: 21,
    category: "visuomotora",
    text: "Apresenta dificuldade em esportes que exigem rastreamento visual?",
    tip: "Tênis, badminton, beisebol.",
  },
  {
    id: 22,
    category: "visuomotora",
    text: "Tem dificuldade para seguir linhas ao ler?",
    tip: "Pula linhas, perde-se no texto.",
  },
];

export const tpvAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const tpvCategories: CategoryConfig[] = [
  {
    key: "discriminacao_visual",
    label: "Discriminação Visual",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    textColor: "text-yellow-700",
    gradient: "from-yellow-500 to-yellow-600",
  },
  {
    key: "memoria_visual",
    label: "Memória Visual",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-700",
    gradient: "from-amber-500 to-amber-600",
  },
  {
    key: "visuomotora",
    label: "Coordenação Visuo-Motora",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    textColor: "text-orange-700",
    gradient: "from-orange-500 to-orange-600",
  },
];

export const tpvConfig = {
  id: "tpv",
  name: "TPV",
  fullName: "Transtorno do Processamento Visual",
  description: "Avalia dificuldades na discriminação, memória visual e coordenação visuo-motora que afetam a aprendizagem.",
  shortDescription: "Triagem de Processamento Visual",
  color: "yellow",
  gradient: "from-yellow-500 to-amber-500",
  duration: "~8 minutos",
  ageRange: { min: 5, max: 16 },
  features: [
    {
      title: "Três Componentes",
      description: "Discriminação, memória e coordenação",
    },
    {
      title: "Diferente de Problemas Oculares",
      description: "Avalia processamento cerebral, não visão",
    },
    {
      title: "Impacto na Leitura",
      description: "Relaciona com dificuldades de alfabetização",
    },
    {
      title: "Orientação Multiprofissional",
      description: "Indica avaliação com especialistas",
    },
  ],
};
