import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { assessmentApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  Search,
  Eye,
  FileText,
  Baby,
  CheckCircle2,
  Clock,
  AlertTriangle,
  AlertCircle,
  Printer,
  Share2,
  Download,
  Brain,
  Target,
  Lightbulb,
  BarChart3,
  Link2,
  CreditCard,
  XCircle,
  Info,
  ClipboardList,
} from 'lucide-react';

// Types
interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  level: 'low' | 'moderate' | 'high';
}

interface Assessment {
  id: number;
  childName: string;
  childAge: number;
  type: string;
  status: 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled';
  riskLevel: 'low' | 'moderate' | 'elevated' | 'high';
  score: number;
  date: string;
  version: number;
  hasFullReport: boolean;
  categoryScores: CategoryScore[];
  aiInsights: string[];
  recommendations: string[];
  accessCode?: string;
  isPaid: boolean;
  // Admin fields
  userName?: string;
  userEmail?: string;
}

// Helper function to calculate age
function calculateAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// Helper function to format date
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Data não disponível';
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Helper function to map risk level
function mapRiskLevel(riskLevel: string | null | undefined): 'low' | 'moderate' | 'elevated' | 'high' {
  if (!riskLevel) return 'low';
  if (riskLevel === 'elevated') return 'moderate';
  if (['low', 'moderate', 'high'].includes(riskLevel)) {
    return riskLevel as 'low' | 'moderate' | 'high';
  }
  return 'low';
}

