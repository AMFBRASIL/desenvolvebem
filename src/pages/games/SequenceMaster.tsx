import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Target, Check, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface SequenceChallenge {
  id: number;
  type: 'visual' | 'story' | 'number';
  items: string[];
  correctOrder: number[];
  instruction: string;
}

const CHALLENGES: SequenceChallenge[] = [
  {
    id: 1, type: 'visual',
    items: ['🌱', '🌿', '🌳'],
    correctOrder: [0, 1, 2],
    instruction: 'Coloque em ordem: do menor para o maior',
  },
  {
    id: 2, type: 'story',
    items: ['Acordar', 'Escovar os dentes', 'Tomar café', 'Ir para escola'],
    correctOrder: [0, 1, 2, 3],
    instruction: 'Organize a rotina da manhã',
  },
  {
    id: 3, type: 'visual',
    items: ['🥚', '🐣', '🐥', '🐔'],
    correctOrder: [0, 1, 2, 3],
    instruction: 'Ordene o ciclo de vida da galinha',
  },
  {
    id: 4, type: 'number',
    items: ['3º', '1º', '2º', '4º'],
    correctOrder: [1, 2, 0, 3],
    instruction: 'Organize os números ordinais',
  },
  {
    id: 5, type: 'story',
    items: ['Misturar ingredientes', 'Assar no forno', 'Comprar ingredientes', 'Comer o bolo'],
    correctOrder: [2, 0, 1, 3],
    instruction: 'Ordene os passos para fazer um bolo',
  },
  {
    id: 6, type: 'visual',
    items: ['🌑', '🌓', '🌕', '🌗'],
    correctOrder: [0, 1, 2, 3],
    instruction: 'Ordene as fases da lua',
  },
  {
    id: 7, type: 'story',
    items: ['Vestir a roupa', 'Tomar banho', 'Secar com toalha', 'Tirar a roupa'],
    correctOrder: [3, 1, 2, 0],
    instruction: 'Organize os passos do banho',
  },
  {
    id: 8, type: 'visual',
    items: ['☀️', '🌅', '🌃', '🌙'],
    correctOrder: [1, 0, 2, 3],
    instruction: 'Ordene o ciclo do dia (amanhecer → noite)',
  },
  {
    id: 9, type: 'number',
    items: ['Dez', 'Cinco', 'Um', 'Vinte'],
    correctOrder: [2, 1, 0, 3],
    instruction: 'Organize do menor para o maior',
  },
  {
    id: 10, type: 'story',
    items: ['Plantar a semente', 'Regar', 'A flor cresce', 'Colher a flor'],
    correctOrder: [0, 1, 2, 3],
    instruction: 'Ordene o cultivo de uma flor',
  },
];

