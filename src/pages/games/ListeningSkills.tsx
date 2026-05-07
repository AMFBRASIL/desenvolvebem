import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Ear, Volume2, Check, X, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface AudioChallenge {
  id: number;
  type: 'animal-sound' | 'word-rhyme' | 'syllable-count';
  audio: string;
  question: string;
  options: { text: string; emoji?: string }[];
  correctIndex: number;
}

const CHALLENGES: AudioChallenge[] = [
  { 
    id: 1, type: 'animal-sound', audio: 'cachorro', question: 'Qual animal faz este som?',
    options: [{ text: 'Gato', emoji: '🐱' }, { text: 'Cachorro', emoji: '🐕' }, { text: 'Pássaro', emoji: '🐦' }, { text: 'Vaca', emoji: '🐄' }],
    correctIndex: 1
  },
  { 
    id: 2, type: 'animal-sound', audio: 'gato', question: 'Qual animal faz este som?',
    options: [{ text: 'Gato', emoji: '🐱' }, { text: 'Leão', emoji: '🦁' }, { text: 'Cachorro', emoji: '🐕' }, { text: 'Rato', emoji: '🐭' }],
    correctIndex: 0
  },
  { 
    id: 3, type: 'word-rhyme', audio: 'pato', question: 'Qual palavra rima com "PATO"?',
    options: [{ text: 'Casa' }, { text: 'Gato' }, { text: 'Mesa' }, { text: 'Bola' }],
    correctIndex: 1
  },
  { 
    id: 4, type: 'word-rhyme', audio: 'mão', question: 'Qual palavra rima com "MÃO"?',
    options: [{ text: 'Pé' }, { text: 'Dedo' }, { text: 'Chão' }, { text: 'Braço' }],
    correctIndex: 2
  },
  { 
    id: 5, type: 'syllable-count', audio: 'borboleta', question: 'Quantas sílabas tem "BORBOLETA"?',
    options: [{ text: '2 sílabas' }, { text: '3 sílabas' }, { text: '4 sílabas' }, { text: '5 sílabas' }],
    correctIndex: 2
  },
  { 
    id: 6, type: 'syllable-count', audio: 'sol', question: 'Quantas sílabas tem "SOL"?',
    options: [{ text: '1 sílaba' }, { text: '2 sílabas' }, { text: '3 sílabas' }, { text: '4 sílabas' }],
    correctIndex: 0
  },
  { 
    id: 7, type: 'word-rhyme', audio: 'flor', question: 'Qual palavra rima com "FLOR"?',
    options: [{ text: 'Amor' }, { text: 'Sol' }, { text: 'Mar' }, { text: 'Céu' }],
    correctIndex: 0
  },
  { 
    id: 8, type: 'animal-sound', audio: 'vaca', question: 'Qual animal faz este som?',
    options: [{ text: 'Porco', emoji: '🐷' }, { text: 'Ovelha', emoji: '🐑' }, { text: 'Vaca', emoji: '🐄' }, { text: 'Cavalo', emoji: '🐴' }],
    correctIndex: 2
  },
  { 
    id: 9, type: 'syllable-count', audio: 'elefante', question: 'Quantas sílabas tem "ELEFANTE"?',
    options: [{ text: '2 sílabas' }, { text: '3 sílabas' }, { text: '4 sílabas' }, { text: '5 sílabas' }],
    correctIndex: 2
  },
  { 
    id: 10, type: 'word-rhyme', audio: 'lua', question: 'Qual palavra rima com "LUA"?',
    options: [{ text: 'Sol' }, { text: 'Estrela' }, { text: 'Rua' }, { text: 'Noite' }],
    correctIndex: 2
  },
  { 
    id: 11, type: 'animal-sound', audio: 'galinha', question: 'Qual animal faz este som?',
    options: [{ text: 'Pato', emoji: '🦆' }, { text: 'Galinha', emoji: '🐔' }, { text: 'Peru', emoji: '🦃' }, { text: 'Ganso', emoji: '🪿' }],
    correctIndex: 1
  },
  { 
    id: 12, type: 'syllable-count', audio: 'casa', question: 'Quantas sílabas tem "CASA"?',
    options: [{ text: '1 sílaba' }, { text: '2 sílabas' }, { text: '3 sílabas' }, { text: '4 sílabas' }],
    correctIndex: 1
  },
];

