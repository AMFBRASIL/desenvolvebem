import { useState, useEffect, useCallback, useRef } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Target, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface TargetItem {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  isTarget: boolean;
  speed: number;
}

const COLORS = {
  target: 'bg-gradient-to-br from-blue-500 to-cyan-500',
  distractor: 'bg-gradient-to-br from-red-400 to-orange-400',
};

const LEVELS = [
  { targets: 1, distractors: 0, speed: 3000, name: 'Aquecimento' },
  { targets: 1, distractors: 2, speed: 2500, name: 'Iniciante' },
  { targets: 2, distractors: 3, speed: 2000, name: 'Fácil' },
  { targets: 2, distractors: 5, speed: 1500, name: 'Médio' },
  { targets: 3, distractors: 6, speed: 1200, name: 'Difícil' },
  { targets: 3, distractors: 8, speed: 1000, name: 'Expert' },
];

export default function FocusTrainer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [lives, setLives] = useState(3);
  const [targets, setTargets] = useState<TargetItem[]>([]);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showFeedback, setShowFeedback] = useState<{ type: 'hit' | 'miss'; x: number; y: number } | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const gameAreaRef = useRef<HTMLDivElement>(null);

  const currentLevel = LEVELS[Math.min(level - 1, LEVELS.length - 1)];

  const generateTarget = useCallback((isTarget: boolean, index: number): TargetItem => {
    const size = isTarget ? 60 : 50;
    return {
      id: Date.now() + index,
      x: Math.random() * 80 + 10,
      y: Math.random() * 70 + 15,
      size,
      color: isTarget ? COLORS.target : COLORS.distractor,
      isTarget,
      speed: currentLevel.speed + (Math.random() * 500 - 250),
    };
  }, [currentLevel.speed]);

  const spawnTargets = useCallback(() => {
    const newTargets: TargetItem[] = [];
    
    for (let i = 0; i < currentLevel.targets; i++) {
      newTargets.push(generateTarget(true, i));
    }
    for (let i = 0; i < currentLevel.distractors; i++) {
      newTargets.push(generateTarget(false, i + currentLevel.targets));
    }
    
    setTargets(newTargets);
  }, [currentLevel, generateTarget]);

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setScore(0);
    setLives(3);
    setHits(0);
    setMisses(0);
    setStreak(0);
    setTimeElapsed(0);
    setGameOver(false);
    spawnTargets();
  }, [spawnTargets]);

  const handleRestart = () => {
    setLevel(1);
    startGame();
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isPaused && !gameOver) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isPaused, gameOver]);

  useEffect(() => {
    if (!isPlaying || isPaused || gameOver) return;

    const interval = setInterval(() => {
      spawnTargets();
    }, currentLevel.speed);

    return () => clearInterval(interval);
  }, [isPlaying, isPaused, gameOver, spawnTargets, currentLevel.speed]);

  const handleTargetClick = (target: TargetItem, e: React.MouseEvent) => {
    const rect = gameAreaRef.current?.getBoundingClientRect();
    if (!rect) return;

    const feedbackX = ((e.clientX - rect.left) / rect.width) * 100;
    const feedbackY = ((e.clientY - rect.top) / rect.height) * 100;

    if (target.isTarget) {
      // Hit!
      const newStreak = streak + 1;
      setStreak(newStreak);
      setHits((prev) => prev + 1);
      
      const points = 10 * (1 + Math.floor(newStreak / 3));
      setScore((prev) => prev + points);
      
      setShowFeedback({ type: 'hit', x: feedbackX, y: feedbackY });
      
      setTargets((prev) => prev.filter((t) => t.id !== target.id));
      
      // Level up every 10 hits
      if ((hits + 1) % 10 === 0 && level < LEVELS.length) {
        setLevel((prev) => prev + 1);
      }
    } else {
      // Miss - clicked distractor
      setStreak(0);
      setMisses((prev) => prev + 1);
      setLives((prev) => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameOver(true);
        }
        return newLives;
      });
      
      setShowFeedback({ type: 'miss', x: feedbackX, y: feedbackY });
    }

    setTimeout(() => setShowFeedback(null), 500);
  };

  return (
    <GameLayout
      title="Treinador de Foco"
      description="Atividades interativas para melhorar sustentação da atenção e controle de impulsos."
      targetAreas={['TDAH', 'Impulsividade', 'Foco']}
      ageRange="5-14 anos"
      difficulty="Médio"
      gradientClass="from-blue-500 to-cyan-600"
      icon={Target}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      onPause={() => setIsPaused(!isPaused)}
      showInstructions={!isPlaying}
      instructions={[
        'Clique nos alvos AZUIS o mais rápido possível',
        'Evite clicar nos alvos VERMELHOS (distratores)',
        'Cada erro custa uma vida - você tem 3 vidas',
        'Acertos consecutivos aumentam seus pontos',
        'A velocidade aumenta conforme você avança de nível'
      ]}
      onStart={startGame}
    >
      <div className="max-w-4xl mx-auto">
        {/* Game Stats */}
        <div className="flex justify-center gap-4 mb-4">
          <div className="bg-card rounded-lg px-4 py-2 border">
            <span className="text-sm text-muted-foreground">Acertos:</span>
            <span className="font-bold ml-2 text-green-500">{hits}</span>
          </div>
          <div className="bg-card rounded-lg px-4 py-2 border">
            <span className="text-sm text-muted-foreground">Erros:</span>
            <span className="font-bold ml-2 text-red-500">{misses}</span>
          </div>
          <div className="bg-card rounded-lg px-4 py-2 border flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Vidas:</span>
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={i < lives ? "text-red-500" : "text-gray-300"}>❤️</span>
              ))}
            </div>
          </div>
          {streak >= 3 && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg px-4 py-2 flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              <span className="font-bold">Série x{streak}</span>
            </motion.div>
          )}
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-6 mb-4">
          <div className="flex items-center gap-2">
            <div className={cn("w-6 h-6 rounded-full", COLORS.target)} />
            <span className="text-sm">Clique aqui</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={cn("w-6 h-6 rounded-full", COLORS.distractor)} />
            <span className="text-sm">Evite!</span>
          </div>
        </div>

        {/* Game Area */}
        <div 
          ref={gameAreaRef}
          className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl h-[400px] md:h-[500px] overflow-hidden border-2 border-slate-700"
        >
          {/* Targets */}
          <AnimatePresence>
            {targets.map((target) => (
              <motion.button
                key={target.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => handleTargetClick(target, e)}
                className={cn(
                  "absolute rounded-full cursor-pointer shadow-lg transition-transform hover:scale-110",
                  target.color,
                  target.isTarget && "ring-4 ring-white/30"
                )}
                style={{
                  left: `${target.x}%`,
                  top: `${target.y}%`,
                  width: target.size,
                  height: target.size,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {target.isTarget && (
                  <Target className="w-6 h-6 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                )}
              </motion.button>
            ))}
          </AnimatePresence>

          {/* Feedback */}
          <AnimatePresence>
            {showFeedback && (
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ opacity: 0 }}
                className="absolute pointer-events-none"
                style={{ left: `${showFeedback.x}%`, top: `${showFeedback.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <span className={cn(
                  "text-4xl font-bold",
                  showFeedback.type === 'hit' ? "text-green-400" : "text-red-400"
                )}>
                  {showFeedback.type === 'hit' ? '+10' : '-1'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pause Overlay */}
          {isPaused && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="text-4xl mb-4">⏸️</div>
                <h3 className="text-xl font-bold">Jogo Pausado</h3>
                <p className="text-sm opacity-70">Clique em play para continuar</p>
              </div>
            </div>
          )}
        </div>

        {/* Game Over Modal */}
        <AnimatePresence>
          {gameOver && (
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
                <div className="text-6xl mb-4">🎮</div>
                <h2 className="text-2xl font-bold mb-2">Fim de Jogo!</h2>
                <p className="text-muted-foreground mb-4">
                  Excelente treino de foco!
                </p>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-500">{hits}</div>
                    <div className="text-xs text-muted-foreground">Acertos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{level}</div>
                    <div className="text-xs text-muted-foreground">Nível</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-blue-500 to-cyan-600">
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
