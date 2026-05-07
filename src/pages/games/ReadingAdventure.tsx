import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Gamepad2, Check, X, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ReadingChallenge {
  id: number;
  type: 'decode' | 'comprehension' | 'vocabulary';
  story?: string;
  question: string;
  options: string[];
  correctIndex: number;
  word?: string;
}

const CHALLENGES: ReadingChallenge[] = [
  {
    id: 1, type: 'decode', word: 'BOLA',
    question: 'Leia a palavra e escolha a figura correta:',
    options: ['⚽', '🏠', '🌳', '🐕'], correctIndex: 0,
  },
  {
    id: 2, type: 'decode', word: 'GATO',
    question: 'Leia a palavra e escolha a figura correta:',
    options: ['🐶', '🐱', '🐭', '🐰'], correctIndex: 1,
  },
  {
    id: 3, type: 'vocabulary',
    question: 'Qual palavra significa "muito feliz"?',
    options: ['Triste', 'Bravo', 'Alegre', 'Assustado'], correctIndex: 2,
  },
  {
    id: 4, type: 'comprehension',
    story: 'Maria acordou cedo. Ela tomou café e foi para a escola. No caminho, encontrou sua amiga Ana.',
    question: 'Para onde Maria foi?',
    options: ['Para o parque', 'Para a escola', 'Para casa', 'Para o mercado'], correctIndex: 1,
  },
  {
    id: 5, type: 'decode', word: 'CASA',
    question: 'Leia a palavra e escolha a figura correta:',
    options: ['🚗', '🌸', '🏠', '📚'], correctIndex: 2,
  },
  {
    id: 6, type: 'vocabulary',
    question: 'Qual é o oposto de "grande"?',
    options: ['Alto', 'Pequeno', 'Largo', 'Forte'], correctIndex: 1,
  },
  {
    id: 7, type: 'comprehension',
    story: 'O cachorro estava com fome. Ele foi até a cozinha e encontrou sua tigela vazia. Então, ele latiu para chamar seu dono.',
    question: 'Por que o cachorro latiu?',
    options: ['Estava bravo', 'Queria brincar', 'Estava com fome', 'Estava feliz'], correctIndex: 2,
  },
  {
    id: 8, type: 'decode', word: 'LIVRO',
    question: 'Leia a palavra e escolha a figura correta:',
    options: ['📱', '📚', '🎮', '🎨'], correctIndex: 1,
  },
  {
    id: 9, type: 'vocabulary',
    question: 'O que significa "veloz"?',
    options: ['Lento', 'Rápido', 'Pesado', 'Leve'], correctIndex: 1,
  },
  {
    id: 10, type: 'comprehension',
    story: 'A chuva começou a cair. Pedro abriu seu guarda-chuva azul e correu para casa. Ele chegou seco!',
    question: 'De que cor era o guarda-chuva de Pedro?',
    options: ['Vermelho', 'Verde', 'Azul', 'Amarelo'], correctIndex: 2,
  },
  {
    id: 11, type: 'decode', word: 'FLOR',
    question: 'Leia a palavra e escolha a figura correta:',
    options: ['🌳', '🌸', '🍎', '🌙'], correctIndex: 1,
  },
  {
    id: 12, type: 'comprehension',
    story: 'Lucas ganhou um presente de aniversário. Era uma bicicleta vermelha. Ele ficou muito feliz e saiu para andar com ela no parque.',
    question: 'O que Lucas ganhou de presente?',
    options: ['Um livro', 'Uma bola', 'Uma bicicleta', 'Um brinquedo'], correctIndex: 2,
  },
];

export default function ReadingAdventure() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const currentChallenge = CHALLENGES[currentIndex];

  const startGame = useCallback(() => {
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

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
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
      setCorrectCount((prev) => prev + 1);
      setScore((prev) => prev + 15);
      
      if ((correctCount + 1) % 4 === 0) {
        setLevel((prev) => Math.min(prev + 1, 5));
      }
    }

    setTimeout(() => {
      if (currentIndex < CHALLENGES.length - 1) {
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
      title="Aventura da Leitura"
      description="Atividades de decodificação, fluência e compreensão leitora com histórias interativas."
      targetAreas={['Dislexia', 'Fluência', 'Compreensão']}
      ageRange="6-12 anos"
      difficulty="Médio"
      gradientClass="from-red-500 to-pink-600"
      icon={Gamepad2}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Leia as palavras e textos apresentados',
        'Use o botão de som para ouvir a pronúncia',
        'Responda às perguntas de compreensão',
        'Pratique vocabulário e decodificação',
        'A leitura fica mais fácil com a prática!'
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
              className="h-full bg-gradient-to-r from-red-500 to-pink-600"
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
                currentChallenge.type === 'decode' && "bg-blue-100 text-blue-700",
                currentChallenge.type === 'comprehension' && "bg-purple-100 text-purple-700",
                currentChallenge.type === 'vocabulary' && "bg-green-100 text-green-700",
              )}>
                {currentChallenge.type === 'decode' && '📖 Decodificação'}
                {currentChallenge.type === 'comprehension' && '📚 Compreensão'}
                {currentChallenge.type === 'vocabulary' && '📝 Vocabulário'}
              </span>
            </div>

            {/* Story for comprehension */}
            {currentChallenge.story && (
              <div className="bg-muted rounded-xl p-4 mb-6 relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={() => speakText(currentChallenge.story!)}
                >
                  <Volume2 className="w-4 h-4" />
                </Button>
                <p className="text-lg leading-relaxed pr-10">{currentChallenge.story}</p>
              </div>
            )}

            {/* Word for decode */}
            {currentChallenge.word && (
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <h3 className="text-5xl font-bold tracking-widest text-primary">
                    {currentChallenge.word}
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => speakText(currentChallenge.word!)}
                  >
                    <Volume2 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            )}

            {/* Question */}
            <h3 className="text-lg font-medium text-center mb-6">{currentChallenge.question}</h3>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3">
              {currentChallenge.options.map((option, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={cn(
                    "p-4 rounded-xl border-2 text-lg font-medium transition-all flex items-center justify-center gap-2",
                    currentChallenge.type === 'decode' && "text-4xl",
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
                    <Check className="w-5 h-5 text-green-500" />
                  )}
                  {selectedOption === index && !isCorrect && (
                    <X className="w-5 h-5 text-red-500" />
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
                    "mt-4 p-4 rounded-xl text-center",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}
                >
                  {isCorrect ? (
                    <span className="flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Muito bem! Você leu corretamente!
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <X className="w-5 h-5" />
                      A resposta correta era: {currentChallenge.options[currentChallenge.correctIndex]}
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
                <div className="text-6xl mb-4">📚</div>
                <h2 className="text-2xl font-bold mb-2">Aventura Completa!</h2>
                <p className="text-muted-foreground mb-4">
                  Sua leitura está cada vez melhor!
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

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-red-500 to-pink-600">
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
