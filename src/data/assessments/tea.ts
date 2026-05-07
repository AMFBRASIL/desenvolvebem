import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

export const teaQuestions: Question[] = [
  // COMUNICAÇÃO SOCIAL (15 perguntas)
  {
    id: 1,
    category: "comunicacao_social",
    text: "A criança mantém contato visual quando conversa com outras pessoas?",
    tip: "Observe se ela olha nos olhos durante conversas ou interações.",
  },
  {
    id: 2,
    category: "comunicacao_social",
    text: "A criança responde quando é chamada pelo nome?",
    tip: "Avalie se ela reage quando você chama, mesmo quando está focada em algo.",
  },
  {
    id: 3,
    category: "comunicacao_social",
    text: "A criança demonstra interesse em brincar com outras crianças da mesma idade?",
    tip: "Considere situações em parques, escola ou festas.",
  },
  {
    id: 4,
    category: "comunicacao_social",
    text: "A criança consegue entender expressões faciais e emoções dos outros?",
    tip: "Observe se ela percebe quando alguém está triste, feliz ou com raiva.",
  },
  {
    id: 5,
    category: "comunicacao_social",
    text: "A criança compartilha objetos ou experiências espontaneamente com os outros?",
    tip: "Por exemplo: mostrar um brinquedo, apontar para algo interessante.",
  },
  {
    id: 6,
    category: "comunicacao_social",
    text: "A criança consegue manter uma conversa de forma recíproca (ida e volta)?",
    tip: "Avalie se ela responde e faz perguntas naturalmente.",
  },
  {
    id: 7,
    category: "comunicacao_social",
    text: "A criança compreende piadas, sarcasmo ou expressões figuradas?",
    tip: "Considere frases como 'está chovendo canivetes' ou brincadeiras verbais.",
  },
  {
    id: 8,
    category: "comunicacao_social",
    text: "A criança demonstra empatia quando alguém está triste ou machucado?",
    tip: "Observe reações de consolo ou preocupação com os outros.",
  },
  {
    id: 9,
    category: "comunicacao_social",
    text: "A criança usa gestos naturalmente para se comunicar (acenar, apontar)?",
    tip: "Avalie se ela gesticula espontaneamente durante conversas.",
  },
  {
    id: 10,
    category: "comunicacao_social",
    text: "A criança adapta seu comportamento a diferentes situações sociais?",
    tip: "Por exemplo: comportar-se diferente em casa vs. escola vs. igreja.",
  },
  {
    id: 11,
    category: "comunicacao_social",
    text: "A criança participa de brincadeiras imaginativas ou de 'faz de conta'?",
    tip: "Considere brincar de casinha, super-heróis, médico, etc.",
  },
  {
    id: 12,
    category: "comunicacao_social",
    text: "A criança consegue fazer amizades e mantê-las ao longo do tempo?",
    tip: "Avalie a qualidade das amizades, não apenas a quantidade.",
  },
  {
    id: 13,
    category: "comunicacao_social",
    text: "A criança entende regras sociais implícitas (esperar a vez, respeitar espaço pessoal)?",
    tip: "Observe comportamentos em filas, conversas em grupo, etc.",
  },
  {
    id: 14,
    category: "comunicacao_social",
    text: "A criança modula o tom de voz adequadamente em diferentes contextos?",
    tip: "Fala muito alto, muito baixo, monótono ou inadequado para a situação?",
  },
  {
    id: 15,
    category: "comunicacao_social",
    text: "A criança demonstra interesse genuíno nas atividades e interesses dos outros?",
    tip: "Observe se ela faz perguntas sobre os outros ou só fala de si mesma.",
  },
  // COMPORTAMENTOS REPETITIVOS (13 perguntas)
  {
    id: 16,
    category: "comportamentos_repetitivos",
    text: "A criança tem movimentos repetitivos (balançar mãos, girar, pular)?",
    tip: "Observe movimentos estereotipados feitos regularmente.",
  },
  {
    id: 17,
    category: "comportamentos_repetitivos",
    text: "A criança insiste em seguir rotinas rígidas e fica muito perturbada com mudanças?",
    tip: "Considere reações a mudanças no percurso, horários ou atividades.",
  },
  {
    id: 18,
    category: "comportamentos_repetitivos",
    text: "A criança tem interesses muito intensos e restritos em assuntos específicos?",
    tip: "Por exemplo: dinossauros, trens, números, datas, um desenho específico.",
  },
  {
    id: 19,
    category: "comportamentos_repetitivos",
    text: "A criança usa brinquedos de forma incomum (girar rodas, alinhar objetos)?",
    tip: "Observe se ela brinca com a função pretendida do brinquedo.",
  },
  {
    id: 20,
    category: "comportamentos_repetitivos",
    text: "A criança repete frases ou palavras (ecolalia)?",
    tip: "Pode ser repetição imediata ou de algo ouvido anteriormente.",
  },
  {
    id: 21,
    category: "comportamentos_repetitivos",
    text: "A criança tem rituais ou sequências que precisa seguir rigidamente?",
    tip: "Por exemplo: mesma ordem para vestir, comer, entrar em locais.",
  },
  {
    id: 22,
    category: "comportamentos_repetitivos",
    text: "A criança demonstra reações intensas a sons, luzes, texturas ou cheiros?",
    tip: "Tanto hipersensibilidade quanto busca exagerada por estímulos.",
  },
  {
    id: 23,
    category: "comportamentos_repetitivos",
    text: "A criança fica fixada em partes de objetos em vez do objeto inteiro?",
    tip: "Por exemplo: olhar apenas as rodas do carrinho, não o carrinho.",
  },
  {
    id: 24,
    category: "comportamentos_repetitivos",
    text: "A criança tem dificuldade em aceitar alimentos com certas texturas?",
    tip: "Considere seletividade alimentar extrema.",
  },
  {
    id: 25,
    category: "comportamentos_repetitivos",
    text: "A criança precisa que as coisas estejam sempre no mesmo lugar?",
    tip: "Observe reações quando objetos são movidos ou mudados.",
  },
  {
    id: 26,
    category: "comportamentos_repetitivos",
    text: "A criança apresenta movimentos ou posturas corporais incomuns?",
    tip: "Andar na ponta dos pés, posturas estranhas, movimentos de cabeça.",
  },
  {
    id: 27,
    category: "comportamentos_repetitivos",
    text: "A criança faz perguntas repetitivas sobre os mesmos assuntos?",
    tip: "Mesmo já sabendo a resposta, continua perguntando.",
  },
  {
    id: 28,
    category: "comportamentos_repetitivos",
    text: "A criança tem dificuldade com transições entre atividades?",
    tip: "Observe mudanças de uma tarefa para outra, sair de casa, etc.",
  },
  // DESENVOLVIMENTO (12 perguntas)
  {
    id: 29,
    category: "desenvolvimento",
    text: "O desenvolvimento da fala ocorreu dentro do esperado para a idade?",
    tip: "Primeiras palavras por volta de 1 ano, frases aos 2 anos.",
  },
  {
    id: 30,
    category: "desenvolvimento",
    text: "A criança desenvolveu habilidades motoras (sentar, andar) na idade esperada?",
    tip: "Considere marcos do desenvolvimento motor.",
  },
  {
    id: 31,
    category: "desenvolvimento",
    text: "A criança demonstra habilidades de autonomia adequadas para a idade?",
    tip: "Vestir-se, comer sozinha, usar o banheiro, etc.",
  },
  {
    id: 32,
    category: "desenvolvimento",
    text: "A criança consegue regular suas emoções adequadamente para a idade?",
    tip: "Birras intensas, dificuldade de se acalmar, explosões emocionais.",
  },
  {
    id: 33,
    category: "desenvolvimento",
    text: "A criança tem consciência de perigo apropriada para a idade?",
    tip: "Avalie comportamentos de risco ou falta de noção de perigo.",
  },
  {
    id: 34,
    category: "desenvolvimento",
    text: "A criança consegue seguir instruções adequadas para sua idade?",
    tip: "Instruções simples ou múltiplas, dependendo da idade.",
  },
  {
    id: 35,
    category: "desenvolvimento",
    text: "A criança demonstra preferência por brincar sozinha em vez de com outros?",
    tip: "Observe padrões consistentes de isolamento social.",
  },
  {
    id: 36,
    category: "desenvolvimento",
    text: "A criança apresenta sono ou alimentação muito irregulares?",
    tip: "Dificuldades persistentes com rotinas básicas.",
  },
  {
    id: 37,
    category: "desenvolvimento",
    text: "A criança apresentou regressão em habilidades já adquiridas?",
    tip: "Perda de palavras, habilidades sociais ou outras capacidades.",
  },
  {
    id: 38,
    category: "desenvolvimento",
    text: "A criança tem habilidades muito avançadas em algumas áreas e atrasadas em outras?",
    tip: "Por exemplo: memória excepcional mas dificuldade social.",
  },
  {
    id: 39,
    category: "desenvolvimento",
    text: "A criança demonstra medo ou ansiedade excessivos em situações cotidianas?",
    tip: "Medos que parecem intensos demais ou fora do comum.",
  },
  {
    id: 40,
    category: "desenvolvimento",
    text: "Os comportamentos observados afetam significativamente o dia a dia da família?",
    tip: "Impacto nas atividades diárias, escola, relações familiares.",
  },
];

