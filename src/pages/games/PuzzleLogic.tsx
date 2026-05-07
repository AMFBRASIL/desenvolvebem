import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Puzzle, Check, X, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface LogicChallenge {
  id: number;
  type: 'sequence' | 'pattern' | 'analogy' | 'sudoku-mini';
  question: string;
  visual?: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: number;
}

const CHALLENGES: LogicChallenge[] = [
  {
    id: 1, type: 'sequence', question: 'Qual número vem a seguir?',
    visual: ['2', '4', '6', '8', '?'],
    options: ['9', '10', '12', '14'], correctIndex: 1,
    explanation: 'Sequência de números pares: +2 a cada passo', difficulty: 1
  },
  {
    id: 2, type: 'sequence', question: 'Qual número vem a seguir?',
    visual: ['1', '1', '2', '3', '5', '?'],
    options: ['6', '7', '8', '9'], correctIndex: 2,
    explanation: 'Sequência de Fibonacci: cada número é a soma dos dois anteriores', difficulty: 2
  },
  {
    id: 3, type: 'pattern', question: 'Qual figura completa o padrão?',
    visual: ['🔴', '🔵', '🔴', '🔵', '🔴', '?'],
    options: ['🔴', '🔵', '🟢', '🟡'], correctIndex: 1,
    explanation: 'Padrão alternado: vermelho, azul, vermelho, azul...', difficulty: 1
  },
  {
    id: 4, type: 'analogy', question: '🐕 está para 🐾 assim como 🐦 está para...',
    visual: [],
    options: ['🪺', '🌳', '🐛', '☁️'], correctIndex: 0,
    explanation: 'Cachorro deixa pegadas, pássaro faz ninho', difficulty: 2
  },
  {
    id: 5, type: 'sequence', question: 'Qual número vem a seguir?',
    visual: ['3', '6', '12', '24', '?'],
    options: ['36', '48', '30', '42'], correctIndex: 1,
    explanation: 'Cada número é o dobro do anterior', difficulty: 2
  },
  {
    id: 6, type: 'pattern', question: 'Qual figura completa o padrão?',
    visual: ['⬆️', '➡️', '⬇️', '⬅️', '⬆️', '?'],
    options: ['⬆️', '➡️', '⬇️', '⬅️'], correctIndex: 1,
    explanation: 'Rotação no sentido horário: cima, direita, baixo, esquerda...', difficulty: 2
  },
  {
    id: 7, type: 'analogy', question: '📚 está para 📖 assim como 🎂 está para...',
    visual: [],
    options: ['🍰', '🎈', '🎁', '🕯️'], correctIndex: 0,
    explanation: 'Livros são compostos de páginas, bolo é composto de fatias', difficulty: 2
  },
  {
    id: 8, type: 'sequence', question: 'Qual número vem a seguir?',
    visual: ['1', '4', '9', '16', '?'],
    options: ['20', '25', '24', '36'], correctIndex: 1,
    explanation: 'Sequência de quadrados perfeitos: 1², 2², 3², 4², 5²', difficulty: 3
  },
  {
    id: 9, type: 'pattern', question: 'Qual figura completa a matriz?',
    visual: ['⭐', '⭐', '⭐', '⭐', '🌙', '⭐', '⭐', '⭐', '?'],
    options: ['⭐', '🌙', '☀️', '💫'], correctIndex: 1,
    explanation: 'A lua aparece na diagonal', difficulty: 3
  },
  {
    id: 10, type: 'analogy', question: '🌱 está para 🌳 assim como 🐛 está para...',
    visual: [],
    options: ['🦋', '🐜', '🪲', '🐝'], correctIndex: 0,
    explanation: 'Semente cresce e vira árvore, lagarta cresce e vira borboleta', difficulty: 2
  },
  {
    id: 11, type: 'sequence', question: 'Qual letra vem a seguir?',
    visual: ['A', 'C', 'E', 'G', '?'],
    options: ['H', 'I', 'J', 'K'], correctIndex: 1,
    explanation: 'Letras alternadas do alfabeto', difficulty: 2
  },
  {
    id: 12, type: 'pattern', question: 'Qual figura completa o padrão?',
    visual: ['🔺', '🔻', '🔺', '🔻', '🔺', '?'],
    options: ['🔺', '🔻', '◀️', '▶️'], correctIndex: 1,
    explanation: 'Padrão alternado: triângulo para cima, para baixo...', difficulty: 1
  },
];

