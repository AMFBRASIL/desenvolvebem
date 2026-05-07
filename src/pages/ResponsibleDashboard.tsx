import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { dashboardApi } from '@/services/api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Brain,
  ClipboardList,
  Users,
  FileText,
  Plus,
  HelpCircle,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  Heart,
  Gamepad2,
  BookOpen,
  Baby,
  Wallet,
  TrendingUp,
  Link2,
  Mail,
  Sparkles,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { motion } from 'framer-motion';

// Quick Action Component
function QuickAction({ icon: Icon, label, href, onClick }: { 
  icon: React.ElementType; 
  label: string; 
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <span className="text-xs font-medium text-foreground text-center">{label}</span>
    </div>
  );
  
  if (href) {
    return <Link to={href}>{content}</Link>;
  }
  
  return <div onClick={onClick}>{content}</div>;
}

// Module Card Component
function ModuleCard({ 
  title, 
  description, 
  icon: Icon, 
  color = 'primary',
  stats,
  href,
  action
}: { 
  title: string;
  description: string;
  icon: React.ElementType;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  stats?: { label: string; value: string };
  href: string;
  action: string;
}) {
  const colorClasses = {
    primary: 'from-primary/20 to-primary/5 border-primary/20',
    secondary: 'from-secondary/30 to-secondary/10 border-secondary/30',
    success: 'from-green-500/20 to-green-500/5 border-green-500/20',
    warning: 'from-amber-500/20 to-amber-500/5 border-amber-500/20',
  };
  
  const iconColors = {
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    success: 'bg-green-500 text-white',
    warning: 'bg-amber-500 text-white',
  };
  
  return (
    <Link to={href}>
      <Card className={cn(
        "border bg-gradient-to-br transition-all hover:shadow-lg hover:-translate-y-1",
        colorClasses[color]
      )}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", iconColors[color])}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-foreground">{title}</h3>
                {title === 'Jogos Terapêuticos' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-green-500 text-white rounded-full">
                    GRÁTIS
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
              {stats && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-2xl font-bold text-foreground">{stats.value}</span>
                  <span className="text-xs text-muted-foreground">{stats.label}</span>
                </div>
              )}
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="mt-4 pt-4 border-t border-border/50">
            <span className="text-sm font-medium text-primary flex items-center gap-1">
              {action}
              <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// Stats Summary for Parents
function StatsSummary({ 
  childrenCount = 0, 
  assessmentsCount = 0, 
  reportsCount = 0 
}: { 
  childrenCount?: number; 
  assessmentsCount?: number; 
  reportsCount?: number;
}) {
  const stats = [
    { label: 'Filhos Cadastrados', value: childrenCount.toString() },
    { label: 'Triagens Realizadas', value: assessmentsCount.toString() },
    { label: 'Relatórios', value: reportsCount.toString() },
  ];
  
  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-0 shadow-soft">
          <CardContent className="p-3 text-center">
            <p className="text-lg font-bold text-foreground">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Header Component
function ResponsibleHeader() {
  const { logout } = useAuth();
  
  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
      <div className="container mx-auto px-4 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
            <Brain className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground hidden sm:block">DesenvolveBem</span>
        </Link>
        
        <div className="flex-1" />
        
        <button className="relative p-2 hover:bg-muted rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
        </button>
        
        <Link to="/responsaveis/settings" className="p-2 hover:bg-muted rounded-lg transition-colors">
          <Settings className="w-5 h-5 text-muted-foreground" />
        </Link>
        
        <button 
          onClick={logout}
          className="p-2 hover:bg-muted rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>
    </header>
  );
}

// Welcome Section
function WelcomeSection() {
  const { user } = useAuth();
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };
  
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-2">
        <Heart className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {getGreeting()}, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-muted-foreground">
            Área do Responsável
          </p>
        </div>
      </div>
    </div>
  );
}

// Bottom Navigation
function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t md:hidden z-50">
      <div className="grid grid-cols-4 h-16">
        <Link to="/responsaveis/dashboard" className="flex flex-col items-center justify-center gap-1 text-primary">
          <Heart className="w-5 h-5" />
          <span className="text-[10px] font-medium">Início</span>
        </Link>
        <Link to="/responsaveis/criancas" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <Baby className="w-5 h-5" />
          <span className="text-[10px] font-medium">Meus Filhos</span>
        </Link>
        <Link to="/responsaveis/triagens" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px] font-medium">Triagens</span>
        </Link>
        <Link to="/responsaveis/reports" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <FileText className="w-5 h-5" />
          <span className="text-[10px] font-medium">Relatórios</span>
        </Link>
      </div>
    </nav>
  );
}

