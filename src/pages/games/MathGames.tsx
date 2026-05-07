import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Sparkles, Check, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface MathProblem {
  id: number;
  type: 'addition' | 'subtraction' | 'multiplication' | 'comparison';
  question: string;
  visual?: string;
  options: string[];
  correctIndex: number;
  difficulty: number;
}

const generateProblems = (): MathProblem[] => {
  const problems: MathProblem[] = [];
  let id = 1;

  // Easy addition
  for (let i = 0; i < 3; i++) {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const answer = a + b;
    const options = [answer, answer + 1, answer - 1, answer + 2].sort(() => Math.random() - 0.5);
    problems.push({
      id: id++,
      type: 'addition',
      question: `${a} + ${b} = ?`,
      visual: '🍎'.repeat(a) + ' + ' + '🍊'.repeat(b),
      options: options.map(String),
      correctIndex: options.indexOf(answer),
      difficulty: 1,
    });
  }

  // Medium addition
  for (let i = 0; i < 2; i++) {
    const a = Math.floor(Math.random() * 20) + 10;
    const b = Math.floor(Math.random() * 20) + 10;
    const answer = a + b;
    const options = [answer, answer + 2, answer - 3, answer + 5].sort(() => Math.random() - 0.5);
    problems.push({
      id: id++,
      type: 'addition',
      question: `${a} + ${b} = ?`,
      options: options.map(String),
      correctIndex: options.indexOf(answer),
      difficulty: 2,
    });
  }

  // Subtraction
  for (let i = 0; i < 3; i++) {
    const a = Math.floor(Math.random() * 15) + 10;
    const b = Math.floor(Math.random() * (a - 1)) + 1;
    const answer = a - b;
    const options = [answer, answer + 1, answer - 1, answer + 2].sort(() => Math.random() - 0.5);
    problems.push({
      id: id++,
      type: 'subtraction',
      question: `${a} - ${b} = ?`,
      options: options.map(String),
      correctIndex: options.indexOf(answer),
      difficulty: 2,
    });
  }

  // Multiplication
  for (let i = 0; i < 2; i++) {
    const a = Math.floor(Math.random() * 5) + 2;
    const b = Math.floor(Math.random() * 5) + 2;
    const answer = a * b;
    const options = [answer, answer + a, answer - b, answer + 1].sort(() => Math.random() - 0.5);
    problems.push({
      id: id++,
      type: 'multiplication',
      question: `${a} × ${b} = ?`,
      visual: `${a} grupos de ${b}`,
      options: options.map(String),
      correctIndex: options.indexOf(answer),
      difficulty: 2,
    });
  }

  // Comparison
  for (let i = 0; i < 2; i++) {
    const a = Math.floor(Math.random() * 50) + 1;
    const b = Math.floor(Math.random() * 50) + 1;
    const answer = a > b ? '>' : a < b ? '<' : '=';
    const options = ['>', '<', '='];
    problems.push({
      id: id++,
      type: 'comparison',
      question: `${a} __ ${b}`,
      options,
      correctIndex: options.indexOf(answer),
      difficulty: 1,
    });
  }

  return problems.sort(() => Math.random() - 0.5);
};