const ANIMAL_SOUNDS: Record<string, string> = {
  cachorro: 'Au au!',
  gato: 'Miau!',
  vaca: 'Muuuu!',
  galinha: 'Có có có!',
};

export default function ListeningSkills() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [shuffledChallenges, setShuffledChallenges] = useState<AudioChallenge[]>([]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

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

  const playAudio = () => {
    setIsAudioPlaying(true);
    
    if ('speechSynthesis' in window) {
      let textToSpeak = currentChallenge.audio;
      
      if (currentChallenge.type === 'animal-sound') {
        textToSpeak = ANIMAL_SOUNDS[currentChallenge.audio] || currentChallenge.audio;
      }
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.8;
      utterance.onend = () => setIsAudioPlaying(false);
      speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsAudioPlaying(false), 1000);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(index);
    const correct = index === currentChallenge.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      setScore((prev) => prev + 12);
      if ((currentIndex + 1) % 4 === 0) {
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
    }, 1500);
  };

  return (
    <GameLayout
      title="Escuta Ativa"
      description="Treinamento auditivo para melhorar processamento e discriminação de sons."
      targetAreas={['TPAS', 'Atenção Auditiva', 'Linguagem']}
      ageRange="5-14 anos"
      difficulty="Médio"
      gradientClass="from-pink-500 to-rose-600"
      icon={Ear}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Clique no botão de som para ouvir o áudio',
        'Preste atenção ao som ou palavra apresentada',
        'Escolha a resposta correta entre as opções',
        'Exercite rimas, sílabas e sons de animais',
        'A prática melhora seu processamento auditivo!'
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
              className="h-full bg-gradient-to-r from-pink-500 to-rose-600"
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
            {/* Challenge Type Badge */}
            <div className="flex justify-center mb-6">
              <span className={cn(
                "text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1",
                currentChallenge.type === 'animal-sound' && "bg-green-100 text-green-700",
                currentChallenge.type === 'word-rhyme' && "bg-blue-100 text-blue-700",
                currentChallenge.type === 'syllable-count' && "bg-purple-100 text-purple-700",
              )}>
                {currentChallenge.type === 'animal-sound' && '🐾 Som de Animal'}
                {currentChallenge.type === 'word-rhyme' && <><Music className="w-3 h-3" /> Rimas</>}
                {currentChallenge.type === 'syllable-count' && '📝 Sílabas'}
              </span>
            </div>

            {/* Audio Button */}
            <div className="text-center mb-6">
              <motion.button
                onClick={playAudio}
                disabled={isAudioPlaying}
                className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 transition-all",
                  "bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-lg",
                  isAudioPlaying && "animate-pulse scale-110"
                )}
                whileTap={{ scale: 0.95 }}
              >
                <Volume2 className={cn("w-10 h-10", isAudioPlaying && "animate-bounce")} />
              </motion.button>
              
              <p className="text-sm text-muted-foreground mb-2">
                Clique para ouvir
              </p>
              
              <h3 className="text-xl font-semibold">{currentChallenge.question}</h3>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3">
              {currentChallenge.options.map((option, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={cn(
                    "p-4 rounded-xl border-2 text-lg font-medium transition-all flex items-center justify-center gap-2",
                    selectedOption === null && "hover:border-primary hover:bg-primary/5 cursor-pointer",
                    selectedOption === index && isCorrect && "border-green-500 bg-green-50 text-green-700",
                    selectedOption === index && !isCorrect && "border-red-500 bg-red-50 text-red-700",
                    selectedOption !== null && index === currentChallenge.correctIndex && "border-green-500 bg-green-50 text-green-700",
                    selectedOption !== null && selectedOption !== index && index !== currentChallenge.correctIndex && "opacity-50"
                  )}
                  whileTap={{ scale: 0.98 }}
                >
                  {option.emoji && <span className="text-2xl">{option.emoji}</span>}
                  {option.text}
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
                    "mt-4 p-4 rounded-xl text-center flex items-center justify-center gap-2",
                    isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}
                >
                  {isCorrect ? (
                    <>
                      <Check className="w-5 h-5" />
                      Excelente! Sua escuta está afiada!
                    </>
                  ) : (
                    <>
                      <X className="w-5 h-5" />
                      Continue praticando sua escuta!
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
                <div className="text-6xl mb-4">👂</div>
                <h2 className="text-2xl font-bold mb-2">Treino Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Seu processamento auditivo está cada vez melhor!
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

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-pink-500 to-rose-600">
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
