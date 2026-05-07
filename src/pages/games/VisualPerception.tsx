import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Eye, Check, X, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface PerceptionChallenge {
  id: number;
  type: 'find-different' | 'complete-pattern' | 'match-rotation';
  items: string[];
  correctIndex: number;
  instruction: string;
}

const CHALLENGES: PerceptionChallenge[] = [
  { id: 1, type: 'find-different', items: ['🔵', '🔵', '🔵', '🔴', '🔵', '🔵'], correctIndex: 3, instruction: 'Encontre o diferente' },
  { id: 2, type: 'find-different', items: ['⭐', '⭐', '✨', '⭐', '⭐', '⭐'], correctIndex: 2, instruction: 'Encontre o diferente' },
  { id: 3, type: 'find-different', items: ['🟢', '🟢', '🟢', '🟢', '🟡', '🟢'], correctIndex: 4, instruction: 'Encontre o diferente' },
  { id: 4, type: 'find-different', items: ['🔺', '🔻', '🔺', '🔺', '🔺', '🔺'], correctIndex: 1, instruction: 'Encontre o diferente' },
  { id: 5, type: 'find-different', items: ['◼️', '◼️', '◼️', '◼️', '◼️', '◻️'], correctIndex: 5, instruction: 'Encontre o diferente' },
  { id: 6, type: 'complete-pattern', items: ['🔴', '🔵', '🔴', '🔵', '?', '🔵'], correctIndex: 4, instruction: 'Complete o padrão: 🔴' },
  { id: 7, type: 'complete-pattern', items: ['⬆️', '➡️', '⬇️', '⬅️', '⬆️', '?'], correctIndex: 5, instruction: 'Complete o padrão: ➡️' },
  { id: 8, type: 'complete-pattern', items: ['🌑', '🌒', '🌓', '🌔', '?', '🌕'], correctIndex: 4, instruction: 'Complete o padrão: 🌔' },
  { id: 9, type: 'match-rotation', items: ['↗️', '↘️', '↙️', '↖️'], correctIndex: 1, instruction: 'Qual é a rotação de ↗️ em 90°?' },
  { id: 10, type: 'match-rotation', items: ['◢', '◣', '◤', '◥'], correctIndex: 2, instruction: 'Qual é a rotação de ◢ em 180°?' },
  { id: 11, type: 'find-different', items: ['🏠', '🏠', '🏡', '🏠', '🏠', '🏠'], correctIndex: 2, instruction: 'Encontre o diferente' },
  { id: 12, type: 'find-different', items: ['🐕', '🐕', '🐕', '🐕', '🐩', '🐕'], correctIndex: 4, instruction: 'Encontre o diferente' },
  { id: 13, type: 'complete-pattern', items: ['1️⃣', '2️⃣', '3️⃣', '?', '5️⃣', '6️⃣'], correctIndex: 3, instruction: 'Complete o padrão: 4️⃣' },
  { id: 14, type: 'find-different', items: ['👁️', '👁️', '👁️', '👀', '👁️', '👁️'], correctIndex: 3, instruction: 'Encontre o diferente' },
  { id: 15, type: 'complete-pattern', items: ['🔴', '🟠', '🟡', '🟢', '?', '🟣'], correctIndex: 4, instruction: 'Complete o padrão: 🔵' },
];

