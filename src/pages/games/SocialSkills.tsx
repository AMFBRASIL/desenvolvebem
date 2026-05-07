import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Users, Check, X, MessageCircle, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface SocialScenario {
  id: number;
  scene: string;
  emoji: string;
  context: string;
  question: string;
  options: { text: string; isCorrect: boolean; feedback: string }[];
}

const SCENARIOS: SocialScenario[] = [
  {
    id: 1,
    scene: 'Na escola',
    emoji: '🏫',
    context: 'Um colega deixou cair todos os livros no chão do corredor.',
    question: 'O que você deveria fazer?',
    options: [
      { text: 'Rir da situação', isCorrect: false, feedback: 'Isso pode magoar os sentimentos do seu colega.' },
      { text: 'Ajudar a pegar os livros', isCorrect: true, feedback: 'Ótimo! Ajudar os outros é uma atitude gentil.' },
      { text: 'Ignorar e continuar andando', isCorrect: false, feedback: 'Seria mais gentil oferecer ajuda.' },
      { text: 'Contar para os outros', isCorrect: false, feedback: 'Isso pode envergonhar seu colega.' },
    ],
  },
  {
    id: 2,
    scene: 'No parquinho',
    emoji: '🛝',
    context: 'Você quer brincar no balanço, mas outra criança está usando.',
    question: 'Qual é a melhor forma de agir?',
    options: [
      { text: 'Empurrar a criança', isCorrect: false, feedback: 'Nunca devemos usar a força.' },
      { text: 'Chorar até conseguir', isCorrect: false, feedback: 'Há formas melhores de resolver isso.' },
      { text: 'Pedir educadamente para esperar', isCorrect: true, feedback: 'Perfeito! Pedir com educação e esperar sua vez é a melhor opção.' },
      { text: 'Ir embora triste', isCorrect: false, feedback: 'Você pode pedir para ser o próximo!' },
    ],
  },
  {
    id: 3,
    scene: 'Em casa',
    emoji: '🏠',
    context: 'Sua mãe parece muito cansada depois do trabalho.',
    question: 'Como você pode demonstrar que se importa?',
    options: [
      { text: 'Pedir para jogar videogame', isCorrect: false, feedback: 'Talvez não seja o melhor momento.' },
      { text: 'Perguntar se ela precisa de ajuda', isCorrect: true, feedback: 'Excelente! Mostrar preocupação é muito carinhoso.' },
      { text: 'Reclamar que está entediado', isCorrect: false, feedback: 'Isso pode deixá-la mais cansada.' },
      { text: 'Ligar a TV bem alto', isCorrect: false, feedback: 'Barulho alto pode incomodar quem está cansado.' },
    ],
  },
  {
    id: 4,
    scene: 'Na festa de aniversário',
    emoji: '🎂',
    context: 'Você ganhou um presente que não gostou muito.',
    question: 'O que você deveria dizer?',
    options: [
      { text: '"Não gostei desse presente"', isCorrect: false, feedback: 'Isso pode magoar quem deu o presente.' },
      { text: '"Obrigado pelo presente!"', isCorrect: true, feedback: 'Perfeito! Agradecer é sempre a melhor opção.' },
      { text: 'Fazer cara feia', isCorrect: false, feedback: 'Nossas expressões também comunicam.' },
      { text: 'Jogar o presente no chão', isCorrect: false, feedback: 'Isso seria muito desrespeitoso.' },
    ],
  },
  {
    id: 5,
    scene: 'Na sala de aula',
    emoji: '✏️',
    context: 'Você percebeu que seu amigo está triste porque tirou nota baixa.',
    question: 'Como você pode ajudar?',
    options: [
      { text: 'Dizer "Eu tirei nota alta!"', isCorrect: false, feedback: 'Isso pode fazê-lo se sentir pior.' },
      { text: 'Falar para todos da nota dele', isCorrect: false, feedback: 'Isso seria invasivo e indelicado.' },
      { text: 'Oferecer para estudar junto', isCorrect: true, feedback: 'Ótima ideia! Apoiar os amigos é muito importante.' },
      { text: 'Ignorar como ele se sente', isCorrect: false, feedback: 'Amigos se preocupam uns com os outros.' },
    ],
  },
  {
    id: 6,
    scene: 'No restaurante',
    emoji: '🍽️',
    context: 'O garçom trouxe o pedido errado.',
    question: 'Qual é a forma educada de resolver?',
    options: [
      { text: 'Gritar com o garçom', isCorrect: false, feedback: 'Gritar nunca é a solução.' },
      { text: 'Comer mesmo assim', isCorrect: false, feedback: 'Você pode pedir educadamente.' },
      { text: 'Avisar com educação sobre o erro', isCorrect: true, feedback: 'Perfeito! Comunicar com respeito resolve problemas.' },
      { text: 'Sair sem pagar', isCorrect: false, feedback: 'Isso seria desonesto.' },
    ],
  },
  {
    id: 7,
    scene: 'No ônibus',
    emoji: '🚌',
    context: 'Uma pessoa idosa entrou e não há lugares vazios.',
    question: 'O que você deveria fazer?',
    options: [
      { text: 'Fingir que está dormindo', isCorrect: false, feedback: 'Ajudar idosos é importante.' },
      { text: 'Oferecer seu lugar', isCorrect: true, feedback: 'Excelente! Respeitar os mais velhos é muito importante.' },
      { text: 'Olhar para o celular', isCorrect: false, feedback: 'Prestar atenção ao redor é importante.' },
      { text: 'Esperar outros oferecerem', isCorrect: false, feedback: 'Você pode tomar a iniciativa!' },
    ],
  },
  {
    id: 8,
    scene: 'Na internet',
    emoji: '💻',
    context: 'Alguém postou uma foto sua sem pedir permissão.',
    question: 'Qual é a melhor forma de lidar?',
    options: [
      { text: 'Postar algo ruim sobre a pessoa', isCorrect: false, feedback: 'Vingança não é uma boa solução.' },
      { text: 'Pedir para remover educadamente', isCorrect: true, feedback: 'Ótimo! Comunicar seus limites é importante.' },
      { text: 'Bloquear sem explicar', isCorrect: false, feedback: 'Conversar primeiro pode resolver.' },
      { text: 'Chorar e não fazer nada', isCorrect: false, feedback: 'Você tem o direito de pedir para remover.' },
    ],
  },
];