// Status configs
const statusConfig = {
  pending: { label: 'Pendente', color: 'bg-amber-100 text-amber-700', icon: Clock },
  in_progress: { label: 'Em Andamento', color: 'bg-blue-100 text-blue-700', icon: Clock },
  completed: { label: 'Concluída', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  reviewed: { label: 'Revisada', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  cancelled: { label: 'Cancelada', color: 'bg-muted text-muted-foreground', icon: XCircle },
};

const riskConfig = {
  low: { label: 'Baixo', color: 'bg-green-100 text-green-700' },
  moderate: { label: 'Moderado', color: 'bg-amber-100 text-amber-700' },
  elevated: { label: 'Elevado', color: 'bg-orange-100 text-orange-700' },
  high: { label: 'Alto', color: 'bg-red-100 text-red-700' },
};

// Assessment Type configs with colors
const typeConfig: Record<string, { color: string; bgColor: string; borderColor: string }> = {
  'TDAH': { color: 'text-violet-700', bgColor: 'bg-violet-100', borderColor: 'border-violet-300' },
  'TEA': { color: 'text-blue-700', bgColor: 'bg-blue-100', borderColor: 'border-blue-300' },
  'TDL': { color: 'text-purple-700', bgColor: 'bg-purple-100', borderColor: 'border-purple-300' },
  'Dislexia': { color: 'text-orange-700', bgColor: 'bg-orange-100', borderColor: 'border-orange-300' },
  'Superdotação': { color: 'text-emerald-700', bgColor: 'bg-emerald-100', borderColor: 'border-emerald-300' },
  'Apraxia': { color: 'text-rose-700', bgColor: 'bg-rose-100', borderColor: 'border-rose-300' },
};

function getTypeConfig(type: string) {
  return typeConfig[type] || { color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-primary/30' };
}

export default function Assessments() {
  const { user } = useAuth();

  if (!user) return null;

  // Only admin can access
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <AssessmentsContent />
    </DashboardLayout>
  );
}

function AssessmentsContent() {
  const { user } = useAuth();
  const location = useLocation();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled'>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkCode, setLinkCode] = useState('');
  const [isLinking, setIsLinking] = useState(false);

  // Fetch assessments from API
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        setIsLoading(true);
        const response = await assessmentApi.getUserAssessments();
        if (response.success && response.data) {
          // For admin, show all assessments. For other users, show their own
          const isAdmin = user?.role === 'admin';
          const assessmentsToProcess = isAdmin 
            ? response.data // Admin sees all assessments
            : response.data; // Other users see their own

          // Map assessments to display format
          const mappedAssessments: Assessment[] = await Promise.all(
            assessmentsToProcess.map(async (assessment: any) => {
              // Calculate child age
              const childAge = assessment.child_birth_date 
                ? calculateAge(assessment.child_birth_date)
                : 0;

              // Parse user_data if it's a string
              let userData = assessment.user_data;
              if (typeof userData === 'string') {
                try {
                  userData = JSON.parse(userData);
                } catch (e) {
                  userData = {};
                }
              }

              // Get child name
              const childName = assessment.child_name || userData?.name || 'Criança';

              // Get user info (for admin view)
              const userName = assessment.user_name || null;
              const userEmail = assessment.user_email || null;

              // Map category scores - create basic scores from percentage
              let categoryScores: CategoryScore[] = [];
              if (assessment.percentage !== null && assessment.percentage !== undefined) {
                categoryScores = [{
                  category: 'Score Geral',
                  score: Math.round(Number(assessment.percentage)),
                  maxScore: 100,
                  level: mapRiskLevel(assessment.risk_level),
                }];
              } else if (assessment.score !== null && assessment.score !== undefined && assessment.total_score) {
                const percentage = (Number(assessment.score) / Number(assessment.total_score)) * 100;
                categoryScores = [{
                  category: 'Score Geral',
                  score: Math.round(percentage),
                  maxScore: 100,
                  level: mapRiskLevel(assessment.risk_level),
                }];
              }

              // Extract AI insights from ai_report
              let aiInsights: string[] = [];
              if (assessment.ai_report) {
                const aiReport = assessment.ai_report;
                const sentences = aiReport.split(/[.!?]\s+/).filter((s: string) => s.length > 20);
                aiInsights = sentences.slice(0, 3).map((s: string) => s.trim());
              }

              // Basic recommendations based on risk level
              const recommendations: string[] = [];
              if (assessment.risk_level === 'high' || assessment.risk_level === 'elevated') {
                recommendations.push('Recomendamos avaliação profissional especializada');
                recommendations.push('Buscar orientação de profissional qualificado');
              } else if (assessment.risk_level === 'moderate') {
                recommendations.push('Acompanhamento regular recomendado');
                recommendations.push('Considerar avaliação complementar');
              } else {
                recommendations.push('Continuar monitoramento');
              }

              return {
                id: assessment.id,
                childName: childName,
                childAge: childAge,
                type: assessment.assessment_type_name || 'Triagem',
                status: assessment.status as 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled',
                riskLevel: mapRiskLevel(assessment.risk_level),
                score: assessment.percentage ? Math.round(Number(assessment.percentage)) : (assessment.score && assessment.total_score ? Math.round((Number(assessment.score) / Number(assessment.total_score)) * 100) : 0),
                date: formatDate(assessment.completed_at || assessment.created_at),
                version: assessment.report_version || 1,
                hasFullReport: !!(assessment.ai_report && assessment.status === 'completed' && assessment.is_paid),
                categoryScores: categoryScores,
                aiInsights: aiInsights,
                recommendations: recommendations,
                accessCode: assessment.access_code || assessment.id.toString(),
                isPaid: assessment.is_paid === 1 || assessment.is_paid === true,
                userName: userName,
                userEmail: userEmail,
              };
            })
          );

          setAssessments(mappedAssessments);
        }
      } catch (error) {
        console.error('Error fetching assessments:', error);
        toast.error('Erro ao carregar triagens');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchAssessments();
    }
  }, [user]);

  // Handle link assessment
  const handleLinkAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkCode.trim()) {
      toast.error('Por favor, informe o código da triagem');
      return;
    }

    setIsLinking(true);
    try {
      const response = await assessmentApi.linkByCode(linkCode.trim().toUpperCase());
      if (response.success) {
        toast.success(response.message || 'Triagem vinculada com sucesso!');
        setIsLinkDialogOpen(false);
        setLinkCode('');
        // Refresh assessments list
        const refreshResponse = await assessmentApi.getUserAssessments();
        if (refreshResponse.success && refreshResponse.data) {
          const isAdmin = user?.role === 'admin';
          const assessmentsToProcess = isAdmin 
            ? refreshResponse.data
            : refreshResponse.data;
          
          const mappedAssessments: Assessment[] = await Promise.all(
            assessmentsToProcess.map(async (assessment: any) => {
              const childAge = assessment.child_birth_date 
                ? calculateAge(assessment.child_birth_date)
                : 0;
              let userData = assessment.user_data;
              if (typeof userData === 'string') {
                try {
                  userData = JSON.parse(userData);
                } catch (e) {
                  userData = {};
                }
              }
              const childName = assessment.child_name || userData?.name || 'Criança';
              const userName = assessment.user_name || null;
              const userEmail = assessment.user_email || null;
              let categoryScores: CategoryScore[] = [];
              if (assessment.percentage !== null && assessment.percentage !== undefined) {
                categoryScores = [{
                  category: 'Score Geral',
                  score: Math.round(Number(assessment.percentage)),
                  maxScore: 100,
                  level: mapRiskLevel(assessment.risk_level),
                }];
              }
              let aiInsights: string[] = [];
              if (assessment.ai_report) {
                const aiReport = assessment.ai_report;
                const sentences = aiReport.split(/[.!?]\s+/).filter((s: string) => s.length > 20);
                aiInsights = sentences.slice(0, 3).map((s: string) => s.trim());
              }
              const recommendations: string[] = [];
              if (assessment.risk_level === 'high' || assessment.risk_level === 'elevated') {
                recommendations.push('Recomendamos avaliação profissional especializada');
                recommendations.push('Buscar orientação de profissional qualificado');
              } else if (assessment.risk_level === 'moderate') {
                recommendations.push('Acompanhamento regular recomendado');
                recommendations.push('Considerar avaliação complementar');
              } else {
                recommendations.push('Continuar monitoramento');
              }
              return {
                id: assessment.id,
                childName: childName,
                childAge: childAge,
                type: assessment.assessment_type_name || 'Triagem',
                status: assessment.status as 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled',
                riskLevel: mapRiskLevel(assessment.risk_level),
                score: assessment.percentage ? Math.round(Number(assessment.percentage)) : (assessment.score && assessment.total_score ? Math.round((Number(assessment.score) / Number(assessment.total_score)) * 100) : 0),
                date: formatDate(assessment.completed_at || assessment.created_at),
                version: assessment.report_version || 1,
                hasFullReport: !!(assessment.ai_report && assessment.status === 'completed' && assessment.is_paid),
                categoryScores: categoryScores,
                aiInsights: aiInsights,
                recommendations: recommendations,
                accessCode: assessment.access_code || assessment.id.toString(),
                isPaid: assessment.is_paid === 1 || assessment.is_paid === true,
                userName: userName,
                userEmail: userEmail,
              };
            })
          );
          setAssessments(mappedAssessments);
        }
      } else {
        toast.error(response.error || 'Erro ao vincular triagem');
      }
    } catch (error: any) {
      console.error('Error linking assessment:', error);
      toast.error(error.message || 'Erro ao vincular triagem');
    } finally {
      setIsLinking(false);
    }
  };

  const filteredAssessments = assessments.filter((assessment) => {
    // Status filter
    const matchesStatus = statusFilter === 'all' || assessment.status === statusFilter;
    
    // Payment filter
    const matchesPayment = paymentFilter === 'all' || 
      (paymentFilter === 'paid' && assessment.isPaid) ||
      (paymentFilter === 'unpaid' && !assessment.isPaid);
    
    // Search filter
    const matchesSearch = assessment.childName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assessment.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (assessment.userName && assessment.userName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (assessment.userEmail && assessment.userEmail.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesStatus && matchesPayment && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Triagens</h1>
              <p className="text-muted-foreground">
                {isLoading ? 'Carregando...' : `${assessments.length} triagens encontradas`}
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsLinkDialogOpen(true)}
            className="flex items-center gap-2"
          >
            <Link2 className="w-4 h-4" />
            Vincular Triagem
          </Button>
        </div>
      </div>
        {/* Informative Banner */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Info className="w-4 h-4 text-primary" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-foreground mb-1">
                  Sobre esta página
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Esta página lista todas as <strong>triagens</strong> do sistema, incluindo pendentes, em andamento, concluídas e revisadas. 
                  Aqui você pode visualizar o status de cada triagem, verificar pagamentos e gerenciar todas as avaliações realizadas.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome, tipo ou responsável..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Filter Tabs - Status */}
        <div className="mb-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Status</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todas' },
              { key: 'pending', label: 'Pendentes' },
              { key: 'in_progress', label: 'Em Andamento' },
              { key: 'completed', label: 'Concluídas' },
              { key: 'reviewed', label: 'Revisadas' },
              { key: 'cancelled', label: 'Canceladas' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key as typeof statusFilter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  statusFilter === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Tabs - Payment */}
        <div className="mb-6">
          <p className="text-xs font-medium text-muted-foreground mb-2">Pagamento</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todas' },
              { key: 'paid', label: 'Pagas', icon: CheckCircle2 },
              { key: 'unpaid', label: 'Não Pagas', icon: Clock },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setPaymentFilter(tab.key as typeof paymentFilter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2",
                  paymentFilter === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tab.icon && <tab.icon className="w-4 h-4" />}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Assessments List */}
            <div className="space-y-4">
              {filteredAssessments.length === 0 ? (
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8 text-center">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhuma triagem encontrada</p>
                  </CardContent>
                </Card>
              ) : (
                filteredAssessments.map((assessment) => {
                  const status = statusConfig[assessment.status];
                  const risk = riskConfig[assessment.riskLevel];
                  const typeStyle = getTypeConfig(assessment.type);
                  
                  return (
                    <Card key={assessment.id} className="border-0 shadow-soft overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Avatar with type badge */}
                          <div className="relative flex-shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                              <Baby className="w-6 h-6 text-primary" />
                            </div>
                            {/* Type badge on avatar */}
                            <div className={cn(
                              "absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border-2 border-background",
                              typeStyle.bgColor,
                              typeStyle.color
                            )}>
                              {assessment.type.toUpperCase().substring(0, 4)}
                            </div>
                          </div>
                          
                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-foreground">{assessment.childName}</h3>
                              {assessment.childAge > 0 && (
                                <span className="text-xs text-muted-foreground">• {assessment.childAge} anos</span>
                              )}
                            </div>
                            
                            {/* Type badge - Large and prominent */}
                            <div className="mb-2">
                              <span className={cn(
                                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border-2",
                                typeStyle.bgColor,
                                typeStyle.color,
                                typeStyle.borderColor
                              )}>
                                <FileText className="w-4 h-4" />
                                {assessment.type}
                              </span>
                              <span className="text-xs text-muted-foreground ml-2">{assessment.date}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", status.color)}>
                                <status.icon className="w-3 h-3" />
                                {status.label}
                              </span>
                              
                              {assessment.status === 'completed' && (
                                <span className={cn("text-xs px-2 py-1 rounded-full", risk.color)}>
                                  Risco {risk.label}
                                </span>
                              )}
                              
                              {assessment.status === 'completed' && assessment.score > 0 && (
                                <span className="text-xs text-muted-foreground">
                                  Score: {assessment.score}%
                                </span>
                              )}
                              
                              {assessment.isPaid ? (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Paga
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">
                                  <Clock className="w-3 h-3" />
                                  Não Paga
                                </span>
                              )}
                              
                              <span className="text-xs text-muted-foreground">
                                v{assessment.version}
                              </span>
                            </div>

                            {/* Admin: Show user info */}
                            {user?.role === 'admin' && assessment.userName && (
                              <div className="mt-2 pt-2 border-t border-border">
                                <span className="text-xs text-muted-foreground">
                                  Responsável: <span className="font-medium text-foreground">{assessment.userName}</span>
                                  {assessment.userEmail && (
                                    <span className="text-muted-foreground"> • {assessment.userEmail}</span>
                                  )}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Actions */}
                          <div className="flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedAssessment(assessment)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Detalhes
                            </Button>
                            {assessment.hasFullReport && (
                              <Link to={`/avaliacao/relatorio/${assessment.id}`} state={{ from: location.pathname }}>
                                <Button variant="hero" size="sm" className="w-full">
                                  <FileText className="w-4 h-4 mr-1" />
                                  Relatório
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </>
        )}

      {/* Link Assessment Dialog */}
      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              Vincular Triagem
            </DialogTitle>
            <DialogDescription>
              Digite o código da triagem concluída para vinculá-la à sua conta
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLinkAssessment}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="linkCode">Código da Triagem</Label>
                <Input
                  id="linkCode"
                  type="text"
                  placeholder="Ex: TDAH-2026-001"
                  value={linkCode}
                  onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                  className="mt-1"
                  disabled={isLinking}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsLinkDialogOpen(false);
                    setLinkCode('');
                  }}
                  disabled={isLinking}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isLinking || !linkCode.trim()}>
                  {isLinking ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Vinculando...
                    </>
                  ) : (
                    'Vincular'
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assessment Detail Dialog */}
      <Dialog open={!!selectedAssessment} onOpenChange={() => setSelectedAssessment(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Detalhes da Triagem
            </DialogTitle>
          </DialogHeader>
          {selectedAssessment && (
            <ScrollArea className="max-h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Criança</Label>
                    <p className="font-semibold">{selectedAssessment.childName}</p>
                    {selectedAssessment.childAge > 0 && (
                      <p className="text-sm text-muted-foreground">{selectedAssessment.childAge} anos</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Tipo de Triagem</Label>
                    <p className="font-semibold">{selectedAssessment.type}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {(() => {
                        const StatusIcon = statusConfig[selectedAssessment.status].icon;
                        return (
                          <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", statusConfig[selectedAssessment.status].color)}>
                            <StatusIcon className="w-3 h-3" />
                            {statusConfig[selectedAssessment.status].label}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Pagamento</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedAssessment.isPaid ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                          <CheckCircle2 className="w-3 h-3" />
                          Paga
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">
                          <Clock className="w-3 h-3" />
                          Não Paga
                        </span>
                      )}
                    </div>
                  </div>
                  {selectedAssessment.status === 'completed' && (
                    <>
                      <div>
                        <Label className="text-xs text-muted-foreground">Nível de Risco</Label>
                        <p className={cn("text-sm font-semibold", riskConfig[selectedAssessment.riskLevel].color)}>
                          {riskConfig[selectedAssessment.riskLevel].label}
                        </p>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Pontuação</Label>
                        <p className="font-semibold">{selectedAssessment.score}%</p>
                      </div>
                    </>
                  )}
                  <div>
                    <Label className="text-xs text-muted-foreground">Data</Label>
                    <p className="text-sm">{selectedAssessment.date}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Código de Acesso</Label>
                    <p className="text-sm font-mono">{selectedAssessment.accessCode}</p>
                  </div>
                </div>

                {/* Category Scores */}
                {selectedAssessment.categoryScores.length > 0 && (
                  <div>
                    <Label className="text-sm font-semibold mb-3 block">Pontuação por Categoria</Label>
                    <div className="space-y-3">
                      {selectedAssessment.categoryScores.map((cat, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{cat.category}</span>
                            <span className="text-muted-foreground">
                              {cat.score} de {cat.maxScore} ({Math.round((cat.score / cat.maxScore) * 100)}%)
                            </span>
                          </div>
                          <Progress value={(cat.score / cat.maxScore) * 100} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {selectedAssessment.recommendations.length > 0 && (
                  <div>
                    <Label className="text-sm font-semibold mb-3 block flex items-center gap-2">
                      <Lightbulb className="w-4 h-4" />
                      Recomendações
                    </Label>
                    <ul className="space-y-2">
                      {selectedAssessment.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  {selectedAssessment.hasFullReport && (
                    <Link to={`/avaliacao/relatorio/${selectedAssessment.id}`} state={{ from: location.pathname }} className="flex-1">
                      <Button variant="hero" className="w-full">
                        <FileText className="w-4 h-4 mr-2" />
                        Ver Relatório Completo
                      </Button>
                    </Link>
                  )}
                  <Button variant="outline" className="flex-1" onClick={() => setSelectedAssessment(null)}>
                    Fechar
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
