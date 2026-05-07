import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RotateCcw, Trophy, Clock, Star, Users, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useState, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface GameLayoutProps {
  title: string;
  description: string;
  targetAreas: string[];
  ageRange: string;
  difficulty: 'Fácil' | 'Médio' | 'Avançado';
  gradientClass: string;
  icon: React.ElementType;
  children: ReactNode;
  score?: number;
  level?: number;
  timeElapsed?: number;
  isPlaying?: boolean;
  onRestart?: () => void;
  onPause?: () => void;
  showInstructions?: boolean;
  instructions?: string[];
  onStart?: () => void;
}

export function GameLayout({
  title,
  description,
  targetAreas,
  ageRange,
  difficulty,
  gradientClass,
  icon: Icon,
  children,
  score = 0,
  level = 1,
  timeElapsed = 0,
  isPlaying = false,
  onRestart,
  onPause,
  showInstructions = true,
  instructions = [],
  onStart,
}: GameLayoutProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
    onPause?.();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/jogos-terapeuticos">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center", gradientClass)}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-foreground text-sm md:text-base">{title}</h1>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  <Users className="w-3 h-3 mr-1" />
                  {ageRange}
                </Badge>
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-xs",
                    difficulty === 'Fácil' && "border-green-500 text-green-600",
                    difficulty === 'Médio' && "border-amber-500 text-amber-600",
                    difficulty === 'Avançado' && "border-red-500 text-red-600",
                  )}
                >
                  {difficulty}
                </Badge>
              </div>
            </div>
          </div>

          {/* Game Stats */}
          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-1.5 text-sm">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="font-semibold">{score}</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-sm">
              <Star className="w-4 h-4 text-primary" />
              <span className="font-medium">Nível {level}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeElapsed)}</span>
            </div>
            
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
              {isPlaying && (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePause}>
                  {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </Button>
              )}
              {onRestart && (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onRestart}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {showInstructions && !isPlaying ? (
            <motion.div
              key="instructions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className={cn("h-48 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-6", gradientClass)}>
                <Icon className="w-24 h-24 text-white/90" />
              </div>
              
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">{title}</h2>
                <p className="text-muted-foreground">{description}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {targetAreas.map((area) => (
                  <Badge key={area} variant="secondary">{area}</Badge>
                ))}
              </div>

              {instructions.length > 0 && (
                <div className="bg-card rounded-xl p-6 mb-6 border">
                  <h3 className="font-semibold mb-4">Como Jogar:</h3>
                  <ul className="space-y-2">
                    {instructions.map((instruction, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 text-xs font-semibold">
                          {index + 1}
                        </span>
                        {instruction}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button 
                size="lg" 
                className={cn("w-full bg-gradient-to-r text-white", gradientClass)}
                onClick={onStart}
              >
                <Play className="w-5 h-5 mr-2" />
                Começar a Jogar
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
