import { useState, useCallback } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { MessageSquare, Volume2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface SoundChallenge {
  id: number;
  targetSound: string;
  word: string;
  image: string;
  options: string[];
  correctIndex: number;
  category: string;
}

const CHALLENGES: SoundChallenge[] = [
  { id: 1, targetSound: 'B', word: 'Bola', image: '⚽', options: ['Bola', 'Pola', 'Mola', 'Vola'], correctIndex: 0, category: 'Bilabiais' },
  { id: 2, targetSound: 'P', word: 'Pato', image: '🦆', options: ['Bato', 'Pato', 'Dato', 'Tato'], correctIndex: 1, category: 'Bilabiais' },
  { id: 3, targetSound: 'M', word: 'Mão', image: '🖐️', options: ['Não', 'Pão', 'Mão', 'Chão'], correctIndex: 2, category: 'Bilabiais' },
  { id: 4, targetSound: 'F', word: 'Foca', image: '🦭', options: ['Voca', 'Boca', 'Soca', 'Foca'], correctIndex: 3, category: 'Fricativas' },
  { id: 5, targetSound: 'V', word: 'Vaca', image: '🐄', options: ['Vaca', 'Faca', 'Maca', 'Taca'], correctIndex: 0, category: 'Fricativas' },
  { id: 6, targetSound: 'S', word: 'Sapo', image: '🐸', options: ['Zapo', 'Sapo', 'Chapo', 'Tapo'], correctIndex: 1, category: 'Fricativas' },
  { id: 7, targetSound: 'Z', word: 'Zebra', image: '🦓', options: ['Sebra', 'Xebra', 'Zebra', 'Debra'], correctIndex: 2, category: 'Fricativas' },
  { id: 8, targetSound: 'T', word: 'Tatu', image: '🐾', options: ['Datu', 'Catu', 'Patu', 'Tatu'], correctIndex: 3, category: 'Oclusivas' },
  { id: 9, targetSound: 'D', word: 'Dedo', image: '👆', options: ['Dedo', 'Tedo', 'Bedo', 'Pedo'], correctIndex: 0, category: 'Oclusivas' },
  { id: 10, targetSound: 'C', word: 'Casa', image: '🏠', options: ['Tasa', 'Casa', 'Gasa', 'Dasa'], correctIndex: 1, category: 'Oclusivas' },
  { id: 11, targetSound: 'G', word: 'Gato', image: '🐱', options: ['Cato', 'Dato', 'Gato', 'Tato'], correctIndex: 2, category: 'Oclusivas' },
  { id: 12, targetSound: 'L', word: 'Lua', image: '🌙', options: ['Nua', 'Rua', 'Mua', 'Lua'], correctIndex: 3, category: 'Líquidas' },
  { id: 13, targetSound: 'R', word: 'Rato', image: '🐭', options: ['Rato', 'Lato', 'Nato', 'Dato'], correctIndex: 0, category: 'Líquidas' },
  { id: 14, targetSound: 'N', word: 'Navio', image: '🚢', options: ['Mavio', 'Navio', 'Lavio', 'Ravio'], correctIndex: 1, category: 'Nasais' },
  { id: 15, targetSound: 'NH', word: 'Ninho', image: '🪺', options: ['Linho', 'Minho', 'Ninho', 'Vinho'], correctIndex: 2, category: 'Nasais' },
];

export default function SpeechSounds() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [shuffledChallenges, setShuffledChallenges] = useState<SoundChallenge[]>([]);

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
    setStreak(0);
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

  const playSound = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentChallenge.word);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(index);
    const correct = index === currentChallenge.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setScore((prev) => prev + (10 * Math.ceil(newStreak / 2)));
      
      if (newStreak % 5 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentIndex < shuffledChallenges.length - 1) {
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
      title="Sons e Palavras"
      description="Exercícios de consciência fonológica e articulação para desenvolvimento da fala."
      targetAreas={['Apraxia', 'TDL', 'Fonologia']}
      ageRange="3-10 anos"
      difficulty="Fácil"
      gradientClass="from-emerald-500 to-teal-600"
      icon={MessageSquare}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Ouça a palavra clicando no botão de som',
        'Observe a imagem e identifique o som inicial',
        'Escolha a palavra correta entre as opções',
        'Acertos consecutivos aumentam sua pontuação',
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
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / shuffledChallenges.length) * 100}%` }}
            />
          </div>
        </div>

        {currentChallenge && (
          <motion.div
            key={currentChallenge.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card rounded-2xl p-6 border shadow-lg"
          >
            {/* Category Badge */}
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                {currentChallenge.category}
              </span>
              {streak >= 3 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-xs bg-amber-500/10 text-amber-600 px-3 py-1 rounded-full font-medium"
                >
                  🔥 Série x{streak}
                </motion.span>
              )}
            </div>

            {/* Image and Sound */}
            <div className="text-center mb-6">
              <div className="text-8xl mb-4">{currentChallenge.image}</div>
              
              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={playSound}
                  size="lg"
                  className="bg-gradient-to-r from-emerald-500 to-teal-600"
                >
                  <Volume2 className="w-5 h-5 mr-2" />
                  Ouvir Palavra
                </Button>
              </div>
              
              <p className="mt-4 text-muted-foreground">
                Qual palavra começa com o som <span className="font-bold text-primary text-lg">{currentChallenge.targetSound}</span>?
              </p>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3">
              {currentChallenge.options.map((option, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={cn(
                    "p-4 rounded-xl border-2 text-lg font-medium transition-all",
                    selectedOption === null && "hover:border-primary hover:bg-primary/5 cursor-pointer",
                    selectedOption === index && isCorrect && "border-green-500 bg-green-50 text-green-700",
                    selectedOption === index && !isCorrect && "border-red-500 bg-red-50 text-red-700",
                    selectedOption !== null && index === currentChallenge.correctIndex && "border-green-500 bg-green-50 text-green-700",
                    selectedOption !== null && selectedOption !== index && index !== currentChallenge.correctIndex && "opacity-50"
                  )}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-center gap-2">
                    {option}
                    {selectedOption !== null && index === currentChallenge.correctIndex && (
                      <Check className="w-5 h-5 text-green-500" />
                    )}
                    {selectedOption === index && !isCorrect && (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                  </div>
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
                    "mt-4 p-4 rounded-xl text-center",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}
                >
                  {isCorrect ? (
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Muito bem! A palavra é "{currentChallenge.word}"
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5" />
                      A resposta correta é "{currentChallenge.word}"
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
                <div className="text-6xl mb-4">🎤</div>
                <h2 className="text-2xl font-bold mb-2">Parabéns!</h2>
                <p className="text-muted-foreground mb-4">
                  Você completou todos os desafios de sons!
                </p>
                
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="text-center">
                    <div className="text-2xl font-bold">{level}</div>
                    <div className="text-xs text-muted-foreground">Nível</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-emerald-500 to-teal-600">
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
