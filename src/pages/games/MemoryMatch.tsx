import { useState, useEffect, useCallback } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Brain, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const EMOJIS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🥝', '🍑', '🥭', '🍍', '🥥', '🍌'];

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const generateCards = (pairCount: number): Card[] => {
  const selectedEmojis = EMOJIS.slice(0, pairCount);
  const cards = [...selectedEmojis, ...selectedEmojis].map((emoji, index) => ({
    id: index,
    emoji,
    isFlipped: false,
    isMatched: false,
  }));
  
  // Shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  
  return cards;
};

const LEVELS = [
  { pairs: 4, gridCols: 4, name: 'Iniciante' },
  { pairs: 6, gridCols: 4, name: 'Fácil' },
  { pairs: 8, gridCols: 4, name: 'Médio' },
  { pairs: 10, gridCols: 5, name: 'Difícil' },
  { pairs: 12, gridCols: 6, name: 'Expert' },
];

export default function MemoryMatch() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [combo, setCombo] = useState(0);

  const currentLevel = LEVELS[Math.min(level - 1, LEVELS.length - 1)];

  const startGame = useCallback(() => {
    setCards(generateCards(currentLevel.pairs));
    setFlippedCards([]);
    setMoves(0);
    setIsPlaying(true);
    setShowLevelComplete(false);
  }, [currentLevel.pairs]);

  const handleRestart = () => {
    setScore(0);
    setLevel(1);
    setTimeElapsed(0);
    setCombo(0);
    startGame();
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !showLevelComplete) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, showLevelComplete]);

  const handleCardClick = (cardId: number) => {
    if (flippedCards.length >= 2) return;
    if (cards[cardId].isFlipped || cards[cardId].isMatched) return;

    const newCards = [...cards];
    newCards[cardId].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      const [first, second] = newFlipped;
      
      if (cards[first].emoji === cards[second].emoji) {
        // Match!
        setTimeout(() => {
          const matchedCards = [...cards];
          matchedCards[first].isMatched = true;
          matchedCards[second].isMatched = true;
          setCards(matchedCards);
          setFlippedCards([]);
          
          const newCombo = combo + 1;
          setCombo(newCombo);
          setScore((prev) => prev + (10 * newCombo));
          
          // Check if level complete
          if (matchedCards.every((c) => c.isMatched)) {
            setShowLevelComplete(true);
          }
        }, 300);
      } else {
        // No match
        setCombo(0);
        setTimeout(() => {
          const resetCards = [...cards];
          resetCards[first].isFlipped = false;
          resetCards[second].isFlipped = false;
          setCards(resetCards);
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const nextLevel = () => {
    if (level < LEVELS.length) {
      setLevel((prev) => prev + 1);
      setShowLevelComplete(false);
      setTimeout(() => {
        setCards(generateCards(LEVELS[level].pairs));
        setFlippedCards([]);
        setMoves(0);
      }, 100);
    }
  };

  return (
    <GameLayout
      title="Jogo da Memória Terapêutico"
      description="Exercita memória de trabalho e atenção visual com níveis progressivos e temas personalizáveis."
      targetAreas={['TDAH', 'Memória', 'Atenção']}
      ageRange="4-12 anos"
      difficulty="Fácil"
      gradientClass="from-violet-500 to-purple-600"
      icon={Brain}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Clique em uma carta para virá-la',
        'Memorize a posição das figuras',
        'Encontre todos os pares para completar o nível',
        'Quanto menos movimentos, mais pontos!',
        'Acertos consecutivos dão combo de pontos'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Game Stats */}
        <div className="flex justify-center gap-4 mb-6">
          <div className="bg-card rounded-lg px-4 py-2 border">
            <span className="text-sm text-muted-foreground">Movimentos:</span>
            <span className="font-bold ml-2">{moves}</span>
          </div>
          <div className="bg-card rounded-lg px-4 py-2 border">
            <span className="text-sm text-muted-foreground">Nível:</span>
            <span className="font-bold ml-2">{currentLevel.name}</span>
          </div>
          {combo > 1 && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg px-4 py-2"
            >
              <span className="font-bold">🔥 Combo x{combo}</span>
            </motion.div>
          )}
        </div>

        {/* Card Grid */}
        <div 
          className={cn(
            "grid gap-2 md:gap-3",
            currentLevel.gridCols === 4 && "grid-cols-4",
            currentLevel.gridCols === 5 && "grid-cols-5",
            currentLevel.gridCols === 6 && "grid-cols-6",
          )}
        >
          {cards.map((card) => (
            <motion.button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={cn(
                "aspect-square rounded-xl text-3xl md:text-4xl flex items-center justify-center transition-all duration-300 border-2",
                card.isFlipped || card.isMatched
                  ? "bg-white border-primary shadow-lg"
                  : "bg-gradient-to-br from-violet-500 to-purple-600 border-violet-400 hover:scale-105 cursor-pointer"
              )}
              whileTap={{ scale: 0.95 }}
              disabled={card.isFlipped || card.isMatched}
            >
              <AnimatePresence mode="wait">
                {card.isFlipped || card.isMatched ? (
                  <motion.span
                    key="emoji"
                    initial={{ rotateY: 90 }}
                    animate={{ rotateY: 0 }}
                    exit={{ rotateY: 90 }}
                  >
                    {card.isMatched && <Check className="absolute top-1 right-1 w-4 h-4 text-green-500" />}
                    {card.emoji}
                  </motion.span>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ rotateY: 90 }}
                    animate={{ rotateY: 0 }}
                    exit={{ rotateY: 90 }}
                    className="w-8 h-8 rounded-full bg-white/20"
                  />
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>

        {/* Level Complete Modal */}
        <AnimatePresence>
          {showLevelComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 20 }}
                className="bg-card rounded-2xl p-8 max-w-sm w-full text-center border shadow-xl"
              >
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold mb-2">Nível Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Você completou em {moves} movimentos
                </p>
                
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="text-center">
                    <div className="text-2xl font-bold">{timeElapsed}s</div>
                    <div className="text-xs text-muted-foreground">Tempo</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={handleRestart} className="flex-1">
                    Reiniciar
                  </Button>
                  {level < LEVELS.length && (
                    <Button onClick={nextLevel} className="flex-1 bg-gradient-to-r from-violet-500 to-purple-600">
                      Próximo Nível
                    </Button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameLayout>
  );
}