export const teaAnswerOptions: AnswerOption[] = [
  { value: 0, label: "Sempre/Sim", color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
  { value: 1, label: "Frequentemente", color: "bg-teal-100 border-teal-300 text-teal-700" },
  { value: 2, label: "Às vezes", color: "bg-amber-100 border-amber-300 text-amber-700" },
  { value: 3, label: "Raramente", color: "bg-orange-100 border-orange-300 text-orange-700" },
  { value: 4, label: "Nunca/Não", color: "bg-rose-100 border-rose-300 text-rose-700" },
];

export const teaCategories: CategoryConfig[] = [
  {
    key: "comunicacao_social",
    label: "Comunicação Social",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    gradient: "from-blue-500 to-blue-600",
  },
  {
    key: "comportamentos_repetitivos",
    label: "Comportamentos Repetitivos",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    gradient: "from-purple-500 to-purple-600",
  },
  {
    key: "desenvolvimento",
    label: "Desenvolvimento",
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    borderColor: "border-teal-200",
    textColor: "text-teal-700",
    gradient: "from-teal-500 to-teal-600",
  },
];

export const teaConfig = {
  id: "tea",
  name: "TEA",
  fullName: "Transtorno do Espectro Autista",
  description: "Avalia padrões de comunicação social, comportamentos repetitivos e aspectos do desenvolvimento.",
  shortDescription: "Teste de Triagem TEA",
  color: "blue",
  gradient: "from-blue-500 to-indigo-500",
  duration: "~15 minutos",
  ageRange: { min: 2, max: 18 },
  features: [
    {
      title: "Baseado no DSM-5",
      description: "Critérios diagnósticos atualizados para TEA",
    },
    {
      title: "3 Áreas Avaliadas",
      description: "Comunicação, comportamentos e desenvolvimento",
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