export default function SocialSkills() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const currentScenario = SCENARIOS[currentIndex];

  const startGame = useCallback(() => {
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setIsPlaying(true);
    setShowComplete(false);
    setSelectedOption(null);
    setShowFeedback(false);
  }, []);

  const handleRestart = () => {
    setLevel(1);
    setTimeElapsed(0);
    startGame();
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !showComplete) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, showComplete]);

  const handleOptionSelect = (index: number) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(index);
    setShowFeedback(true);

    const isCorrect = currentScenario.options[index].isCorrect;

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setScore((prev) => prev + 20);
      
      if ((correctCount + 1) % 3 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    }

    setTimeout(() => {
      if (currentIndex < SCENARIOS.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setSelectedOption(null);
        setShowFeedback(false);
      } else {
        setShowComplete(true);
      }
    }, 3000);
  };

  const selectedAnswer = selectedOption !== null ? currentScenario.options[selectedOption] : null;

  return (
    <GameLayout
      title="Habilidades Sociais"
      description="Cenários interativos para praticar comunicação, empatia e interação social."
      targetAreas={['TEA', 'Ansiedade', 'Comunicação']}
      ageRange="5-16 anos"
      difficulty="Médio"
      gradientClass="from-fuchsia-500 to-purple-600"
      icon={Users}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Leia cada cenário social com atenção',
        'Pense em como você se sentiria na situação',
        'Escolha a melhor forma de agir',
        'Aprenda com o feedback de cada escolha',
        'Pratique empatia e comunicação!'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Cenário {currentIndex + 1} de {SCENARIOS.length}</span>
            <span className="flex items-center gap-1">
              <Heart className="w-4 h-4 text-pink-500" />
              {correctCount} respostas empáticas
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-fuchsia-500 to-purple-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / SCENARIOS.length) * 100}%` }}
            />
          </div>
        </div>

        {currentScenario && (
          <motion.div
            key={currentScenario.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-6 border shadow-lg"
          >
            {/* Scene Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-2xl">
                {currentScenario.emoji}
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{currentScenario.scene}</span>
                <h3 className="font-semibold">Situação Social</h3>
              </div>
            </div>

            {/* Context */}
            <div className="bg-muted rounded-xl p-4 mb-6">
              <p className="text-lg">{currentScenario.context}</p>
            </div>

            {/* Question */}
            <div className="flex items-center gap-2 mb-4">
              <MessageCircle className="w-5 h-5 text-primary" />
              <h4 className="font-medium">{currentScenario.question}</h4>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentScenario.options.map((option, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={cn(
                    "w-full p-4 rounded-xl border-2 text-left transition-all",
                    selectedOption === null && "hover:border-primary hover:bg-primary/5 cursor-pointer",
                    selectedOption === index && option.isCorrect && "border-green-500 bg-green-50",
                    selectedOption === index && !option.isCorrect && "border-red-500 bg-red-50",
                    selectedOption !== null && option.isCorrect && "border-green-500 bg-green-50",
                    selectedOption !== null && selectedOption !== index && !option.isCorrect && "opacity-50"
                  )}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                      selectedOption === index && option.isCorrect && "bg-green-500 text-white",
                      selectedOption === index && !option.isCorrect && "bg-red-500 text-white",
                      selectedOption !== null && option.isCorrect && selectedOption !== index && "bg-green-500 text-white",
                      selectedOption === null && "bg-muted"
                    )}>
                      {selectedOption !== null && option.isCorrect ? (
                        <Check className="w-4 h-4" />
                      ) : selectedOption === index && !option.isCorrect ? (
                        <X className="w-4 h-4" />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </div>
                    <span className={cn(
                      "font-medium",
                      selectedOption === index && option.isCorrect && "text-green-700",
                      selectedOption === index && !option.isCorrect && "text-red-700"
                    )}>
                      {option.text}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {showFeedback && selectedAnswer && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    "mt-4 p-4 rounded-xl",
                    selectedAnswer.isCorrect ? "bg-green-100" : "bg-amber-100"
                  )}
                >
                  <p className={cn(
                    "text-sm",
                    selectedAnswer.isCorrect ? "text-green-700" : "text-amber-700"
                  )}>
                    <span className="font-semibold">
                      {selectedAnswer.isCorrect ? '✓ Ótima escolha! ' : '💡 Dica: '}
                    </span>
                    {selectedAnswer.feedback}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Complete Modal */}
        <AnimatePresence>
          {showComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-card rounded-2xl p-8 max-w-sm w-full text-center border shadow-xl"
              >
                <div className="text-6xl mb-4">🤝</div>
                <h2 className="text-2xl font-bold mb-2">Treino Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Suas habilidades sociais estão cada vez melhores!
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-500">{correctCount}/{SCENARIOS.length}</div>
                    <div className="text-xs text-muted-foreground">Respostas Empáticas</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-fuchsia-500 to-purple-600">
                  Jogar Novamente
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameLayout>
  );
}
