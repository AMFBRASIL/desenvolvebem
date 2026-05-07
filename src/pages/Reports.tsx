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
  Info,
  ArrowLeft,
  CreditCard,
  QrCode,
  Copy,
  Check,
} from 'lucide-react';

// Types
interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  level: 'low' | 'moderate' | 'high';
}

interface Report {
  id: number;
  childName: string;
  childAge: number;
  type: string;
  status: 'approved' | 'pending' | 'draft';
  riskLevel: 'low' | 'moderate' | 'high';
  score: number;
  date: string;
  version: number;
  hasFullReport: boolean;
  categoryScores: CategoryScore[];
  aiInsights: string[];
  recommendations: string[];
  accessCode?: string;
  // Admin fields
  userName?: string;
  userEmail?: string;
}

// Helper functions
function calculateAge(birthDate: string | Date): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function mapRiskLevel(riskLevel: string | null): 'low' | 'moderate' | 'high' {
  if (riskLevel === 'high' || riskLevel === 'elevated') return 'high';
  if (riskLevel === 'moderate' || riskLevel === 'medium') return 'moderate';
  return 'low';
}

function mapStatus(status: string, isPaid: boolean | number): 'approved' | 'pending' | 'draft' {
  // Approved: completed and paid, or reviewed
  if (status === 'completed' && (isPaid === true || isPaid === 1)) return 'approved';
  if (status === 'reviewed') return 'approved';
  
  // Pending: completed but not paid, in_progress, or pending
  if (status === 'completed' && (isPaid === false || isPaid === 0)) return 'pending';
  if (status === 'in_progress' || status === 'pending') return 'pending';
  
  // Draft: started but not completed
  return 'draft';
}

const statusConfig = {
  approved: { label: 'Aprovado', color: 'text-green-600 bg-green-50', icon: CheckCircle2 },
  pending: { label: 'Pendente', color: 'text-amber-600 bg-amber-50', icon: Clock },
  draft: { label: 'Em Andamento', color: 'text-blue-600 bg-blue-50', icon: Clock },
};

const riskConfig = {
  high: { label: 'Alto', color: 'text-red-600 bg-red-50' },
  moderate: { label: 'Moderado', color: 'text-amber-600 bg-amber-50' },
  low: { label: 'Baixo', color: 'text-green-600 bg-green-50' },
};

function getTypeConfig(type: string) {
  const configs: Record<string, any> = {
    'TDAH': { color: 'text-violet-600', bgColor: 'bg-violet-100', borderColor: 'border-violet-200' },
    'TEA': { color: 'text-blue-600', bgColor: 'bg-blue-100', borderColor: 'border-blue-200' },
    'Dislexia': { color: 'text-amber-600', bgColor: 'bg-amber-100', borderColor: 'border-amber-200' },
  };
  return configs[type] || { 
    color: 'text-primary', 
    bgColor: 'bg-primary/10', 
    borderColor: 'border-primary/20' 
  };
}

