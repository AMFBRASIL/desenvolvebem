import { Link, useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  ArrowLeft,
  Brain,
  Zap,
  BookOpen,
  Sparkles,
  MessageSquare,
  Eye,
  HandMetal,
  Music,
  Calculator,
  Heart,
  Users,
  ChevronRight,
  Clock,
  FileText,
} from 'lucide-react';

interface AssessmentType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  duration: string;
  questions: number;
  ageRange: string;
  available: boolean;
}

const assessmentTypes: AssessmentType[] = [
  {
    id: 'tdah',
    name: 'TDAH',
    description: 'Transtorno do Déficit de Atenção e Hiperatividade - Avalia sintomas de desatenção, hiperatividade e impulsividade',
    icon: Brain,
    color: 'text-violet-600',
    bgColor: 'bg-violet-100',
    duration: '15-20 min',
    questions: 18,
    ageRange: '4-17 anos',
    available: true,
  },
  {
    id: 'tea',
    name: 'TEA',
    description: 'Transtorno do Espectro Autista - Avalia padrões de comunicação social e comportamentos repetitivos',
    icon: Heart,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    duration: '25-30 min',
    questions: 40,
    ageRange: '2-18 anos',
    available: true,
  },
  {
    id: 'dislexia',
    name: 'Dislexia',
    description: 'Transtorno de Aprendizagem - Avalia dificuldades na leitura, escrita e processamento fonológico',
    icon: BookOpen,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100',
    duration: '20-25 min',
    questions: 30,
    ageRange: '6-14 anos',
    available: true,
  },
  {
    id: 'superdotacao',
    name: 'Superdotação',
    description: 'Altas Habilidades - Identifica potencial acima da média em áreas intelectuais, criativas ou artísticas',
    icon: Sparkles,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    duration: '30-40 min',
    questions: 45,
    ageRange: '4-18 anos',
    available: true,
  },
  {
    id: 'apraxia',
    name: 'Apraxia de Fala',
    description: 'Transtorno Motor da Fala - Avalia dificuldades no planejamento e coordenação dos movimentos da fala',
    icon: MessageSquare,
    color: 'text-rose-600',
    bgColor: 'bg-rose-100',
    duration: '15-20 min',
    questions: 25,
    ageRange: '2-12 anos',
    available: true,
  },
  {
    id: 'tdl',
    name: 'TDL',
    description: 'Transtorno do Desenvolvimento da Linguagem - Avalia atrasos na aquisição e uso da linguagem',
    icon: Users,
    color: 'text-teal-600',
    bgColor: 'bg-teal-100',
    duration: '20-25 min',
    questions: 35,
    ageRange: '3-12 anos',
    available: true,
  },
  {
    id: 'discalculia',
    name: 'Discalculia',
    description: 'Transtorno de Aprendizagem - Avalia dificuldades específicas com números e cálculos matemáticos',
    icon: Calculator,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
    duration: '20-25 min',
    questions: 28,
    ageRange: '6-14 anos',
    available: true,
  },
  {
    id: 'disgrafia',
    name: 'Disgrafia',
    description: 'Transtorno da Escrita - Avalia dificuldades na expressão escrita, caligrafia e ortografia',
    icon: FileText,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    duration: '15-20 min',
    questions: 22,
    ageRange: '6-14 anos',
    available: true,
  },
  {
    id: 'tpas',
    name: 'TPAS',
    description: 'Transtorno do Processamento Auditivo - Avalia dificuldades no processamento de informações auditivas',
    icon: Music,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
    duration: '25-30 min',
    questions: 32,
    ageRange: '5-16 anos',
    available: true,
  },
  {
    id: 'tpv',
    name: 'TPV',
    description: 'Transtorno do Processamento Visual - Avalia dificuldades na interpretação de informações visuais',
    icon: Eye,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100',
    duration: '20-25 min',
    questions: 28,
    ageRange: '5-14 anos',
    available: true,
  },
  {
    id: 'tdc',
    name: 'TDC',
    description: 'Transtorno do Desenvolvimento da Coordenação - Avalia dificuldades motoras e de coordenação',
    icon: HandMetal,
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    duration: '20-25 min',
    questions: 30,
    ageRange: '4-12 anos',
    available: true,
  },
  {
    id: 'ansiedade',
    name: 'Ansiedade Infantil',
    description: 'Transtorno de Ansiedade - Avalia sintomas de ansiedade, preocupação excessiva e comportamentos evitativos',
    icon: Zap,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    duration: '15-20 min',
    questions: 25,
    ageRange: '6-17 anos',
    available: true,
  },
];

