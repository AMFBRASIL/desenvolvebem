import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import {
  ArrowLeft,
  Search,
  Gamepad2,
  Brain,
  Eye,
  Ear,
  Hand,
  MessageSquare,
  Puzzle,
  Target,
  Timer,
  Sparkles,
  Play,
  Star,
  Users,
  Clock,
  ExternalLink,
  Filter,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  targetAreas: string[];
  ageRange: string;
  duration: string;
  difficulty: 'Fácil' | 'Médio' | 'Avançado';
  icon: React.ElementType;
  color: string;
  popular?: boolean;
  isNew?: boolean;
}

const gameRoutes: Record<string, string> = {
  'memory-match': '/jogos/memoria',
  'focus-trainer': '/jogos/foco',
  'speech-sounds': '/jogos/sons',
  'visual-perception': '/jogos/percepcao-visual',
  'listening-skills': '/jogos/escuta',
  'fine-motor': '/jogos/motor',
  'puzzle-logic': '/jogos/logica',
  'math-games': '/jogos/matematica',
  'reading-adventure': '/jogos/leitura',
  'social-skills': '/jogos/social',
  'calm-zone': '/jogos/calma',
  'sequence-master': '/jogos/sequencias',
};

const games: Game[] = [
  {
    id: 'memory-match',
    title: 'Jogo da Memória Terapêutico',
    description: 'Exercita memória de trabalho e atenção visual com níveis progressivos e temas personalizáveis.',
    category: 'Cognitivo',
    targetAreas: ['TDAH', 'Memória', 'Atenção'],
    ageRange: '4-12 anos',
    duration: '10-15 min',
    difficulty: 'Fácil',
    icon: Brain,
    color: 'from-violet-500 to-purple-600',
    popular: true,
  },
  {
    id: 'focus-trainer',
    title: 'Treinador de Foco',
    description: 'Atividades interativas para melhorar sustentação da atenção e controle de impulsos.',
    category: 'Atenção',
    targetAreas: ['TDAH', 'Impulsividade', 'Foco'],
    ageRange: '5-14 anos',
    duration: '15-20 min',
    difficulty: 'Médio',
    icon: Target,
    color: 'from-blue-500 to-cyan-600',
    popular: true,
  },
  {
    id: 'speech-sounds',
    title: 'Sons e Palavras',
    description: 'Exercícios de consciência fonológica e articulação para desenvolvimento da fala.',
    category: 'Linguagem',
    targetAreas: ['Apraxia', 'TDL', 'Fonologia'],
    ageRange: '3-10 anos',
    duration: '10-15 min',
    difficulty: 'Fácil',
    icon: MessageSquare,
    color: 'from-emerald-500 to-teal-600',
    isNew: true,
  },
  {
    id: 'visual-perception',
    title: 'Percepção Visual',
    description: 'Atividades para desenvolver discriminação visual, figura-fundo e constância de forma.',
    category: 'Perceptual',
    targetAreas: ['TPV', 'Dislexia', 'Coordenação'],
    ageRange: '4-12 anos',
    duration: '15 min',
    difficulty: 'Médio',
    icon: Eye,
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'listening-skills',
    title: 'Escuta Ativa',
    description: 'Treinamento auditivo para melhorar processamento e discriminação de sons.',
    category: 'Auditivo',
    targetAreas: ['TPAS', 'Atenção Auditiva', 'Linguagem'],
    ageRange: '5-14 anos',
    duration: '10-15 min',
    difficulty: 'Médio',
    icon: Ear,
    color: 'from-pink-500 to-rose-600',
  },
  {
    id: 'fine-motor',
    title: 'Coordenação Motora Fina',
    description: 'Atividades de traçado, recorte virtual e manipulação para desenvolver habilidades motoras.',
    category: 'Motor',
    targetAreas: ['TDC', 'Disgrafia', 'Coordenação'],
    ageRange: '4-10 anos',
    duration: '15-20 min',
    difficulty: 'Fácil',
    icon: Hand,
    color: 'from-lime-500 to-green-600',
    isNew: true,
  },
  {
    id: 'puzzle-logic',
    title: 'Quebra-Cabeças Lógicos',
    description: 'Desafios de raciocínio lógico e resolução de problemas com dificuldade adaptativa.',
    category: 'Cognitivo',
    targetAreas: ['Superdotação', 'Raciocínio', 'Lógica'],
    ageRange: '6-16 anos',
    duration: '20-30 min',
    difficulty: 'Avançado',
    icon: Puzzle,
    color: 'from-indigo-500 to-blue-600',
    popular: true,
  },
  {
    id: 'math-games',
    title: 'Matemática Divertida',
    description: 'Jogos para desenvolver senso numérico, cálculo mental e resolução de problemas.',
    category: 'Matemática',
    targetAreas: ['Discalculia', 'Raciocínio', 'Números'],
    ageRange: '5-14 anos',
    duration: '15-20 min',
    difficulty: 'Médio',
    icon: Sparkles,
    color: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'reading-adventure',
    title: 'Aventura da Leitura',
    description: 'Atividades de decodificação, fluência e compreensão leitora com histórias interativas.',
    category: 'Leitura',
    targetAreas: ['Dislexia', 'Fluência', 'Compreensão'],
    ageRange: '6-12 anos',
    duration: '15-25 min',
    difficulty: 'Médio',
    icon: Gamepad2,
    color: 'from-red-500 to-pink-600',
  },
  {
    id: 'social-skills',
    title: 'Habilidades Sociais',
    description: 'Cenários interativos para praticar comunicação, empatia e interação social.',
    category: 'Social',
    targetAreas: ['TEA', 'Ansiedade', 'Comunicação'],
    ageRange: '5-16 anos',
    duration: '15-20 min',
    difficulty: 'Médio',
    icon: Users,
    color: 'from-fuchsia-500 to-purple-600',
    isNew: true,
  },
  {
    id: 'calm-zone',
    title: 'Zona da Calma',
    description: 'Exercícios de respiração, mindfulness e regulação emocional para crianças ansiosas.',
    category: 'Emocional',
    targetAreas: ['Ansiedade', 'Regulação', 'Relaxamento'],
    ageRange: '4-16 anos',
    duration: '5-15 min',
    difficulty: 'Fácil',
    icon: Timer,
    color: 'from-sky-500 to-cyan-600',
    popular: true,
  },
  {
    id: 'sequence-master',
    title: 'Mestre das Sequências',
    description: 'Atividades de sequenciamento visual e auditivo para organização e planejamento.',
    category: 'Cognitivo',
    targetAreas: ['TDAH', 'Planejamento', 'Organização'],
    ageRange: '5-12 anos',
    duration: '10-15 min',
    difficulty: 'Médio',
    icon: Target,
    color: 'from-teal-500 to-emerald-600',
  },
];