export default function SequenceMaster() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userOrder, setUserOrder] = useState<number[]>([]);
  const [availableItems, setAvailableItems] = useState<number[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const currentChallenge = CHALLENGES[currentIndex];

  const shuffleArray = (arr: number[]): number[] => {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const initChallenge = useCallback(() => {
    const indices = CHALLENGES[currentIndex].items.map((_, i) => i);
    setAvailableItems(shuffleArray(indices));
    setUserOrder([]);
    setIsCorrect(null);
    setIsChecking(false);
  }, [currentIndex]);

  const startGame = useCallback(() => {
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setIsPlaying(true);
    setShowComplete(false);
    initChallenge();
  }, [initChallenge]);

  useEffect(() => {
    if (isPlaying && !showComplete) {
      initChallenge();
    }
  }, [currentIndex, isPlaying, showComplete, initChallenge]);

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

  const selectItem = (index: number) => {
    if (isChecking) return;
    
    setUserOrder((prev) => [...prev, index]);
    setAvailableItems((prev) => prev.filter((i) => i !== index));
  };

  const removeItem = (orderIndex: number) => {
    if (isChecking) return;
    
    const removedItem = userOrder[orderIndex];
    setUserOrder((prev) => prev.filter((_, i) => i !== orderIndex));
    setAvailableItems((prev) => [...prev, removedItem]);
  };

  const checkAnswer = () => {
    setIsChecking(true);
    const correct = userOrder.every((item, index) => item === currentChallenge.correctOrder[index]);
    setIsCorrect(correct);

    if (correct) {
      setCorrectCount((prev) => prev + 1);
      setScore((prev) => prev + 20);
      
      if ((correctCount + 1) % 3 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    }

    setTimeout(() => {
      if (currentIndex < CHALLENGES.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setShowComplete(true);
      }
    }, 2000);
  };

  const resetOrder = () => {
    const indices = currentChallenge.items.map((_, i) => i);
    setAvailableItems(shuffleArray(indices));
    setUserOrder([]);
    setIsCorrect(null);
    setIsChecking(false);
  };

  return (
    <GameLayout
      title="Mestre das Sequências"
      description="Atividades de sequenciamento visual e auditivo para organização e planejamento."
      targetAreas={['TDAH', 'Planejamento', 'Organização']}
      ageRange="5-12 anos"
      difficulty="Médio"
      gradientClass="from-teal-500 to-emerald-600"
      icon={Target}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Leia a instrução de ordenação',
        'Clique nos itens na ordem correta',
        'Clique em um item ordenado para removê-lo',
        'Confirme quando achar que está correto',
        'Sequências corretas aumentam seus pontos!'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Desafio {currentIndex + 1} de {CHALLENGES.length}</span>
            <span>Acertos: {correctCount}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-teal-500 to-emerald-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / CHALLENGES.length) * 100}%` }}
            />
          </div>
        </div>

        {currentChallenge && (
          <motion.div
            key={currentChallenge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-6 border shadow-lg"
          >
            {/* Challenge Type Badge */}
            <div className="flex justify-center mb-4">
              <span className={cn(
                "text-xs px-3 py-1 rounded-full font-medium",
                currentChallenge.type === 'visual' && "bg-purple-100 text-purple-700",
                currentChallenge.type === 'story' && "bg-blue-100 text-blue-700",
                currentChallenge.type === 'number' && "bg-amber-100 text-amber-700",
              )}>
                {currentChallenge.type === 'visual' && '👁️ Visual'}
                {currentChallenge.type === 'story' && '📖 História'}
                {currentChallenge.type === 'number' && '🔢 Números'}
              </span>
            </div>

            {/* Instruction */}
            <h3 className="text-xl font-semibold text-center mb-6">{currentChallenge.instruction}</h3>

            {/* User's Order (Drop Zone) */}
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-2">Sua sequência:</p>
              <div className="min-h-[80px] bg-muted/50 rounded-xl p-3 flex flex-wrap gap-2 items-center">
                {userOrder.length === 0 ? (
                  <span className="text-muted-foreground text-sm w-full text-center">
                    Clique nos itens abaixo para ordená-los
                  </span>
                ) : (
                  userOrder.map((itemIndex, orderIndex) => (
                    <motion.button
                      key={`order-${orderIndex}`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      onClick={() => removeItem(orderIndex)}
                      disabled={isChecking}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-medium transition-all",
                        !isChecking && "hover:bg-red-50 hover:border-red-300 cursor-pointer",
                        isChecking && isCorrect && "border-green-500 bg-green-50",
                        isChecking && !isCorrect && (
                          itemIndex === currentChallenge.correctOrder[orderIndex]
                            ? "border-green-500 bg-green-50"
                            : "border-red-500 bg-red-50"
                        ),
                        !isChecking && "bg-white border-primary"
                      )}
                    >
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center">
                        {orderIndex + 1}
                      </span>
                      <span className={currentChallenge.type === 'visual' ? 'text-2xl' : ''}>
                        {currentChallenge.items[itemIndex]}
                      </span>
                      {isChecking && (
                        itemIndex === currentChallenge.correctOrder[orderIndex] ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <X className="w-4 h-4 text-red-500" />
                        )
                      )}
                    </motion.button>
                  ))
                )}
              </div>
            </div>

            {/* Available Items */}
            {availableItems.length > 0 && (
              <div className="mb-6">
                <p className="text-sm text-muted-foreground mb-2">Itens disponíveis:</p>
                <div className="flex flex-wrap gap-2">
                  {availableItems.map((itemIndex) => (
                    <motion.button
                      key={`avail-${itemIndex}`}
                      layout
                      onClick={() => selectItem(itemIndex)}
                      disabled={isChecking}
                      className={cn(
                        "px-4 py-2 rounded-lg border-2 font-medium transition-all",
                        !isChecking && "hover:bg-primary/5 hover:border-primary cursor-pointer",
                        "bg-muted border-border"
                      )}
                    >
                      <span className={currentChallenge.type === 'visual' ? 'text-2xl' : ''}>
                        {currentChallenge.items[itemIndex]}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Correct Order (shown after checking) */}
            <AnimatePresence>
              {isChecking && !isCorrect && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-amber-50 rounded-xl"
                >
                  <p className="text-sm text-amber-700 mb-2 font-medium">Ordem correta:</p>
                  <div className="flex flex-wrap gap-2">
                    {currentChallenge.correctOrder.map((itemIndex, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <span className={cn(
                          "px-3 py-1 rounded-lg bg-white border border-amber-200",
                          currentChallenge.type === 'visual' ? 'text-xl' : 'text-sm'
                        )}>
                          {currentChallenge.items[itemIndex]}
                        </span>
                        {i < currentChallenge.correctOrder.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-amber-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={resetOrder}
                disabled={isChecking || userOrder.length === 0}
                className="flex-1"
              >
                Recomeçar
              </Button>
              <Button 
                onClick={checkAnswer}
                disabled={isChecking || userOrder.length !== currentChallenge.items.length}
                className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600"
              >
                <Check className="w-4 h-4 mr-2" />
                Verificar
              </Button>
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {isCorrect !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    "mt-4 p-4 rounded-xl text-center",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}
                >
                  {isCorrect ? (
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Sequência perfeita! Você organizou corretamente!
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5" />
                      Quase! Observe a ordem correta acima.
                    </span>
                  )}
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
                <div className="text-6xl mb-4">🎯</div>
                <h2 className="text-2xl font-bold mb-2">Treino Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Suas habilidades de organização estão cada vez melhores!
                </p>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-500">{correctCount}</div>
                    <div className="text-xs text-muted-foreground">Acertos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{Math.round((correctCount / CHALLENGES.length) * 100)}%</div>
                    <div className="text-xs text-muted-foreground">Precisão</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-teal-500 to-emerald-600">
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