// Report Detail Dialog
function ReportDetailDialog({ report, open, onOpenChange }: { 
  report: Report; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const risk = riskConfig[report.riskLevel];
  const location = useLocation();
  
  // Get route prefix for full report link
  const getRoutePrefix = () => {
    if (location.pathname.includes('/responsaveis')) return '/responsaveis';
    if (location.pathname.includes('/profissional')) return '/profissional';
    if (location.pathname.includes('/escolas')) return '/escolas';
    return '/dashboard';
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Relatório: {report.childName}
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="overview" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="scores">Scores</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          
          <ScrollArea className="h-[400px] mt-4">
            <TabsContent value="overview" className="space-y-4">
              {/* Status and Risk */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">Status</p>
                    <p className="font-semibold">{statusConfig[report.status].label}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">Nível de Risco</p>
                    <p className={cn("font-semibold", risk.color)}>{risk.label}</p>
                  </CardContent>
                </Card>
              </div>
              
              {/* Score */}
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground mb-2">Score Geral</p>
                  <Progress value={report.score} className="h-2 mb-2" />
                  <p className="text-2xl font-bold">{report.score}%</p>
                </CardContent>
              </Card>
              
              {/* Recommendations */}
              {report.recommendations.length > 0 && (
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold mb-2">Recomendações</p>
                    <ul className="space-y-1">
                      {report.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="scores" className="space-y-4">
              {report.categoryScores.map((category, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold">{category.category}</p>
                      <p className="text-sm text-muted-foreground">
                        {category.score}/{category.maxScore}
                      </p>
                    </div>
                    <Progress value={(category.score / category.maxScore) * 100} className="h-2" />
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="insights" className="space-y-4">
              {report.aiInsights.length > 0 ? (
                report.aiInsights.map((insight, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground">{insight}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="p-4 text-center text-muted-foreground">
                    Nenhum insight disponível
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
        
        <div className="flex gap-2 mt-4 pt-4 border-t">
          {report.hasFullReport && (
            <Link to={`/avaliacao/relatorio/${report.id}`} state={{ from: location.pathname }} className="flex-1">
              <Button className="w-full">
                <FileText className="w-4 h-4 mr-2" />
                Ver Relatório Completo
              </Button>
            </Link>
          )}
          <Button variant="outline" className="flex-1">
            <Share2 className="w-4 h-4 mr-2" />
            Compartilhar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  // Check if user is admin, professional, parent (responsible), or school
  const isAdmin = user.role === 'admin';
  const isProfessional = user.role === 'professional';
  const isParent = user.role === 'parent';
  const isSchool = user.role === 'school';
  
  if (!isAdmin && !isProfessional && !isParent && !isSchool) {
    return null;
  }

  // Use DashboardLayout for admin, simple layout for professional and parent
  if (isAdmin) {
    return (
      <DashboardLayout>
        <ReportsContent />
      </DashboardLayout>
    );
  }

  // Professional and Parent layout (similar to Patients page)
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-6">
      <ReportsContent />
    </div>
  );
}

function ReportsContent() {
  const { user } = useAuth();
  const location = useLocation();
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkCode, setLinkCode] = useState('');
  const [isLinking, setIsLinking] = useState(false);
  
  // Payment modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentReportId, setPaymentReportId] = useState<number | null>(null);
  const [paymentReportData, setPaymentReportData] = useState<{
    childName: string;
    type: string;
    price: number;
  } | null>(null);
  const [isLoadingPaymentData, setIsLoadingPaymentData] = useState(false);
  const [modalStep, setModalStep] = useState<'confirmation' | 'pix' | 'success'>('confirmation');
  const [copied, setCopied] = useState(false);
  const [isLoadingPix, setIsLoadingPix] = useState(false);
  const [pixData, setPixData] = useState<{
    qrCode: string;
    qrCodeBase64: string;
    transactionAmount: number;
    dateOfExpiration?: string;
  } | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'approved' | 'checking'>('pending');
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isProfessional = user?.role === 'professional';
  const isParent = user?.role === 'parent';
  const isSchool = user?.role === 'school';

  // Get back route based on user role
  const getBackRoute = () => {
    if (isParent) return '/responsaveis/dashboard';
    if (isProfessional) return '/profissional/dashboard';
    if (isSchool) return '/escolas/dashboard';
    return '/dashboard';
  };

  // Fetch reports from API
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setIsLoading(true);
        const response = await assessmentApi.getUserAssessments();
        if (response.success && response.data) {
          // Show all assessments for all users (admin, professional, and parent)
          // Users can filter by status using the filter tabs
          const assessmentsToProcess = response.data;

          // Map assessments to reports format
          const mappedReports: Report[] = await Promise.all(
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
              // In the future, we can fetch from assessment_results table if needed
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
                // Try to extract insights from AI report (simple extraction)
                const aiReport = assessment.ai_report;
                // Split by common patterns and take first few sentences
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
                status: mapStatus(assessment.status, assessment.is_paid),
                riskLevel: mapRiskLevel(assessment.risk_level),
                score: assessment.percentage ? Math.round(Number(assessment.percentage)) : (assessment.score && assessment.total_score ? Math.round((Number(assessment.score) / Number(assessment.total_score)) * 100) : 0),
                date: formatDate(assessment.completed_at || assessment.created_at),
                version: assessment.report_version || 1,
                hasFullReport: !!(assessment.ai_report),
                categoryScores: categoryScores,
                aiInsights: aiInsights,
                recommendations: recommendations,
                accessCode: assessment.access_code || assessment.id.toString(), // Store access code for linking
                userName: userName,
                userEmail: userEmail,
              };
            })
          );

          setReports(mappedReports);
        }
      } catch (error) {
        console.error('Error fetching reports:', error);
        toast.error('Erro ao carregar relatórios');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchReports();
    }
  }, [user, isAdmin, isProfessional, isParent, isSchool]);

  const filteredReports = reports.filter((report) => {
    const matchesFilter = filter === 'all' || 
      (filter === 'approved' && report.status === 'approved') ||
      (filter === 'pending' && report.status === 'pending') ||
      (filter === 'draft' && report.status === 'draft');
    
    const matchesSearch = report.childName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (report.userName && report.userName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (report.userEmail && report.userEmail.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  // Payment functions
  const handleCopyPix = () => {
    if (pixData?.qrCode) {
      navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      toast.success('Código PIX copiado!');
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleGeneratePix = async () => {
    if (!paymentReportId) {
      toast.error('ID do relatório não encontrado');
      return;
    }

    setIsLoadingPix(true);
    try {
      const response = await assessmentApi.createPixPayment(paymentReportId);
      if (response.success && response.data) {
        setPixData({
          qrCode: response.data.qrCode,
          qrCodeBase64: response.data.qrCodeBase64,
          transactionAmount: response.data.transactionAmount,
          dateOfExpiration: response.data.dateOfExpiration,
        });
        setModalStep("pix");
        // Start polling for payment status
        startPaymentPolling(paymentReportId, response.data.id);
      } else {
        toast.error('Erro ao gerar pagamento PIX');
      }
    } catch (error: any) {
      console.error('Error generating PIX:', error);
      toast.error(error.message || 'Erro ao gerar pagamento PIX');
    } finally {
      setIsLoadingPix(false);
    }
  };

  const startPaymentPolling = (assessmentId: number, paymentId: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await assessmentApi.checkPayment(assessmentId);
        if (response.success && response.data?.payment_authorized && response.data?.is_paid) {
          clearInterval(interval);
          setPaymentStatus('approved');
          setModalStep("success");
          toast.success('Pagamento confirmado! Recarregue a página para ver o relatório.');
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }
    }, 5000); // Check every 5 seconds

    // Stop polling after 30 minutes
    setTimeout(() => {
      clearInterval(interval);
    }, 30 * 60 * 1000);
  };

  const handlePaymentComplete = async () => {
    if (!paymentReportId) {
      toast.error('ID do relatório não encontrado');
      return;
    }

    setIsCheckingPayment(true);
    setPaymentStatus('checking');

    try {
      const response = await assessmentApi.checkPayment(paymentReportId);
      
      if (response.success && response.data) {
        if (response.data.payment_authorized && response.data.is_paid) {
          setPaymentStatus('approved');
          setModalStep("success");
          toast.success('Pagamento confirmado! Recarregue a página para ver o relatório.');
        } else {
          setPaymentStatus('pending');
          toast.info('Pagamento ainda não confirmado. Aguarde alguns instantes e tente novamente.');
        }
      } else {
        setPaymentStatus('pending');
        toast.error('Erro ao verificar pagamento');
      }
    } catch (error: any) {
      console.error('Error checking payment:', error);
      setPaymentStatus('pending');
      toast.error(error.message || 'Erro ao verificar pagamento. Tente novamente.');
    } finally {
      setIsCheckingPayment(false);
    }
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setModalStep('confirmation');
    setPixData(null);
    setPaymentStatus('pending');
    setPaymentReportId(null);
    setPaymentReportData(null);
  };

  return (
    <>
      {(isProfessional || isParent || isSchool) ? (
        <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
          <div className="container mx-auto px-4 h-16 flex items-center gap-4">
            <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex-1">
              <h1 className="font-bold text-foreground">Relatórios</h1>
              <p className="text-xs text-muted-foreground">
                {isLoading ? 'Carregando...' : `${reports.length} relatórios disponíveis`}
              </p>
            </div>
            {!isSchool && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsLinkDialogOpen(true)}
                className="flex items-center gap-2"
              >
                <Link2 className="w-4 h-4" />
                Vincular
              </Button>
            )}
          </div>
        </header>
      ) : null}
      
      <main className={(isProfessional || isParent || isSchool) ? "container mx-auto px-4 py-6" : ""}>
        <div className={(isProfessional || isParent || isSchool) ? "space-y-6" : "space-y-6"}>
          {!(isProfessional || isParent || isSchool) && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
                    <p className="text-muted-foreground">
                      {isLoading ? 'Carregando...' : `${reports.length} relatórios disponíveis`}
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
          )}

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
                  {isProfessional ? (
                    <>
                      Esta página lista todos os <strong>relatórios completos</strong> das triagens que você realizou e que foram <strong>pagas</strong>. Aqui você pode visualizar, compartilhar e gerenciar todos os relatórios gerados a partir das triagens finalizadas.
                    </>
                  ) : isParent ? (
                    <>
                      Esta página lista todos os <strong>relatórios completos</strong> das triagens realizadas para seus filhos e que foram <strong>pagas</strong>. Aqui você pode visualizar, compartilhar e gerenciar todos os relatórios gerados a partir das triagens finalizadas.
                    </>
                  ) : isSchool ? (
                    <>
                      Esta página lista todos os <strong>relatórios completos</strong> das triagens realizadas para seus alunos e que foram <strong>pagas</strong>. Aqui você pode visualizar, compartilhar e gerenciar todos os relatórios gerados a partir das triagens finalizadas.
                    </>
                  ) : (
                    <>
                      Esta página lista todas as <strong>triagens concluídas</strong>, que foram <strong>pagas</strong> e já se tornaram <strong>relatórios completos</strong>. Aqui você pode visualizar, compartilhar e gerenciar todos os relatórios gerados a partir das triagens finalizadas.
                    </>
                  )}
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
              placeholder="Buscar por nome ou tipo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todos' },
              { key: 'approved', label: 'Aprovados' },
              { key: 'pending', label: 'Pendentes' },
              { key: 'draft', label: 'Em Andamento' },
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
              {/* Reports List */}
              <div className="space-y-4">
                {filteredReports.length === 0 ? (
                  <Card className="border-0 shadow-soft">
                    <CardContent className="p-8 text-center">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Nenhum relatório encontrado</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredReports.map((report) => {
                    const status = statusConfig[report.status];
                    const risk = riskConfig[report.riskLevel];
                    const typeStyle = getTypeConfig(report.type);
                    
                    return (
                      <Card key={report.id} className="border-0 shadow-soft overflow-hidden">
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
                                {report.type.toUpperCase()}
                              </div>
                            </div>
                            
                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-foreground">{report.childName}</h3>
                                {report.childAge > 0 && (
                                  <span className="text-xs text-muted-foreground">• {report.childAge} anos</span>
                                )}
                              </div>
                              {user?.role === 'admin' && report.userName && (
                                <div className="mb-2">
                                  <span className="text-xs text-muted-foreground">
                                    Responsável: <span className="font-medium text-foreground">{report.userName}</span>
                                    {report.userEmail && (
                                      <span className="text-muted-foreground"> • {report.userEmail}</span>
                                    )}
                                  </span>
                                </div>
                              )}
                              
                              {/* Type badge - Large and prominent */}
                              <div className="mb-2">
                                <span className={cn(
                                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border-2",
                                  typeStyle.bgColor,
                                  typeStyle.color,
                                  typeStyle.borderColor
                                )}>
                                  <FileText className="w-4 h-4" />
                                  {report.type}
                                </span>
                                <span className="text-xs text-muted-foreground ml-2">{report.date}</span>
                              </div>
                              
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", status.color)}>
                                  <status.icon className="w-3 h-3" />
                                  {status.label}
                                </span>
                                
                                <span className={cn("text-xs px-2 py-1 rounded-full", risk.color)}>
                                  Risco {risk.label}
                                </span>
                                
                                <span className="text-xs text-muted-foreground">
                                  Score: {report.score}%
                                </span>
                                
                                <span className="text-xs text-muted-foreground">
                                  v{report.version}
                                </span>
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex flex-col gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedReport(report)}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                Detalhes
                              </Button>
                              {report.hasFullReport && (
                                <Link to={`/avaliacao/relatorio/${report.id}`} state={{ from: location.pathname }}>
                                  <Button variant="hero" size="sm" className="w-full">
                                    <FileText className="w-4 h-4 mr-1" />
                                    Relatório Completo
                                  </Button>
                                </Link>
                              )}
                              {report.status === 'pending' && (
                                <Button 
                                  variant="hero" 
                                  size="sm"
                                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500"
                                  onClick={async () => {
                                    setPaymentReportId(report.id);
                                    setIsPaymentModalOpen(true);
                                    setModalStep('confirmation');
                                    
                                    // Fetch assessment details with real data
                                    setIsLoadingPaymentData(true);
                                    try {
                                      const response = await assessmentApi.getById(report.id);
                                      if (response.success && response.data) {
                                        const assessment = response.data;
                                        console.log('Assessment data:', assessment);
                                        
                                        // Get price from assessment_type (now included in response)
                                        const price = assessment.assessment_type?.price || 29.90;
                                        
                                        // Get child name from child_name or child data
                                        const childName = assessment.child_name || 
                                                         (assessment.user_data?.name) || 
                                                         report.childName;
                                        
                                        // Get type name from assessment_type
                                        const typeName = assessment.assessment_type?.name || 
                                                        assessment.assessment_type?.full_name ||
                                                        report.type;
                                        
                                        setPaymentReportData({
                                          childName: childName,
                                          type: typeName,
                                          price: parseFloat(String(price)),
                                        });
                                        
                                        console.log('Payment report data set:', {
                                          childName,
                                          type: typeName,
                                          price: parseFloat(String(price)),
                                        });
                                      } else {
                                        // Fallback to report data
                                        setPaymentReportData({
                                          childName: report.childName,
                                          type: report.type,
                                          price: 29.90,
                                        });
                                      }
                                    } catch (error) {
                                      console.error('Error fetching assessment details:', error);
                                      // Fallback to report data
                                      setPaymentReportData({
                                        childName: report.childName,
                                        type: report.type,
                                        price: 29.90,
                                      });
                                    } finally {
                                      setIsLoadingPaymentData(false);
                                    }
                                  }}
                                >
                                  <CreditCard className="w-4 h-4 mr-1" />
                                  Efetuar Pagamento
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-3 text-center">
                    <BarChart3 className="w-5 h-5 text-primary mx-auto mb-1" />
                    <p className="text-lg font-bold">{reports.length}</p>
                    <p className="text-[10px] text-muted-foreground">Total</p>
                  </CardContent>
                </Card>
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-3 text-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto mb-1" />
                    <p className="text-lg font-bold">{reports.filter(r => r.status === 'approved').length}</p>
                    <p className="text-[10px] text-muted-foreground">Aprovados</p>
                  </CardContent>
                </Card>
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-3 text-center">
                    <AlertCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
                    <p className="text-lg font-bold">{reports.filter(r => r.riskLevel === 'high').length}</p>
                    <p className="text-[10px] text-muted-foreground">Alto Risco</p>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {/* Report Detail Dialog */}
          {selectedReport && (
            <ReportDetailDialog
              report={selectedReport}
              open={!!selectedReport}
              onOpenChange={(open) => !open && setSelectedReport(null)}
            />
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
              
              <form onSubmit={async (e) => {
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
                    // Refresh reports list
                    const refreshResponse = await assessmentApi.getUserAssessments();
                    if (refreshResponse.success && refreshResponse.data) {
                      // Show all assessments for all users
                      const assessmentsToProcess = refreshResponse.data;
                      // Re-map reports (same logic as in useEffect)
                      const mappedReports: Report[] = await Promise.all(
                        assessmentsToProcess.map(async (assessment: any) => {
                          const userName = assessment.user_name || null;
                          const userEmail = assessment.user_email || null;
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
                            status: mapStatus(assessment.status, assessment.is_paid),
                            riskLevel: mapRiskLevel(assessment.risk_level),
                            score: assessment.percentage ? Math.round(Number(assessment.percentage)) : (assessment.score && assessment.total_score ? Math.round((Number(assessment.score) / Number(assessment.total_score)) * 100) : 0),
                            date: formatDate(assessment.completed_at || assessment.created_at),
                            version: assessment.report_version || 1,
                            hasFullReport: !!(assessment.ai_report),
                            categoryScores: categoryScores,
                            aiInsights: aiInsights,
                            recommendations: recommendations,
                            accessCode: assessment.access_code || assessment.id.toString(),
                            userName: userName,
                            userEmail: userEmail,
                          };
                        })
                      );
                      setReports(mappedReports);
                    }
                  } else {
                    toast.error(response.error || 'Erro ao vincular triagem');
                  }
                } catch (error: any) {
                  console.error('Error linking assessment:', error);
                  toast.error(error.response?.data?.error || 'Erro ao vincular triagem');
                } finally {
                  setIsLinking(false);
                }
              }} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="linkCode">Código da Triagem</Label>
                  <Input
                    id="linkCode"
                    type="text"
                    placeholder="Ex: TDAH-2026-001"
                    value={linkCode}
                    onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                    className="font-mono"
                    disabled={isLinking}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    O código geralmente está no e-mail de confirmação ou no comprovante de pagamento
                  </p>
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
                  <Button 
                    type="submit" 
                    variant="hero"
                    disabled={isLinking || !linkCode.trim()}
                  >
                    {isLinking ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Vinculando...
                      </>
                    ) : (
                      <>
                        <Link2 className="w-4 h-4 mr-2" />
                        Vincular
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Payment Modal */}
          <Dialog open={isPaymentModalOpen} onOpenChange={handleClosePaymentModal}>
            <DialogContent className="max-w-[95vw] sm:max-w-2xl md:max-w-3xl lg:max-w-4xl max-h-[95vh] overflow-hidden rounded-3xl p-0">
              {modalStep === "confirmation" && (
                <div className="p-6">
                  <DialogHeader className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center mx-auto mb-4">
                      <CreditCard className="w-7 h-7 text-white" />
                    </div>
                    <DialogTitle className="text-2xl">Confirmação de Pagamento</DialogTitle>
                    <DialogDescription>Revise os detalhes antes de prosseguir</DialogDescription>
                  </DialogHeader>
                  
                  {isLoadingPaymentData ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4 mb-6">
                        <div className="bg-muted/30 rounded-xl p-4 space-y-3">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Produto</span>
                            <span className="font-medium text-foreground">
                              {paymentReportData?.type || reports.find(r => r.id === paymentReportId)?.type || 'Triagem'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Participante</span>
                            <span className="font-medium text-foreground">
                              {paymentReportData?.childName || reports.find(r => r.id === paymentReportId)?.childName || 'Criança'}
                            </span>
                          </div>
                          <div className="border-t border-border pt-3 flex justify-between">
                            <span className="font-semibold text-foreground">Total</span>
                            <span className="font-bold text-xl text-foreground">
                              R$ {(paymentReportData?.price || 29.90).toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-amber-800">Após o pagamento, seu relatório será liberado instantaneamente.</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                    <Button variant="outline" size="lg" onClick={handleClosePaymentModal} className="flex-1">
                      Cancelar
                    </Button>
                    <Button 
                      variant="hero" 
                      size="lg" 
                      onClick={handleGeneratePix}
                      disabled={isLoadingPix || isLoadingPaymentData}
                      className="flex-1 gap-2 bg-gradient-to-r from-orange-500 to-amber-500"
                    >
                      {isLoadingPix ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Gerando PIX...
                        </>
                      ) : (
                        <>
                          <QrCode className="w-5 h-5" />
                          Gerar PIX
                        </>
                      )}
                    </Button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {modalStep === "pix" && (
                <div className="p-6">
                  <DialogHeader className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-4">
                      <QrCode className="w-7 h-7 text-white" />
                    </div>
                    <DialogTitle className="text-2xl">Pagamento PIX</DialogTitle>
                    <DialogDescription>Escaneie o QR Code ou copie o código</DialogDescription>
                  </DialogHeader>
                  
                  {pixData ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column - QR Code */}
                      <div className="space-y-4">
                        <div className="bg-white border-2 border-dashed border-border rounded-2xl p-6 flex items-center justify-center">
                          {pixData.qrCodeBase64 ? (
                            <img 
                              src={`data:image/png;base64,${pixData.qrCodeBase64}`} 
                              alt="QR Code PIX" 
                              className="w-full max-w-[280px] h-auto aspect-square object-contain"
                            />
                          ) : (
                            <div className="w-full max-w-[280px] aspect-square bg-muted rounded-xl flex items-center justify-center">
                              <QrCode className="w-24 h-24 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        
                        {/* Amount */}
                        <div className="bg-muted/30 rounded-xl p-4 text-center">
                          <p className="text-sm text-muted-foreground mb-1">Valor a pagar</p>
                          <p className="text-3xl font-bold text-foreground">
                            R$ {pixData.transactionAmount.toFixed(2).replace('.', ',')}
                          </p>
                          {pixData.dateOfExpiration && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Válido até: {new Date(pixData.dateOfExpiration).toLocaleString('pt-BR')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Column - Code and Instructions */}
                      <div className="space-y-4 flex flex-col">
                        {/* Copy PIX Code */}
                        <div className="bg-muted/30 rounded-xl p-4 space-y-3">
                          <p className="text-sm font-medium text-foreground">Código PIX</p>
                          <div className="flex items-center gap-2">
                            <input 
                              type="text" 
                              value={pixData.qrCode.length > 60 ? pixData.qrCode.substring(0, 60) + "..." : pixData.qrCode} 
                              readOnly 
                              className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground font-mono" 
                            />
                            <Button variant="outline" size="sm" onClick={handleCopyPix} className="gap-1 flex-shrink-0">
                              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                              {copied ? "Copiado!" : "Copiar"}
                            </Button>
                          </div>
                        </div>

                        {/* Instructions */}
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex-1">
                          <p className="text-sm text-blue-800 font-medium mb-3">Como pagar:</p>
                          <ol className="text-sm text-blue-700 space-y-2 list-decimal list-inside">
                            <li>Abra o app do seu banco</li>
                            <li>Escaneie o QR Code ou cole o código PIX</li>
                            <li>Confirme o pagamento</li>
                            <li>O relatório será liberado automaticamente</li>
                          </ol>
                        </div>

                        {/* Payment Button */}
                        <Button 
                          variant="hero" 
                          size="lg" 
                          onClick={handlePaymentComplete}
                          disabled={isCheckingPayment}
                          className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 mt-auto"
                        >
                          {isCheckingPayment ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              Verificando pagamento...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-5 h-5" />
                              Já fiz o pagamento
                            </>
                          )}
                        </Button>
                        
                        {paymentStatus === 'pending' && pixData && (
                          <p className="text-xs text-center text-muted-foreground">
                            O pagamento pode levar alguns minutos para ser confirmado
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Gerando código PIX...</p>
                    </div>
                  )}
                </div>
              )}

              {modalStep === "success" && (
                <div className="p-6">
                  <DialogHeader className="text-center mb-6">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 className="w-10 h-10 text-white" />
                    </div>
                    <DialogTitle className="text-2xl">Pagamento Confirmado!</DialogTitle>
                    <DialogDescription>Seu relatório completo está disponível</DialogDescription>
                  </DialogHeader>
                  <div className="py-6 text-center">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
                      <p className="text-sm text-emerald-800 font-medium mb-2">✓ Pagamento autorizado e confirmado</p>
                      <p className="text-xs text-emerald-700">Seu pagamento foi processado com sucesso. Recarregue a página para acessar o relatório completo.</p>
                    </div>
                    <Button 
                      variant="hero" 
                      size="lg" 
                      onClick={() => {
                        handleClosePaymentModal();
                        window.location.reload();
                      }}
                      className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500"
                    >
                      <Eye className="w-5 h-5" />
                      Recarregar Página
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </>
  );
}