const categories = ['Todos', 'Cognitivo', 'Atenção', 'Linguagem', 'Perceptual', 'Auditivo', 'Motor', 'Matemática', 'Leitura', 'Social', 'Emocional'];

function GameCard({ game }: { game: Game }) {
  const Icon = game.icon;
  
  return (
    <Card className="group border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with gradient */}
        <div className={cn("h-32 bg-gradient-to-br flex items-center justify-center relative", game.color)}>
          <Icon className="w-16 h-16 text-white/90" />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {game.popular && (
              <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">
                <Star className="w-3 h-3 mr-1 fill-current" />
                Popular
              </Badge>
            )}
            {game.isNew && (
              <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">
                Novo
              </Badge>
            )}
          </div>
          
          {/* Play button overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
              <Play className="w-6 h-6 text-gray-800 ml-1" />
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-foreground text-lg leading-tight">{game.title}</h3>
          </div>
          
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {game.description}
          </p>
          
          {/* Target areas */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {game.targetAreas.slice(0, 3).map((area) => (
              <Badge key={area} variant="secondary" className="text-xs font-normal">
                {area}
              </Badge>
            ))}
          </div>
          
          {/* Meta info */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {game.ageRange}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {game.duration}
            </span>
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs",
                game.difficulty === 'Fácil' && "border-green-500 text-green-600",
                game.difficulty === 'Médio' && "border-amber-500 text-amber-600",
                game.difficulty === 'Avançado' && "border-red-500 text-red-600",
              )}
            >
              {game.difficulty}
            </Badge>
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-2">
            <Link to={gameRoutes[game.id] || '#'} className="flex-1">
              <Button className="w-full" size="sm">
                <Play className="w-4 h-4 mr-1" />
                Jogar
              </Button>
            </Link>
            <Button variant="outline" size="sm">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function TherapyGames() {
  const { user } = useAuth();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  
  // Determinar a rota de retorno baseada no role do usuário
  const getBackRoute = () => {
    if (user) {
      switch (user.role) {
        case 'parent':
          return '/responsaveis/dashboard';
        case 'professional':
          return '/profissional/dashboard';
        case 'school':
          return '/escolas/dashboard';
        case 'admin':
          return '/dashboard';
        default:
          return '/dashboard';
      }
    }
    return '/dashboard';
  };
  
  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.targetAreas.some(area => area.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'Todos' || game.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });
  
  const popularGames = games.filter(g => g.popular);
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to={getBackRoute()}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="font-bold text-foreground">Jogos & Treinamentos</h1>
            <p className="text-xs text-muted-foreground">Recursos gratuitos para seus pacientes</p>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Gamepad2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Biblioteca de Jogos Terapêuticos</h2>
              <p className="text-sm text-muted-foreground">
                {games.length} jogos e atividades para auxiliar no desenvolvimento
              </p>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por jogo, área ou condição..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background/80"
            />
          </div>
        </div>
        
        {/* Category Filter */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="flex-shrink-0"
            >
              {category}
            </Button>
          ))}
        </div>
        
        {/* Popular Section (only when no filter) */}
        {selectedCategory === 'Todos' && !searchQuery && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              Mais Populares
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {popularGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </div>
        )}
        
        {/* All Games */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {selectedCategory === 'Todos' && !searchQuery ? 'Todos os Jogos' : `${filteredGames.length} resultado(s)`}
          </h2>
          
          {filteredGames.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Gamepad2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium text-foreground mb-2">Nenhum jogo encontrado</h3>
              <p className="text-sm text-muted-foreground">
                Tente buscar por outro termo ou categoria
              </p>
            </div>
          )}
        </div>
        
        {/* Info Banner */}
        <Card className="mt-8 border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Dica para Profissionais</h3>
                <p className="text-sm text-muted-foreground">
                  Você pode compartilhar o link de qualquer jogo diretamente com os pais ou responsáveis 
                  para que a criança pratique em casa. Todos os jogos são gratuitos e não requerem cadastro.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