export default function PuzzleLogic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [streak, setStreak] = useState(0);

  const currentChallenge = CHALLENGES[currentIndex];

  const startGame = useCallback(() => {
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setHintsUsed(0);
    setIsPlaying(true);
    setShowComplete(false);
    setSelectedOption(null);
    setIsCorrect(null);
    setShowHint(false);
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
      const points = (currentChallenge.difficulty * 10) + (streak * 5);
      setScore((prev) => prev + (showHint ? Math.floor(points / 2) : points));
      setStreak((prev) => prev + 1);
      
      if (streak > 0 && streak % 3 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentIndex < CHALLENGES.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setSelectedOption(null);
        setIsCorrect(null);
        setShowHint(false);
      } else {
        setShowComplete(true);
      }
    }, 2500);
  };

  const useHint = () => {
    setShowHint(true);
    setHintsUsed((prev) => prev + 1);
  };

  return (
    <GameLayout
      title="Quebra-Cabeças Lógicos"
      description="Desafios de raciocínio lógico e resolução de problemas com dificuldade adaptativa."
      targetAreas={['Superdotação', 'Raciocínio', 'Lógica']}
      ageRange="6-16 anos"
      difficulty="Avançado"
      gradientClass="from-indigo-500 to-blue-600"
      icon={Puzzle}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Analise cuidadosamente cada desafio',
        'Identifique padrões, sequências ou analogias',
        'Escolha a resposta correta entre as opções',
        'Use dicas se precisar, mas vale menos pontos',
        'Acertos consecutivos aumentam sua pontuação!'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Desafio {currentIndex + 1} de {CHALLENGES.length}</span>
            <span className="flex items-center gap-2">
              <span className={cn(
                "px-2 py-0.5 rounded text-xs",
                currentChallenge.difficulty === 1 && "bg-green-100 text-green-700",
                currentChallenge.difficulty === 2 && "bg-amber-100 text-amber-700",
                currentChallenge.difficulty === 3 && "bg-red-100 text-red-700",
              )}>
                {'⭐'.repeat(currentChallenge.difficulty)}
              </span>
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-blue-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / CHALLENGES.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex justify-center gap-4 mb-4">
          {streak >= 2 && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg px-4 py-2 text-sm"
            >
              🔥 Série x{streak}
            </motion.div>
          )}
        </div>

        {/* Challenge Card */}
        <motion.div
          key={currentChallenge.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-6 border shadow-lg"
        >
          {/* Challenge Type Badge */}
          <div className="flex justify-between items-center mb-4">
            <span className={cn(
              "text-xs px-3 py-1 rounded-full font-medium",
              currentChallenge.type === 'sequence' && "bg-blue-100 text-blue-700",
              currentChallenge.type === 'pattern' && "bg-purple-100 text-purple-700",
              currentChallenge.type === 'analogy' && "bg-green-100 text-green-700",
            )}>
              {currentChallenge.type === 'sequence' && '🔢 Sequência'}
              {currentChallenge.type === 'pattern' && '🔷 Padrão'}
              {currentChallenge.type === 'analogy' && '🔗 Analogia'}
            </span>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={useHint}
              disabled={showHint || selectedOption !== null}
              className="text-xs"
            >
              <Lightbulb className="w-4 h-4 mr-1" />
              Dica
            </Button>
          </div>

          {/* Question */}
          <h3 className="text-xl font-semibold text-center mb-6">{currentChallenge.question}</h3>

          {/* Visual Elements */}
          {currentChallenge.visual && currentChallenge.visual.length > 0 && (
            <div className="flex justify-center items-center gap-2 mb-6 flex-wrap">
              {currentChallenge.visual.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    "w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold",
                    item === '?' 
                      ? "bg-primary/10 border-2 border-dashed border-primary text-primary"
                      : "bg-muted"
                  )}
                >
                  {item}
                </motion.div>
              ))}
            </div>
          )}

          {/* Hint */}
          <AnimatePresence>
            {showHint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm text-amber-800"
              >
                <Lightbulb className="w-4 h-4 inline mr-2" />
                {currentChallenge.explanation}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Options */}
          <div className="grid grid-cols-2 gap-3">
            {currentChallenge.options.map((option, index) => (
              <motion.button
                key={index}
                onClick={() => handleOptionSelect(index)}
                disabled={selectedOption !== null}
                className={cn(
                  "p-4 rounded-xl border-2 text-xl font-medium transition-all flex items-center justify-center",
                  selectedOption === null && "hover:border-primary hover:bg-primary/5 cursor-pointer",
                  selectedOption === index && isCorrect && "border-green-500 bg-green-50 text-green-700",
                  selectedOption === index && !isCorrect && "border-red-500 bg-red-50 text-red-700",
                  selectedOption !== null && index === currentChallenge.correctIndex && "border-green-500 bg-green-50 text-green-700",
                  selectedOption !== null && selectedOption !== index && index !== currentChallenge.correctIndex && "opacity-50"
                )}
                whileTap={{ scale: 0.98 }}
              >
                {option}
                {selectedOption !== null && index === currentChallenge.correctIndex && (
                  <Check className="w-5 h-5 ml-2 text-green-500" />
                )}
                {selectedOption === index && !isCorrect && (
                  <X className="w-5 h-5 ml-2 text-red-500" />
                )}
              </motion.button>
            ))}
          </div>

          {/* Explanation after answer */}
          <AnimatePresence>
            {selectedOption !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "mt-4 p-4 rounded-xl",
                  isCorrect ? "bg-green-100" : "bg-amber-100"
                )}
              >
                <p className="text-sm">
                  <span className="font-semibold">
                    {isCorrect ? '✓ Correto! ' : '✗ Quase! '}
                  </span>
                  {currentChallenge.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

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
                <div className="text-6xl mb-4">🧩</div>
                <h2 className="text-2xl font-bold mb-2">Desafios Completos!</h2>
                <p className="text-muted-foreground mb-4">
                  Seu raciocínio lógico está impressionante!
                </p>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{level}</div>
                    <div className="text-xs text-muted-foreground">Nível</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-amber-500">{hintsUsed}</div>
                    <div className="text-xs text-muted-foreground">Dicas</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-indigo-500 to-blue-600">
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
