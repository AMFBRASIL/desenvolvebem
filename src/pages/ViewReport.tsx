import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { assessmentApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AssessmentFullReport from '@/components/assessment/AssessmentFullReport';

export default function ViewReport() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [assessment, setAssessment] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadAssessment = async () => {
      if (!id || !user) return;

      setIsLoading(true);
      setError(null);

      try {
        // Get assessment by ID (authenticated endpoint)
        const response = await assessmentApi.getById(parseInt(id));
        
        if (response.success && response.data) {
          const assessmentData = response.data;
          
          // Debug: Log IDs for troubleshooting
          console.log('[ViewReport] Debug info:', {
            assessment_user_id: assessmentData.user_id,
            assessment_user_id_type: typeof assessmentData.user_id,
            current_user_id: user.id,
            current_user_id_type: typeof user.id,
            user_role: user.role,
            is_admin: user.role === 'admin',
            ids_match: assessmentData.user_id == user.id, // Use == for type coercion
            ids_strict_match: assessmentData.user_id === user.id,
          });
          
          // Verify ownership - admins can see any assessment
          const isAdmin = user.role === 'admin';
          if (!isAdmin && Number(assessmentData.user_id) !== Number(user.id)) {
            setError('Você não tem permissão para visualizar esta triagem');
            toast.error('Acesso negado');
            setIsLoading(false);
            return;
          }

          // Verify assessment is completed and paid (admins can see any status)
          if (!isAdmin) {
            if (assessmentData.status !== 'completed') {
              setError('Esta triagem ainda não foi finalizada');
              toast.error('Triagem não finalizada');
              setIsLoading(false);
              return;
            }

            if (!assessmentData.is_paid) {
              setError('Esta triagem ainda não foi paga');
              toast.error('Triagem não paga');
              setIsLoading(false);
              return;
            }
          }

          // All validations passed
          setAssessment(assessmentData);
        } else {
          setError('Triagem não encontrada');
          toast.error('Triagem não encontrada');
        }
      } catch (error: any) {
        console.error('Error loading assessment:', error);
        const errorMessage = error?.response?.data?.error || error?.message || 'Erro ao carregar triagem';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadAssessment();
  }, [id, user]);

  const getBackRoute = () => {
    // Try to get from location state or default to reports
    const from = (location.state as any)?.from || '/responsaveis/reports';
    return from;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando relatório...</p>
        </div>
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
        <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
          <div className="container mx-auto px-4 h-16 flex items-center gap-4">
            <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-foreground">Erro ao carregar relatório</h1>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-destructive mb-4">{error || 'Triagem não encontrada'}</p>
            <Button onClick={() => navigate(getBackRoute())}>
              Voltar para Relatórios
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // Parse user data
  let userData = { name: '', age: '' };
  if (assessment.user_data) {
    try {
      userData = typeof assessment.user_data === 'string' 
        ? JSON.parse(assessment.user_data) 
        : assessment.user_data;
    } catch (e) {
      console.error('Error parsing user_data:', e);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-foreground">Relatório Completo</h1>
            <p className="text-xs text-muted-foreground">
              {userData.name ? `${userData.name} - ` : ''}Triagem #{id}
            </p>
          </div>
        </div>
      </header>

      {/* Assessment Report */}
      <main className="container mx-auto px-4 py-8">
        <AssessmentFullReport
          assessmentId={assessment.id}
          userData={userData}
          answers={assessment.answers || []}
          timeSpent={assessment.time_spent_seconds || 0}
          onRestart={() => navigate(getBackRoute())}
          questions={[]} // Will be fetched by the component if needed
          categories={[]} // Will be fetched by the component if needed
          config={{
            name: 'Triagem',
            fullName: 'Relatório Completo da Triagem',
            id: assessment.assessment_type_id?.toString()
          }}
          gradientClass="from-indigo-500 to-violet-500"
          // Pass saved assessment data as fallback
          savedData={{
            score: assessment.score,
            total_score: assessment.total_score,
            percentage: assessment.percentage,
            risk_level: assessment.risk_level,
          }}
          // Pass AI report if already available
          initialAIReport={assessment.ai_report || null}
        />
      </main>
    </div>
  );
}
