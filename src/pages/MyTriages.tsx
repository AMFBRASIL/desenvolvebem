import { useState, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { assessmentApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { 
  ArrowLeft,
  ClipboardList,
  Plus,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Download,
  Baby
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Interface for assessment/triage data
interface Triage {
  id: number;
  child_id: number;
  child_name?: string;
  assessment_type_name?: string;
  assessment_type_slug?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled';
  risk_level?: 'low' | 'moderate' | 'elevated' | 'high' | null;
  score?: number | null;
  percentage?: number | null;
  is_paid: boolean;
  completed_at?: string | null;
  created_at: string;
  hasReport: boolean;
}

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  completed: {
    label: 'Concluída',
    icon: CheckCircle2,
    color: 'text-success bg-success/10'
  },
  pending_payment: {
    label: 'Aguardando Pagamento',
    icon: Clock,
    color: 'text-warning bg-warning/10'
  },
  pending: {
    label: 'Pendente',
    icon: Clock,
    color: 'text-warning bg-warning/10'
  },
  in_progress: {
    label: 'Em Andamento',
    icon: Clock,
    color: 'text-primary bg-primary/10'
  },
  reviewed: {
    label: 'Revisada',
    icon: CheckCircle2,
    color: 'text-success bg-success/10'
  },
  cancelled: {
    label: 'Cancelada',
    icon: AlertCircle,
    color: 'text-muted-foreground bg-muted'
  }
};

const riskConfig = {
  low: { label: 'Baixo', color: 'text-success bg-success/10' },
  moderate: { label: 'Moderado', color: 'text-warning bg-warning/10' },
  high: { label: 'Alto', color: 'text-destructive bg-destructive/10' }
};

export default function MyTriages() {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const childIdParam = searchParams.get('child');
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [triages, setTriages] = useState<Triage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Determinar a rota de retorno baseada na URL atual ou role do usuário
  const getBackRoute = () => {
    // Se a URL contém /responsaveis, retorna para /responsaveis/dashboard
    if (location.pathname.includes('/responsaveis')) {
      return '/responsaveis/dashboard';
    }
    // Se a URL contém /profissional, retorna para /profissional/dashboard
    if (location.pathname.includes('/profissional')) {
      return '/profissional/dashboard';
    }
    // Se a URL contém /escolas, retorna para /escolas/dashboard
    if (location.pathname.includes('/escolas')) {
      return '/escolas/dashboard';
    }
    // Caso contrário, usa o role do usuário
    if (user) {
      switch (user.role) {
        case 'parent':
          return '/responsaveis/dashboard';
        case 'professional':
          return '/profissional/dashboard';
        case 'school':
          return '/escolas/dashboard';
        default:
          return '/dashboard';
      }
    }
    return '/dashboard';
  };

  // Helper para obter o prefixo da rota baseado na URL ou role
  const getRoutePrefix = () => {
    if (location.pathname.includes('/responsaveis')) return '/responsaveis';
    if (location.pathname.includes('/profissional')) return '/profissional';
    if (location.pathname.includes('/escolas')) return '/escolas';
    if (user) {
      switch (user.role) {
        case 'parent': return '/responsaveis';
        case 'professional': return '/profissional';
        case 'school': return '/escolas';
        default: return '/dashboard';
      }
    }
    return '/dashboard';
  };

  const routePrefix = getRoutePrefix();

  // Fetch assessments from API
  useEffect(() => {
    const fetchTriages = async () => {
      try {
        setIsLoading(true);
        const childId = childIdParam ? parseInt(childIdParam) : undefined;
        const response = await assessmentApi.getUserAssessments(childId);
        if (response.success && response.data) {
          // Map assessments to triages format
          let mappedTriages: Triage[] = response.data.map((assessment: any) => {
            // Calculate child age if we have birth_date
            const childAge = assessment.child_birth_date 
              ? calculateAge(assessment.child_birth_date)
              : null;

            return {
              id: assessment.id,
              child_id: assessment.child_id,
              child_name: assessment.child_name || assessment.user_data?.name || 'Criança',
              assessment_type_name: assessment.assessment_type_name || 'Triagem',
              assessment_type_slug: assessment.assessment_type_slug,
              status: assessment.status,
              risk_level: assessment.risk_level,
              score: assessment.score,
              percentage: assessment.percentage !== null && assessment.percentage !== undefined 
                ? Number(assessment.percentage) 
                : null,
              is_paid: assessment.is_paid === 1 || assessment.is_paid === true,
              completed_at: assessment.completed_at,
              created_at: assessment.created_at,
              hasReport: assessment.status === 'completed' && (assessment.is_paid === 1 || assessment.is_paid === true),
            };
          });

          // Filter by child_id if provided
          if (childIdParam) {
            const childId = parseInt(childIdParam);
            mappedTriages = mappedTriages.filter(t => t.child_id === childId);
          }

          setTriages(mappedTriages);
        }
      } catch (error) {
        console.error('Error fetching triages:', error);
        toast.error('Erro ao carregar triagens');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchTriages();
    }
  }, [user, childIdParam]);

  // Helper function to calculate age
  function calculateAge(birthDate: string): string {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    if (age < 1) {
      const months = today.getMonth() - birth.getMonth() + (today.getFullYear() - birth.getFullYear()) * 12;
      return `${months} meses`;
    }
    return `${age} anos`;
  }

  // Format date helper
  function formatDate(dateString: string | null | undefined): string {
    if (!dateString) return 'Data não disponível';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  const filteredTriages = triages.filter((triage) => {
    if (filter === 'all') return true;
    if (filter === 'completed') return triage.status === 'completed';
    if (filter === 'pending') return triage.status !== 'completed';
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-foreground">
              {location.pathname.includes('/escolas') ? 'Triagens dos Alunos' : 'Minhas Triagens'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {isLoading 
                ? 'Carregando...' 
                : `${triages.length} ${location.pathname.includes('/escolas') ? 'triagens realizadas' : 'triagens realizadas'}`
              }
              {childIdParam && ` • ${location.pathname.includes('/escolas') ? 'Aluno' : 'Filho'} ID: ${childIdParam}`}
            </p>
          </div>
          <Link to="/avaliacao/selecionar">
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Nova
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { key: 'all', label: 'Todas' },
            { key: 'completed', label: 'Concluídas' },
            { key: 'pending', label: 'Pendentes' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as typeof filter)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Triages List */}
            <div className="space-y-3">
              {filteredTriages.map((triage) => {
                // Map status to UI config
                let statusKey = triage.status;
                if (triage.status === 'completed' && !triage.is_paid) {
                  statusKey = 'pending_payment';
                }

                const status = statusConfig[statusKey] || statusConfig.in_progress;
                const risk = triage.risk_level ? riskConfig[triage.risk_level as keyof typeof riskConfig] : null;
                
                return (
                  <Card key={triage.id} className="border-0 shadow-soft overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Child Avatar */}
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Baby className="w-6 h-6 text-primary" />
                        </div>
                        
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{triage.child_name}</h3>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium text-primary">{triage.assessment_type_name}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(triage.completed_at || triage.created_at)}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", status.color)}>
                              <status.icon className="w-3 h-3" />
                              {status.label}
                            </span>
                            
                            {!triage.is_paid && triage.status === 'completed' && (
                              <span className={cn("text-xs px-2 py-1 rounded-full", statusConfig.pending_payment.color)}>
                                Aguardando Pagamento
                              </span>
                            )}
                            
                            {risk && (
                              <span className={cn("text-xs px-2 py-1 rounded-full", risk.color)}>
                                Risco {risk.label}
                              </span>
                            )}
                            
                            {triage.percentage !== null && triage.percentage !== undefined && !isNaN(Number(triage.percentage)) && (
                              <span className="text-xs text-muted-foreground">
                                Score: {Number(triage.percentage).toFixed(0)}%
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                          {triage.hasReport ? (
                            <Link 
                              to={`/avaliacao/relatorio/${triage.id}`}
                              state={{ from: location.pathname }}
                            >
                              <Button variant="outline" size="sm" className="w-full">
                                <Eye className="w-4 h-4 mr-1" />
                                Ver Relatório
                              </Button>
                            </Link>
                          ) : triage.status === 'completed' && !triage.is_paid ? (
                            <Link to={`${routePrefix}/reports`}>
                              <Button variant="hero" size="sm" className="w-full">
                                Efetuar Pagamento
                              </Button>
                            </Link>
                          ) : triage.status === 'in_progress' || triage.status === 'pending' ? (
                            <Link to={`/avaliacao/${triage.assessment_type_slug || 'tdah'}/iniciar?assessment_id=${triage.id}`}>
                              <Button variant="outline" size="sm" className="w-full">
                                Continuar
                              </Button>
                            </Link>
                          ) : (
                            <Button variant="outline" size="sm" className="w-full" disabled>
                              {triage.status === 'cancelled' ? 'Cancelada' : 'Indisponível'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}

        {!isLoading && filteredTriages.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <ClipboardList className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Nenhuma triagem encontrada</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {location.pathname.includes('/escolas') 
                ? 'Comece realizando a primeira triagem de um aluno'
                : 'Comece realizando a primeira triagem da criança'
              }
            </p>
            <Link to="/avaliacao/selecionar">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nova Triagem
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