export default function MathGames() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [problems, setProblems] = useState<MathProblem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const currentProblem = problems[currentIndex];

  const startGame = useCallback(() => {
    setProblems(generateProblems());
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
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
    const correct = index === currentProblem.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setCorrectCount((prev) => prev + 1);
      
      const points = (currentProblem.difficulty * 10) + (newStreak * 2);
      setScore((prev) => prev + points);
      
      if (newStreak % 5 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentIndex < problems.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setShowComplete(true);
      }
    }, 1500);
  };

  return (
    <GameLayout
      title="Matemática Divertida"
      description="Jogos para desenvolver senso numérico, cálculo mental e resolução de problemas."
      targetAreas={['Discalculia', 'Raciocínio', 'Números']}
      ageRange="5-14 anos"
      difficulty="Médio"
      gradientClass="from-cyan-500 to-blue-600"
      icon={Sparkles}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Resolva os problemas matemáticos o mais rápido possível',
        'Escolha a resposta correta entre as opções',
        'Acertos consecutivos dão bônus de pontos',
        'Pratique adição, subtração, multiplicação e comparação',
        'Quanto mais você pratica, mais fácil fica!'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Problema {currentIndex + 1} de {problems.length}</span>
            <span>Acertos: {correctCount}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / problems.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Streak */}
        {streak >= 3 && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex justify-center mb-4"
          >
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg px-4 py-2 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span className="font-bold">🔥 Série de {streak}!</span>
            </div>
          </motion.div>
        )}

        {currentProblem && (
          <motion.div
            key={currentProblem.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl p-6 border shadow-lg"
          >
            {/* Problem Type Badge */}
            <div className="flex justify-between items-center mb-4">
              <span className={cn(
                "text-xs px-3 py-1 rounded-full font-medium",
                currentProblem.type === 'addition' && "bg-green-100 text-green-700",
                currentProblem.type === 'subtraction' && "bg-red-100 text-red-700",
                currentProblem.type === 'multiplication' && "bg-purple-100 text-purple-700",
                currentProblem.type === 'comparison' && "bg-blue-100 text-blue-700",
              )}>
                {currentProblem.type === 'addition' && '➕ Adição'}
                {currentProblem.type === 'subtraction' && '➖ Subtração'}
                {currentProblem.type === 'multiplication' && '✖️ Multiplicação'}
                {currentProblem.type === 'comparison' && '⚖️ Comparação'}
              </span>
              <span className="text-xs text-muted-foreground">
                {'⭐'.repeat(currentProblem.difficulty)}
              </span>
            </div>

            {/* Visual Aid */}
            {currentProblem.visual && (
              <div className="text-center mb-4 p-3 bg-muted rounded-lg text-sm">
                {currentProblem.visual}
              </div>
            )}

            {/* Question */}
            <div className="text-center mb-8">
              <h3 className="text-4xl md:text-5xl font-bold text-primary">{currentProblem.question}</h3>
            </div>

            {/* Options */}
            <div className={cn(
              "grid gap-3",
              currentProblem.options.length === 3 ? "grid-cols-3" : "grid-cols-2"
            )}>
              {currentProblem.options.map((option, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={cn(
                    "p-4 rounded-xl border-2 text-2xl font-bold transition-all flex items-center justify-center",
                    selectedOption === null && "hover:border-primary hover:bg-primary/5 cursor-pointer hover:scale-105",
                    selectedOption === index && isCorrect && "border-green-500 bg-green-50 text-green-700 scale-105",
                    selectedOption === index && !isCorrect && "border-red-500 bg-red-50 text-red-700",
                    selectedOption !== null && index === currentProblem.correctIndex && "border-green-500 bg-green-50 text-green-700",
                    selectedOption !== null && selectedOption !== index && index !== currentProblem.correctIndex && "opacity-50"
                  )}
                  whileTap={{ scale: 0.95 }}
                >
                  {option}
                  {selectedOption !== null && index === currentProblem.correctIndex && (
                    <Check className="w-6 h-6 ml-2 text-green-500" />
                  )}
                  {selectedOption === index && !isCorrect && (
                    <X className="w-6 h-6 ml-2 text-red-500" />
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
                    "mt-4 p-4 rounded-xl text-center text-lg font-medium",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}
                >
                  {isCorrect ? (
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Correto! +{(currentProblem.difficulty * 10) + (streak * 2)} pontos
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5" />
                      A resposta era {currentProblem.options[currentProblem.correctIndex]}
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
                <div className="text-6xl mb-4">🔢</div>
                <h2 className="text-2xl font-bold mb-2">Treino Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Você está ficando craque em matemática!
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
                    <div className="text-2xl font-bold">{Math.round((correctCount / problems.length) * 100)}%</div>
                    <div className="text-xs text-muted-foreground">Precisão</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-cyan-500 to-blue-600">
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
