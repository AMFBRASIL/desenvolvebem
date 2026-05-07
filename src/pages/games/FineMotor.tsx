import { useState, useCallback, useRef, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Hand, Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface TracingChallenge {
  id: number;
  type: 'letter' | 'shape' | 'number';
  target: string;
  displayName: string;
  path: string;
}

const CHALLENGES: TracingChallenge[] = [
  { id: 1, type: 'letter', target: 'A', displayName: 'Letra A', path: 'M50,150 L100,50 L150,150 M70,110 L130,110' },
  { id: 2, type: 'letter', target: 'B', displayName: 'Letra B', path: 'M60,50 L60,150 M60,50 Q140,50 140,100 Q140,100 60,100 M60,100 Q150,100 150,150 Q150,150 60,150' },
  { id: 3, type: 'shape', target: 'circle', displayName: 'Círculo', path: 'M100,50 A50,50 0 1,1 100,150 A50,50 0 1,1 100,50' },
  { id: 4, type: 'shape', target: 'square', displayName: 'Quadrado', path: 'M50,50 L150,50 L150,150 L50,150 Z' },
  { id: 5, type: 'number', target: '1', displayName: 'Número 1', path: 'M80,70 L100,50 L100,150' },
  { id: 6, type: 'number', target: '2', displayName: 'Número 2', path: 'M60,70 Q60,50 100,50 Q140,50 140,80 Q140,100 60,150 L140,150' },
  { id: 7, type: 'shape', target: 'triangle', displayName: 'Triângulo', path: 'M100,50 L150,150 L50,150 Z' },
  { id: 8, type: 'letter', target: 'C', displayName: 'Letra C', path: 'M140,70 Q100,30 60,70 Q50,100 60,130 Q100,170 140,130' },
  { id: 9, type: 'number', target: '3', displayName: 'Número 3', path: 'M60,50 L140,50 L100,100 Q140,100 140,125 Q140,150 100,150 Q60,150 60,130' },
  { id: 10, type: 'shape', target: 'star', displayName: 'Estrela', path: 'M100,30 L115,70 L160,70 L125,100 L140,145 L100,120 L60,145 L75,100 L40,70 L85,70 Z' },
];

interface Point {
  x: number;
  y: number;
}

export default function FineMotor() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnPath, setDrawnPath] = useState<Point[]>([]);
  const [showComplete, setShowComplete] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [completedChallenges, setCompletedChallenges] = useState(0);
  const canvasRef = useRef<HTMLDivElement>(null);

  const currentChallenge = CHALLENGES[currentIndex];

  const startGame = useCallback(() => {
    setCurrentIndex(0);
    setScore(0);
    setCompletedChallenges(0);
    setIsPlaying(true);
    setShowComplete(false);
    setDrawnPath([]);
    setAccuracy(null);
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

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    if (!canvasRef.current) return null;
    
    const rect = canvasRef.current.getBoundingClientRect();
    
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const point = getCoordinates(e);
    if (point) {
      setDrawnPath([point]);
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const point = getCoordinates(e);
    if (point) {
      setDrawnPath((prev) => [...prev, point]);
    }
  };

  const handleEnd = () => {
    setIsDrawing(false);
  };

  const calculateAccuracy = (): number => {
    // Simplified accuracy calculation based on path length and coverage
    const pathLength = drawnPath.length;
    if (pathLength < 10) return 0;
    
    // Check if path covers reasonable area
    const minX = Math.min(...drawnPath.map(p => p.x));
    const maxX = Math.max(...drawnPath.map(p => p.x));
    const minY = Math.min(...drawnPath.map(p => p.y));
    const maxY = Math.max(...drawnPath.map(p => p.y));
    
    const coverage = ((maxX - minX) * (maxY - minY)) / (200 * 200);
    const lengthScore = Math.min(pathLength / 50, 1);
    
    return Math.round((coverage * 0.5 + lengthScore * 0.5) * 100);
  };

  const submitDrawing = () => {
    const acc = calculateAccuracy();
    setAccuracy(acc);
    
    const points = Math.round((acc / 100) * 20);
    setScore((prev) => prev + points);
    setCompletedChallenges((prev) => prev + 1);

    if ((completedChallenges + 1) % 3 === 0) {
      setLevel((prev) => Math.min(prev + 1, 5));
    }

    setTimeout(() => {
      if (currentIndex < CHALLENGES.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setDrawnPath([]);
        setAccuracy(null);
      } else {
        setShowComplete(true);
      }
    }, 2000);
  };

  const clearDrawing = () => {
    setDrawnPath([]);
    setAccuracy(null);
  };

  const pathToSvg = (points: Point[]): string => {
    if (points.length < 2) return '';
    return points.reduce((path, point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      return `${path} L ${point.x} ${point.y}`;
    }, '');
  };

  return (
    <GameLayout
      title="Coordenação Motora Fina"
      description="Atividades de traçado, recorte virtual e manipulação para desenvolver habilidades motoras."
      targetAreas={['TDC', 'Disgrafia', 'Coordenação']}
      ageRange="4-10 anos"
      difficulty="Fácil"
      gradientClass="from-lime-500 to-green-600"
      icon={Hand}
      score={score}
      level={level}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Observe o modelo a ser traçado',
        'Use o dedo ou mouse para desenhar por cima',
        'Tente seguir o caminho com precisão',
        'Clique em "Verificar" quando terminar',
        'Quanto mais preciso, mais pontos você ganha!'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Progresso</span>
            <span>{currentIndex + 1} de {CHALLENGES.length}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-lime-500 to-green-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / CHALLENGES.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Challenge Card */}
        <div className="bg-card rounded-2xl p-6 border shadow-lg">
          {/* Challenge Type Badge */}
          <div className="flex justify-between items-center mb-4">
            <span className={cn(
              "text-xs px-3 py-1 rounded-full font-medium",
              currentChallenge.type === 'letter' && "bg-blue-100 text-blue-700",
              currentChallenge.type === 'shape' && "bg-purple-100 text-purple-700",
              currentChallenge.type === 'number' && "bg-amber-100 text-amber-700",
            )}>
              {currentChallenge.type === 'letter' && '✏️ Letra'}
              {currentChallenge.type === 'shape' && '🔷 Forma'}
              {currentChallenge.type === 'number' && '🔢 Número'}
            </span>
            <span className="text-sm font-medium">{currentChallenge.displayName}</span>
          </div>

          {/* Drawing Canvas */}
          <div
            ref={canvasRef}
            className="relative w-full aspect-square max-w-[300px] mx-auto bg-white rounded-xl border-2 border-dashed border-gray-300 mb-4 cursor-crosshair touch-none"
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
          >
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200">
              {/* Guide path */}
              <path
                d={currentChallenge.path}
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="20"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-50"
              />
              <path
                d={currentChallenge.path}
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="8 4"
              />
              
              {/* User drawn path */}
              {drawnPath.length > 1 && (
                <path
                  d={pathToSvg(drawnPath)}
                  fill="none"
                  stroke="url(#drawGradient)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              
              <defs>
                <linearGradient id="drawGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#84CC16" />
                  <stop offset="100%" stopColor="#22C55E" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Accuracy Feedback */}
          <AnimatePresence>
            {accuracy !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "mb-4 p-4 rounded-xl text-center",
                  accuracy >= 70 ? "bg-green-100" : accuracy >= 40 ? "bg-amber-100" : "bg-red-100"
                )}
              >
                <div className="flex items-center justify-center gap-2 mb-1">
                  {accuracy >= 70 ? (
                    <>
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-green-700">Excelente!</span>
                    </>
                  ) : accuracy >= 40 ? (
                    <>
                      <Star className="w-5 h-5 text-amber-600" />
                      <span className="font-semibold text-amber-700">Bom trabalho!</span>
                    </>
                  ) : (
                    <span className="font-semibold text-red-700">Tente novamente!</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Precisão: {accuracy}%
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={clearDrawing}
              className="flex-1"
              disabled={accuracy !== null}
            >
              Limpar
            </Button>
            <Button 
              onClick={submitDrawing}
              className="flex-1 bg-gradient-to-r from-lime-500 to-green-600"
              disabled={drawnPath.length < 10 || accuracy !== null}
            >
              <Check className="w-4 h-4 mr-2" />
              Verificar
            </Button>
          </div>
        </div>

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
                <div className="text-6xl mb-4">✋</div>
                <h2 className="text-2xl font-bold mb-2">Treino Completo!</h2>
                <p className="text-muted-foreground mb-4">
                  Sua coordenação motora está cada vez melhor!
                </p>
                
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className="text-xs text-muted-foreground">Pontos</div>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="text-center">
                    <div className="text-2xl font-bold">{completedChallenges}</div>
                    <div className="text-xs text-muted-foreground">Desafios</div>
                  </div>
                </div>

                <Button onClick={handleRestart} className="w-full bg-gradient-to-r from-lime-500 to-green-600">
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
