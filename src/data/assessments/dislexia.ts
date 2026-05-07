import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const dislexiaQuestions: Question[] = [
  // LEITURA (10 perguntas)
  {
    id: 1,
    category: "leitura",
    text: "A criança tem dificuldade para aprender a ler comparado a outras crianças da mesma idade?",
    tip: "Compare com colegas de classe ou irmãos na mesma idade.",
  },
  {
    id: 2,
    category: "leitura",
    text: "A criança confunde letras de aparência semelhante (b/d, p/q, m/n)?",
    tip: "Observe erros recorrentes na escrita e leitura.",
  },
  {
    id: 3,
    category: "leitura",
    text: "A criança lê de forma lenta e trabalhosa, palavra por palavra?",
    tip: "Avalie a fluência durante a leitura em voz alta.",
  },
  {
    id: 4,
    category: "leitura",
    text: "A criança pula linhas ou perde o lugar durante a leitura?",
    tip: "Observe se usa o dedo para acompanhar a leitura.",
  },
  {
    id: 5,
    category: "leitura",
    text: "A criança tem dificuldade para entender o que leu?",
    tip: "Avalie a compreensão fazendo perguntas sobre o texto.",
  },
  {
    id: 6,
    category: "leitura",
    text: "A criança evita atividades que envolvem leitura?",
    tip: "Observe relutância em ler livros, rótulos ou instruções.",
  },
  {
    id: 7,
    category: "leitura",
    text: "A criança inverte ou omite letras/sílabas ao ler palavras?",
    tip: "Por exemplo: ler 'sol' como 'los' ou 'pra' como 'par'.",
  },
  {
    id: 8,
    category: "leitura",
    text: "A criança tem dificuldade para reconhecer palavras que já aprendeu?",
    tip: "Palavras comuns que não são reconhecidas automaticamente.",
  },
  {
    id: 9,
    category: "leitura",
    text: "A criança apresenta cansaço ou dor de cabeça após leitura?",
    tip: "Queixas físicas associadas a atividades de leitura.",
  },
  {
    id: 10,
    category: "leitura",
    text: "A criança tem dificuldade para ler em voz alta com entonação adequada?",
    tip: "Observe ritmo, pontuação e expressividade.",
  },
  // ESCRITA (10 perguntas)
  {
    id: 11,
    category: "escrita",
    text: "A criança comete muitos erros ortográficos, mesmo em palavras simples?",
    tip: "Erros persistentes mesmo após correções.",
  },
  {
    id: 12,
    category: "escrita",
    text: "A criança tem letra ilegível ou muito irregular?",
    tip: "Dificuldade em manter tamanho e forma consistentes.",
  },
  {
    id: 13,
    category: "escrita",
    text: "A criança demora muito mais que os colegas para copiar textos?",
    tip: "Velocidade de cópia significativamente menor.",
  },
  {
    id: 14,
    category: "escrita",
    text: "A criança tem dificuldade para organizar ideias ao escrever textos?",
    tip: "Textos desorganizados, sem início, meio e fim claros.",
  },
  {
    id: 15,
    category: "escrita",
    text: "A criança escreve a mesma palavra de formas diferentes no mesmo texto?",
    tip: "Inconsistência na escrita de palavras conhecidas.",
  },
  {
    id: 16,
    category: "escrita",
    text: "A criança tem dificuldade com pontuação e acentuação?",
    tip: "Omissão ou uso incorreto de vírgulas, pontos e acentos.",
  },
  {
    id: 17,
    category: "escrita",
    text: "A criança evita atividades de escrita ou fica muito frustrada?",
    tip: "Resistência ou reações emocionais negativas.",
  },
  {
    id: 18,
    category: "escrita",
    text: "A criança tem dificuldade para escrever da esquerda para a direita consistentemente?",
    tip: "Observe a direção da escrita e organização no papel.",
  },
  {
    id: 19,
    category: "escrita",
    text: "A criança segura o lápis de forma muito apertada ou incorreta?",
    tip: "Preensão que causa cansaço ou dificuldade motora.",
  },
  {
    id: 20,
    category: "escrita",
    text: "A criança tem dificuldade em espaçar palavras adequadamente?",
    tip: "Palavras muito juntas ou muito separadas.",
  },
  // PROCESSAMENTO FONOLÓGICO (10 perguntas)
  {
    id: 21,
    category: "fonologia",
    text: "A criança teve atraso para começar a falar?",
    tip: "Primeiras palavras significativamente depois de 1 ano.",
  },
  {
    id: 22,
    category: "fonologia",
    text: "A criança tem dificuldade para rimar palavras?",
    tip: "Brincadeiras como 'mão/pão/cão' são difíceis.",
  },
  {
    id: 23,
    category: "fonologia",
    text: "A criança confunde sons parecidos (f/v, p/b, t/d)?",
    tip: "Dificuldade em distinguir sons semelhantes.",
  },
  {
    id: 24,
    category: "fonologia",
    text: "A criança tem dificuldade para separar palavras em sílabas?",
    tip: "Bater palmas para cada sílaba, por exemplo.",
  },
  {
    id: 25,
    category: "fonologia",
    text: "A criança troca letras ao falar (trocas fonológicas)?",
    tip: "Por exemplo: 'copo' por 'topo', 'faca' por 'vaca'.",
  },
  {
    id: 26,
    category: "fonologia",
    text: "A criança tem dificuldade para aprender músicas ou poemas?",
    tip: "Dificuldade em memorizar letras e ritmos.",
  },
  {
    id: 27,
    category: "fonologia",
    text: "A criança tem dificuldade para identificar o primeiro som de uma palavra?",
    tip: "Por exemplo: qual o primeiro som de 'bola'?",
  },
  {
    id: 28,
    category: "fonologia",
    text: "A criança pronuncia palavras longas incorretamente?",
    tip: "Dificuldade com palavras de várias sílabas.",
  },
  {
    id: 29,
    category: "fonologia",
    text: "A criança tem dificuldade para lembrar sequências (dias da semana, meses)?",
    tip: "Sequências verbais que exigem memória.",
  },
  {
    id: 30,
    category: "fonologia",
    text: "A criança tem dificuldade para seguir instruções verbais?",
    tip: "Instruções com múltiplos passos são especialmente difíceis.",
  },
];

export const dislexiaAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Nunca", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Raramente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Frequentemente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Sempre", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const dislexiaCategories: CategoryConfig[] = [
  {
    key: "leitura",
    label: "Leitura",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-700",
    gradient: "from-amber-500 to-amber-600",
  },
  {
    key: "escrita",
    label: "Escrita",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    textColor: "text-orange-700",
    gradient: "from-orange-500 to-orange-600",
  },
  {
    key: "fonologia",
    label: "Processamento Fonológico",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
    gradient: "from-red-500 to-red-600",
  },
];

export const dislexiaConfig = {
  id: "dislexia",
  name: "Dislexia",
  fullName: "Transtorno Específico de Aprendizagem com Prejuízo na Leitura",
  description: "Avalia dificuldades na leitura, escrita e processamento fonológico.",
  shortDescription: "Teste de Triagem Dislexia",
  color: "amber",
  gradient: "from-amber-500 to-orange-500",
  duration: "~12 minutos",
  ageRange: { min: 6, max: 14 },
  features: [
    {
      title: "Avaliação Completa",
      description: "Leitura, escrita e processamento fonológico",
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