export default function SelectAssessmentType() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const childId = searchParams.get('child_id');

  // Determinar a rota de retorno baseada na URL atual ou role do usuário
  const getBackRoute = () => {
    // Check if we came from patients page
    const from = location.state?.from;
    if (from && from.includes('/profissional/patients')) {
      return '/profissional/patients';
    }
    if (location.pathname.includes('/responsaveis')) {
      return '/responsaveis/criancas';
    }
    if (location.pathname.includes('/profissional')) {
      return '/profissional/patients';
    }
    if (location.pathname.includes('/escolas')) {
      return '/escolas/dashboard';
    }
    if (user) {
      switch (user.role) {
        case 'parent':
          return '/responsaveis/criancas';
        case 'professional':
          return '/profissional/patients';
        case 'school':
          return '/escolas/dashboard';
        default:
          return '/dashboard';
      }
    }
    // Se não estiver autenticado, retorna para a home
    return '/';
  };

  // Helper para construir URL com child_id se disponível
  const getAssessmentUrl = (typeId: string) => {
    const baseUrl = `/avaliacao/${typeId}/iniciar`;
    return childId ? `${baseUrl}?child_id=${childId}` : baseUrl;
  };

  // Handler para quando clicar em um tipo de avaliação
  const handleAssessmentClick = (e: React.MouseEvent, typeId: string) => {
    // Encontrar o tipo de avaliação
    const assessmentType = assessmentTypes.find(t => t.id === typeId);
    
    if (!assessmentType || !assessmentType.available) {
      e.preventDefault();
      return;
    }
    
    // Navega diretamente para a avaliação (pública, não requer autenticação)
    const targetUrl = getAssessmentUrl(typeId);
    navigate(targetUrl);
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors" aria-label="Voltar">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-foreground">Nova Avaliação</h1>
            <p className="text-xs text-muted-foreground">Selecione o tipo de triagem</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Info Banner */}
        <Card className="border-0 shadow-soft mb-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Brain className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Triagens Baseadas em Evidências</h3>
                <p className="text-sm text-muted-foreground">
                  Todas as avaliações são baseadas em protocolos científicos validados e geram relatórios com insights de IA.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assessment Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assessmentTypes.map((type) => (
            <div
              key={type.id}
              onClick={(e) => handleAssessmentClick(e, type.id)}
              className={cn(
                "cursor-pointer",
                !type.available && "pointer-events-none opacity-60"
              )}
            >
              <Card className="border-0 shadow-soft hover:shadow-lg transition-all hover:-translate-y-1 h-full">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", type.bgColor)}>
                      <type.icon className={cn("w-6 h-6", type.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-foreground">{type.name}</h3>
                        {!type.available && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            Em breve
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {type.description}
                      </p>
                    </div>
                  </div>
                  
                  {/* Stats */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {type.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {type.questions} questões
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <span className="text-xs text-muted-foreground">
                      Idade: {type.ageRange}
                    </span>
                    <span className={cn("flex items-center gap-1 text-sm font-medium", type.color)}>
                      Iniciar
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Help Section */}
        <Card className="border-0 shadow-soft mt-6">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-2">Precisa de ajuda para escolher?</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Se você não tem certeza qual avaliação aplicar, nossa IA pode ajudar a identificar os sinais apresentados pela criança.
            </p>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/avaliacao/assistente-ia">
                <Sparkles className="w-4 h-4 mr-2" />
                Assistente de Triagem IA
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