export default function VisualPerception() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [shuffledChallenges, setShuffledChallenges] = useState<PerceptionChallenge[]>([]);
  const [correctCount, setCorrectCount] = useState(0);

  const currentChallenge = shuffledChallenges[currentIndex];

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startGame = useCallback(() => {
    setShuffledChallenges(shuffleArray(CHALLENGES));
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setIsPlaying(true);
    setShowComplete(false);
    setSelectedOption(null);
    setIsCorrect(null);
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
    const correct = index === currentChallenge.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      setCorrectCount((prev) => prev + 1);
      setScore((prev) => prev + 15);
      
      if ((correctCount + 1) % 5 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    }

    setTimeout(() => {
      if (currentIndex < shuffledChallenges.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setShowComplete(true);
      }
    }, 1200);
  };

  return (
    <GameLayout
      title="Percepção Visual"
      description="Atividades para desenvolver discriminação visual, figura-fundo e constância de forma."
      targetAreas={['TPV', 'Dislexia', 'Coordenação']}
      ageRange="4-12 anos"
      difficulty="Médio"
      gradientClass="from-amber-500 to-orange-600"
      icon={Eye}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Observe atentamente os elementos na tela',
        'Identifique o elemento diferente ou complete o padrão',
        'Clique no elemento correto para ganhar pontos',
        'Quanto mais rápido, melhor sua percepção visual!',
        'Complete todos os desafios para finalizar'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Progresso</span>
            <span>{currentIndex + 1} de {shuffledChallenges.length}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-amber-500 to-orange-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / shuffledChallenges.length) * 100}%` }}
            />
          </div>
        </div>

        {currentChallenge && (
          <motion.div
            key={currentChallenge.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl p-6 border shadow-lg"
          >
            {/* Challenge Type Badge */}
            <div className="flex justify-between items-center mb-6">
              <span className={cn(
                "text-xs px-3 py-1 rounded-full font-medium",
                currentChallenge.type === 'find-different' && "bg-amber-100 text-amber-700",
                currentChallenge.type === 'complete-pattern' && "bg-blue-100 text-blue-700",
                currentChallenge.type === 'match-rotation' && "bg-purple-100 text-purple-700",
              )}>
                {currentChallenge.type === 'find-different' && '🔍 Encontre o Diferente'}
                {currentChallenge.type === 'complete-pattern' && '🧩 Complete o Padrão'}
                {currentChallenge.type === 'match-rotation' && <span className="flex items-center gap-1"><RotateCw className="w-3 h-3" /> Rotação</span>}
              </span>
              <span className="text-sm text-muted-foreground">
                Acertos: {correctCount}/{currentIndex + (isCorrect ? 1 : 0)}
              </span>
            </div>

            {/* Instruction */}
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold mb-2">{currentChallenge.instruction}</h3>
            </div>

            {/* Items Grid */}
            <div className={cn(
              "grid gap-3 mb-6",
              currentChallenge.items.length <= 4 ? "grid-cols-4" : "grid-cols-6"
            )}>
              {currentChallenge.items.map((item, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={cn(
                    "aspect-square rounded-xl border-2 text-4xl flex items-center justify-center transition-all",
                    selectedOption === null && "hover:border-primary hover:bg-primary/5 cursor-pointer hover:scale-105",
                    selectedOption === index && isCorrect && "border-green-500 bg-green-50 scale-110",
                    selectedOption === index && !isCorrect && "border-red-500 bg-red-50",
                    selectedOption !== null && index === currentChallenge.correctIndex && "border-green-500 bg-green-50 scale-110",
                    selectedOption !== null && selectedOption !== index && index !== currentChallenge.correctIndex && "opacity-40"
                  )}
                  whileTap={{ scale: 0.95 }}
                >
                  {item === '?' ? (
                    <span className="text-2xl text-muted-foreground">?</span>
                  ) : (
                    item
                  )}
                  {selectedOption !== null && index === currentChallenge.correctIndex && (
                    <Check className="absolute w-6 h-6 text-green-500" />
                  )}
                </motion.button>
              ))}
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {isCorrect !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={cn(
                    "p-4 rounded-xl text-center flex items-center justify-center gap-2",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}
                >
                  {isCorrect ? (
                    <>
                      <Check className="w-5 h-5" />
                      Muito bem! Percepção visual excelente!
                    </>
                  ) : (
                    <>
                      <X className="w-5 h-5" />
                      Observe com mais atenção na próxima!
                    </>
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
                <div className="text-6xl mb-4">👁️</div>
                <h2 className="text-2xl font-bold mb-2">Treino Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Sua percepção visual está cada vez melhor!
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
                    <div className="text-2xl font-bold">{Math.round((correctCount / shuffledChallenges.length) * 100)}%</div>
                    <div className="text-xs text-muted-foreground">Precisão</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-amber-500 to-orange-600">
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
