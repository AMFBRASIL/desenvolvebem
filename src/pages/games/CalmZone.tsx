import { useState, useCallback, useEffect } from 'react';
import { GameLayout } from '@/components/games/GameLayout';
import { Timer, Wind, Sparkles, Heart, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

type ExerciseType = 'breathing' | 'grounding' | 'visualization';

interface CalmExercise {
  id: string;
  type: ExerciseType;
  title: string;
  description: string;
  duration: number; // in seconds
  icon: React.ElementType;
}

const EXERCISES: CalmExercise[] = [
  {
    id: 'breathing-4-7-8',
    type: 'breathing',
    title: 'Respiração 4-7-8',
    description: 'Inspire por 4 segundos, segure por 7, expire por 8. Essa técnica ajuda a acalmar o sistema nervoso.',
    duration: 60,
    icon: Wind,
  },
  {
    id: 'box-breathing',
    type: 'breathing',
    title: 'Respiração Quadrada',
    description: 'Inspire, segure, expire e segure - cada fase por 4 segundos. Forma um quadrado de calma.',
    duration: 60,
    icon: Timer,
  },
  {
    id: 'grounding-5-4-3-2-1',
    type: 'grounding',
    title: 'Técnica 5-4-3-2-1',
    description: 'Use seus sentidos: 5 coisas que você vê, 4 que ouve, 3 que sente, 2 que cheira, 1 que prova.',
    duration: 120,
    icon: Sparkles,
  },
  {
    id: 'visualization-safe-place',
    type: 'visualization',
    title: 'Lugar Seguro',
    description: 'Imagine um lugar onde você se sente completamente seguro e em paz. Pode ser real ou imaginário.',
    duration: 90,
    icon: Moon,
  },
];

export default function CalmZone() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [selectedExercise, setSelectedExercise] = useState<CalmExercise | null>(null);
  const [exercisePhase, setExercisePhase] = useState<'inhale' | 'hold' | 'exhale' | 'hold2'>('inhale');
  const [phaseTime, setPhaseTime] = useState(0);
  const [exerciseComplete, setExerciseComplete] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setSelectedExercise(null);
    setCompletedExercises([]);
    setScore(0);
    setTimeElapsed(0);
  }, []);

  const handleRestart = () => {
    startGame();
  };

  const selectExercise = (exercise: CalmExercise) => {
    setSelectedExercise(exercise);
    setPhaseTime(0);
    setExercisePhase('inhale');
    setExerciseComplete(false);
  };

  // Main timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && selectedExercise && !exerciseComplete) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => {
          const newTime = prev + 1;
          if (newTime >= selectedExercise.duration) {
            setExerciseComplete(true);
            setScore((s) => s + 50);
            setCompletedExercises((ce) => [...ce, selectedExercise.id]);
          }
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedExercise, exerciseComplete]);

  // Breathing phase timer
  useEffect(() => {
    if (!selectedExercise || selectedExercise.type !== 'breathing' || exerciseComplete) return;

    const phaseDurations: Record<string, Record<string, number>> = {
      'breathing-4-7-8': { inhale: 4, hold: 7, exhale: 8, hold2: 0 },
      'box-breathing': { inhale: 4, hold: 4, exhale: 4, hold2: 4 },
    };

    const durations = phaseDurations[selectedExercise.id];
    if (!durations) return;

    const interval = setInterval(() => {
      setPhaseTime((prev) => {
        const newTime = prev + 1;
        const currentPhaseDuration = durations[exercisePhase];
        
        if (newTime >= currentPhaseDuration) {
          // Move to next phase
          if (exercisePhase === 'inhale') setExercisePhase('hold');
          else if (exercisePhase === 'hold') setExercisePhase('exhale');
          else if (exercisePhase === 'exhale') {
            if (durations.hold2 > 0) setExercisePhase('hold2');
            else setExercisePhase('inhale');
          }
          else if (exercisePhase === 'hold2') setExercisePhase('inhale');
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [selectedExercise, exercisePhase, exerciseComplete]);

  const getPhaseLabel = () => {
    switch (exercisePhase) {
      case 'inhale': return 'Inspire...';
      case 'hold': return 'Segure...';
      case 'exhale': return 'Expire...';
      case 'hold2': return 'Segure...';
    }
  };

  const getCircleScale = () => {
    if (exercisePhase === 'inhale') return 1 + (phaseTime / 4) * 0.5;
    if (exercisePhase === 'exhale') return 1.5 - (phaseTime / 4) * 0.5;
    return 1.5;
  };

  return (
    <GameLayout
      title="Zona da Calma"
      description="Exercícios de respiração, mindfulness e regulação emocional para crianças ansiosas."
      targetAreas={['Ansiedade', 'Regulação', 'Relaxamento']}
      ageRange="4-16 anos"
      difficulty="Fácil"
      gradientClass="from-sky-500 to-cyan-600"
      icon={Timer}
      score={score}
      level={1}
      timeElapsed={timeElapsed}
      isPlaying={isPlaying}
      onRestart={handleRestart}
      showInstructions={!isPlaying}
      instructions={[
        'Escolha um exercício de relaxamento',
        'Siga as instruções de respiração ou visualização',
        'Respire fundo e relaxe durante o exercício',
        'Complete o tempo para ganhar pontos',
        'Pratique regularmente para melhores resultados!'
      ]}
      onStart={startGame}
    >
      <div className="max-w-2xl mx-auto">
        {!selectedExercise ? (
          // Exercise Selection
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-center mb-6">Escolha um exercício de relaxamento</h2>
            
            <div className="grid gap-4">
              {EXERCISES.map((exercise) => {
                const Icon = exercise.icon;
                const isCompleted = completedExercises.includes(exercise.id);
                
                return (
                  <motion.button
                    key={exercise.id}
                    onClick={() => selectExercise(exercise)}
                    className={cn(
                      "p-6 rounded-2xl border-2 text-left transition-all",
                      "hover:border-primary hover:bg-primary/5",
                      isCompleted && "border-green-500 bg-green-50"
                    )}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "w-14 h-14 rounded-xl flex items-center justify-center",
                        exercise.type === 'breathing' && "bg-sky-100 text-sky-600",
                        exercise.type === 'grounding' && "bg-purple-100 text-purple-600",
                        exercise.type === 'visualization' && "bg-indigo-100 text-indigo-600",
                      )}>
                        <Icon className="w-7 h-7" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{exercise.title}</h3>
                          {isCompleted && <span className="text-green-500">✓</span>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{exercise.description}</p>
                        <span className="text-xs bg-muted px-2 py-1 rounded">
                          {Math.floor(exercise.duration / 60)}:{(exercise.duration % 60).toString().padStart(2, '0')} min
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {completedExercises.length > 0 && (
              <div className="text-center mt-6 p-4 bg-green-50 rounded-xl">
                <Heart className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="font-medium text-green-700">
                  Você completou {completedExercises.length} exercício(s)!
                </p>
              </div>
            )}
          </div>
        ) : (
          // Active Exercise
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl p-6 border shadow-lg"
            >
              <h2 className="text-2xl font-bold mb-2">{selectedExercise.title}</h2>
              <p className="text-muted-foreground mb-8">{selectedExercise.description}</p>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Progresso</span>
                  <span>{Math.floor((timeElapsed / selectedExercise.duration) * 100)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-sky-500 to-cyan-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${(timeElapsed / selectedExercise.duration) * 100}%` }}
                  />
                </div>
              </div>

              {/* Breathing Animation */}
              {selectedExercise.type === 'breathing' && !exerciseComplete && (
                <div className="relative flex items-center justify-center h-64 mb-8">
                  <motion.div
                    className="absolute w-48 h-48 rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 opacity-30"
                    animate={{ scale: getCircleScale() }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                  />
                  <motion.div
                    className="absolute w-40 h-40 rounded-full bg-gradient-to-br from-sky-500 to-cyan-600 opacity-50"
                    animate={{ scale: getCircleScale() }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                  />
                  <motion.div
                    className="w-32 h-32 rounded-full bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center"
                    animate={{ scale: getCircleScale() }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                  >
                    <span className="text-white font-bold text-lg">{getPhaseLabel()}</span>
                  </motion.div>
                </div>
              )}

              {/* Grounding Exercise */}
              {selectedExercise.type === 'grounding' && !exerciseComplete && (
                <div className="space-y-4 mb-8 text-left max-w-md mx-auto">
                  {[
                    { num: 5, sense: 'coisas que você pode VER', emoji: '👀' },
                    { num: 4, sense: 'coisas que você pode OUVIR', emoji: '👂' },
                    { num: 3, sense: 'coisas que você pode SENTIR', emoji: '✋' },
                    { num: 2, sense: 'coisas que você pode CHEIRAR', emoji: '👃' },
                    { num: 1, sense: 'coisa que você pode PROVAR', emoji: '👅' },
                  ].map((item, index) => (
                    <motion.div
                      key={item.num}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.5 }}
                      className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                    >
                      <span className="text-2xl">{item.emoji}</span>
                      <span className="font-medium">{item.num} {item.sense}</span>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Visualization */}
              {selectedExercise.type === 'visualization' && !exerciseComplete && (
                <div className="mb-8">
                  <motion.div
                    className="relative w-64 h-64 mx-auto rounded-full overflow-hidden"
                    animate={{ 
                      boxShadow: [
                        '0 0 20px rgba(99, 102, 241, 0.3)',
                        '0 0 60px rgba(99, 102, 241, 0.5)',
                        '0 0 20px rgba(99, 102, 241, 0.3)',
                      ]
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-white p-6">
                        <Moon className="w-12 h-12 mx-auto mb-4" />
                        <p className="font-medium">Feche os olhos e imagine seu lugar seguro...</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Exercise Complete */}
              <AnimatePresence>
                {exerciseComplete && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-8"
                  >
                    <div className="text-6xl mb-4">😌</div>
                    <h3 className="text-xl font-bold mb-2">Exercício Completo!</h3>
                    <p className="text-muted-foreground mb-4">Você está mais calmo agora?</p>
                    <div className="flex justify-center gap-4 mb-6">
                      <span className="text-4xl cursor-pointer hover:scale-125 transition-transform">😊</span>
                      <span className="text-4xl cursor-pointer hover:scale-125 transition-transform">😐</span>
                      <span className="text-4xl cursor-pointer hover:scale-125 transition-transform">🤔</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedExercise(null)}
                  className="flex-1"
                >
                  Voltar
                </Button>
                {exerciseComplete && (
                  <Button 
                    onClick={() => setSelectedExercise(null)}
                    className="flex-1 bg-gradient-to-r from-sky-500 to-cyan-600"
                  >
                    Próximo Exercício
                  </Button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