// Tip Card for Parents
function TipCard() {
  return (
    <Card className="bg-gradient-to-br from-secondary/20 to-secondary/5 border-secondary/20">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-secondary-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-1">Dica do Dia</h4>
            <p className="text-sm text-muted-foreground">
              Crianças com TDAH se beneficiam de rotinas consistentes. Estabeleça horários fixos para atividades importantes como lição de casa e hora de dormir.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ResponsibleDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [isLoadingAffiliate, setIsLoadingAffiliate] = useState(true);
  const [showFirstAccessModal, setShowFirstAccessModal] = useState(false);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const response = await dashboardApi.getResponsibleDashboard();
        if (response.success && response.data) {
          setDashboardData(response.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Check if user is affiliate
  useEffect(() => {
    const checkAffiliateStatus = async () => {
      if (!user || user.role !== 'parent') {
        setIsLoadingAffiliate(false);
        return;
      }

      try {
        setIsLoadingAffiliate(true);
        const response = await dashboardApi.getProfessionalSales();
        if (response.success && response.data) {
          setIsAffiliate(response.data.isAffiliate === true);
        }
      } catch (error) {
        console.error('Error checking affiliate status:', error);
        setIsAffiliate(false);
      } finally {
        setIsLoadingAffiliate(false);
      }
    };

    if (user) {
      checkAffiliateStatus();
    }
  }, [user]);

  // Check if this is first access and show modal
  useEffect(() => {
    if (!user || user.role !== 'parent') return;
    
    const firstAccessKey = `first_access_modal_seen_${user.id}`;
    const hasSeenModal = localStorage.getItem(firstAccessKey);
    
    if (!hasSeenModal) {
      // Small delay to ensure page is loaded
      setTimeout(() => {
        setShowFirstAccessModal(true);
      }, 500);
    }
  }, [user]);

  const handleCloseFirstAccessModal = () => {
    if (user) {
      const firstAccessKey = `first_access_modal_seen_${user.id}`;
      localStorage.setItem(firstAccessKey, 'true');
      setShowFirstAccessModal(false);
    }
  };

  const handleLinkAssessment = () => {
    handleCloseFirstAccessModal();
    navigate('/responsaveis/vincular-triagem');
  };
  
  if (!user) return null;
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      <ResponsibleHeader />
      
      {/* First Access Modal */}
      <Dialog open={showFirstAccessModal} onOpenChange={(open) => {
        if (!open) {
          handleCloseFirstAccessModal();
        } else {
          setShowFirstAccessModal(open);
        }
      }}>
        <DialogContent className="sm:max-w-3xl max-w-[95vw] max-h-[90vh] overflow-y-auto p-0 gap-0 border-0 shadow-2xl">
          {/* Header with gradient */}
          <div className="bg-gradient-to-br from-violet-500 via-indigo-500 to-purple-600 p-8 text-center rounded-t-lg">
            <DialogHeader className="text-center pb-0">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="w-24 h-24 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 shadow-xl border-2 border-white/30"
              >
                <Sparkles className="w-12 h-12 text-white" />
              </motion.div>
              <DialogTitle className="text-3xl font-bold text-white mb-2">
                🎉 Bem-vindo ao seu Dashboard!
              </DialogTitle>
              <DialogDescription className="text-base text-white/90">
                Este é seu primeiro acesso. Vamos configurar tudo para você começar!
              </DialogDescription>
            </DialogHeader>
          </div>
          
          {/* Content */}
          <div className="p-8">
            <div className="space-y-6">
            {/* Welcome Message */}
            <div className="bg-gradient-to-br from-primary/10 via-violet-50/50 to-indigo-50/50 dark:from-primary/20 dark:via-violet-950/20 dark:to-indigo-950/20 rounded-2xl p-6 border border-primary/20">
              <h3 className="font-semibold text-lg text-foreground mb-3 flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Seu espaço personalizado
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Aqui você pode gerenciar seus filhos, acompanhar triagens, acessar relatórios completos 
                e muito mais. Tudo organizado em um só lugar para facilitar seu dia a dia.
              </p>
            </div>

            {/* Link Assessment Section */}
            <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/30 dark:to-cyan-950/30 rounded-2xl p-6 border-2 border-emerald-300 dark:border-emerald-700">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                  <Link2 className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl text-foreground mb-2">
                    Você tem um teste concluído e pago?
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Se você já realizou uma triagem anteriormente e possui o código de acesso, 
                    você pode vinculá-la à sua conta agora e receber o <strong>relatório completo por email</strong>!
                  </p>
                </div>
              </div>

              {/* Benefits List */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <div className="bg-white/70 dark:bg-card/70 backdrop-blur-sm rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Relatório por Email</p>
                      <p className="text-xs text-muted-foreground">Receba completo</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white/70 dark:bg-card/70 backdrop-blur-sm rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Acesso Permanente</p>
                      <p className="text-xs text-muted-foreground">Sempre disponível</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white/70 dark:bg-card/70 backdrop-blur-sm rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Histórico Completo</p>
                      <p className="text-xs text-muted-foreground">Tudo organizado</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-100/50 dark:bg-emerald-900/20 rounded-xl p-4 border border-emerald-200/50 dark:border-emerald-800/50">
                <p className="text-sm text-foreground flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>Importante:</strong> Ao vincular sua triagem, você receberá automaticamente 
                    um email com o relatório completo, incluindo análise por inteligência artificial, 
                    pontuações detalhadas e recomendações personalizadas.
                  </span>
                </p>
              </div>
            </div>

            {/* Quick Start Tips */}
            <div className="bg-muted/50 rounded-2xl p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Dicas para começar
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Cadastre seus filhos para acompanhar o desenvolvimento de cada um</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Realize novas triagens ou vincule triagens anteriores pelo código</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Acesse jogos terapêuticos gratuitos para auxiliar no desenvolvimento</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Consulte seus relatórios a qualquer momento na seção "Relatórios"</span>
                </li>
              </ul>
            </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-muted/30 p-6 border-t rounded-b-lg">
            <DialogFooter className="flex-col sm:flex-row gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={handleCloseFirstAccessModal}
              className="w-full sm:w-auto"
            >
              <X className="w-4 h-4 mr-2" />
              Entendi, obrigado
            </Button>
            <Button
              onClick={handleLinkAssessment}
              className="w-full sm:w-auto bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
            >
              <Link2 className="w-4 h-4 mr-2" />
              Sim, tenho um teste para vincular
            </Button>
          </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
      
      <main className="container mx-auto px-4 py-6 pb-24 md:pb-6">
        <WelcomeSection />
        <StatsSummary 
          childrenCount={dashboardData?.stats?.childrenCount || 0}
          assessmentsCount={dashboardData?.stats?.assessmentsCount || 0}
          reportsCount={dashboardData?.stats?.reportsCount || 0}
        />
        
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-4">
            <QuickAction icon={Plus} label="Nova Triagem" href="/avaliacao/selecionar" />
            <QuickAction icon={Baby} label="Meus Filhos" href="/responsaveis/criancas" />
            <QuickAction icon={Link2} label="Vincular Relatório" href="/responsaveis/vincular-triagem" />
            <QuickAction icon={Gamepad2} label="Jogos" href="/jogos-terapeuticos" />
            <QuickAction icon={HelpCircle} label="Suporte" href="/responsaveis/suporte" />
          </div>
        </div>
        
        {/* Main Modules */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Seus Módulos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <ModuleCard
              title="Meus Filhos"
              description="Gerencie os perfis dos seus filhos e acompanhe o desenvolvimento"
              icon={Baby}
              color="primary"
              stats={{ label: 'Filhos cadastrados', value: dashboardData?.stats?.childrenCount?.toString() || '0' }}
              href="/responsaveis/criancas"
              action="Gerenciar filhos"
            />
            
            <ModuleCard
              title="Relatório / Triagens"
              description="Acesse os relatórios com insights sobre o desenvolvimento"
              icon={FileText}
              color="success"
              stats={{ label: 'Total', value: dashboardData?.stats?.assessmentsCount?.toString() || '0' }}
              href="/responsaveis/reports"
              action="Ver relatórios"
            />
            
            <ModuleCard
              title="Jogos Terapêuticos"
              description="Recursos gratuitos para auxiliar no desenvolvimento - 100% Grátis"
              icon={Gamepad2}
              color="warning"
              stats={{ label: 'Jogos', value: dashboardData?.stats?.gamesCount?.toString() || '12' }}
              href="/jogos-terapeuticos"
              action="Ver jogos"
            />
          </div>
        </div>
        
        {/* Tip Card */}
        <div className="mb-8">
          <TipCard />
        </div>
        
        {/* Affiliate Section */}
        {!isLoadingAffiliate && (
          <div className="mb-8">
            {isAffiliate ? (
              // Affiliate Card (Red) - User is already an affiliate
              <Link to="/responsaveis/vendas">
                <Card className="bg-gradient-to-br from-red-500 to-red-600 border-0 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer">
                  <CardContent className="p-6 text-white">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1">Vendas & Afiliado</h3>
                        <p className="text-white/90 text-sm">
                          Acesse seu painel de afiliado, veja suas comissões e solicite saques
                        </p>
                      </div>
                      <ChevronRight className="w-6 h-6 text-white/80" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ) : (
              // CTA Card (Orange) - User is not an affiliate yet
              <Card className="bg-gradient-to-br from-orange-500 to-amber-500 border-0 shadow-lg">
                <CardContent className="p-6 text-white">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-1">Ganhe dinheiro conosco!</h3>
                      <p className="text-white/90 text-sm mb-4">
                        Torne-se um afiliado e ganhe comissões por cada indicação. Compartilhe a DesenvolveBem com outros pais e ganhe R$ 14,95 por cada triagem realizada através do seu link.
                      </p>
                      <Link to="/responsaveis/vendas">
                        <Button variant="secondary" className="bg-white text-orange-600 hover:bg-white/90 font-semibold">
                          <Wallet className="w-4 h-4 mr-2" />
                          Quero ser afiliado
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
        
        {/* Recent Activity */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Atividade Recente
          </h2>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4 space-y-4">
              {dashboardData?.recentActivities && dashboardData.recentActivities.length > 0 ? (
                dashboardData.recentActivities.map((activity: any, i: number) => {
                  const getActivityInfo = () => {
                    if (activity.type === 'assessment') {
                      const isCompleted = activity.status === 'completed' && activity.is_paid;
                      const isPaid = activity.is_paid;
                      
                      if (isCompleted) {
                        return {
                          icon: FileText,
                          text: `Relatório de ${activity.child_name || 'triagem'} disponível`,
                          time: activity.completed_at 
                            ? new Date(activity.completed_at).toLocaleDateString('pt-BR', { 
                                day: '2-digit', 
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'Recente',
                          color: 'text-green-500',
                        };
                      } else if (activity.status === 'completed' && !isPaid) {
                        return {
                          icon: ClipboardList,
                          text: `Triagem de ${activity.title} concluída - Aguardando pagamento`,
                          time: activity.completed_at 
                            ? new Date(activity.completed_at).toLocaleDateString('pt-BR', { 
                                day: '2-digit', 
                                month: '2-digit'
                              })
                            : 'Recente',
                          color: 'text-amber-500',
                        };
                      } else {
                        return {
                          icon: ClipboardList,
                          text: `Triagem de ${activity.title} em andamento`,
                          time: activity.created_at 
                            ? new Date(activity.created_at).toLocaleDateString('pt-BR', { 
                                day: '2-digit', 
                                month: '2-digit'
                              })
                            : 'Recente',
                          color: 'text-primary',
                        };
                      }
                    }
                    return {
                      icon: ClipboardList,
                      text: 'Nova atividade',
                      time: 'Recente',
                      color: 'text-muted-foreground',
                    };
                  };

                  const activityInfo = getActivityInfo();
                  const Icon = activityInfo.icon;

                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-full bg-muted flex items-center justify-center", activityInfo.color)}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{activityInfo.text}</p>
                        <p className="text-xs text-muted-foreground">{activityInfo.time}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">Nenhuma atividade recente</p>
                  <p className="text-xs mt-1">Comece criando uma triagem para ver suas atividades aqui</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}
