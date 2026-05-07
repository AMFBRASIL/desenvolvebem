import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboardApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  Brain,
  ClipboardList,
  Users,
  FileText,
  Calendar,
  Wallet,
  Plus,
  Eye,
  HelpCircle,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  TrendingUp,
  MessageSquare,
  Stethoscope,
  Gamepad2,
  CheckCircle2,
} from 'lucide-react';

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
  action,
  isLoading = false
}: { 
  title: string;
  description: string;
  icon: React.ElementType;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  stats?: { label: string; value: string | number };
  href: string;
  action: string;
  isLoading?: boolean;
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
              <h3 className="font-semibold text-foreground mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
              {stats && (
                <div className="mt-3 flex items-center gap-2">
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  ) : (
                    <>
                      <span className="text-2xl font-bold text-foreground">{stats.value}</span>
                      <span className="text-xs text-muted-foreground">{stats.label}</span>
                    </>
                  )}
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

// Stats Summary
function StatsSummary({ stats, isLoading }: { stats: any; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-0 shadow-soft">
            <CardContent className="p-3 text-center">
              <Loader2 className="w-5 h-5 animate-spin mx-auto text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const displayStats = [
    { 
      label: 'Pacientes Ativos', 
      value: stats?.activePatients?.toString() || '0', 
      trend: stats?.activePatients > 0 ? 'Ativos' : 'Nenhum paciente' 
    },
    { 
      label: 'Avaliações Pendentes', 
      value: stats?.pendingAssessments?.toString() || '0', 
      trend: stats?.pendingAssessments > 0 ? 'Aguardando' : 'Nenhuma pendente' 
    },
    { 
      label: 'Comissões', 
      value: stats?.commissions > 0 ? `R$ ${stats.commissions.toFixed(2)}` : 'R$ 0,00', 
      trend: stats?.commissions > 0 ? 'Disponível' : 'Sem comissões' 
    },
  ];
  
  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {displayStats.map((stat) => (
        <Card key={stat.label} className="border-0 shadow-soft">
          <CardContent className="p-3 text-center">
            <p className="text-lg font-bold text-foreground">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
            <p className="text-[10px] text-primary mt-1">{stat.trend}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Header Component
function ProfessionalHeader() {
  const { user, logout } = useAuth();
  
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
        
        <Link to="/profissional/settings" className="p-2 hover:bg-muted rounded-lg transition-colors">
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
        <Stethoscope className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {getGreeting()}, Dr(a). {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-muted-foreground">
            Área do Profissional de Saúde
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
        <Link to="/profissional/dashboard" className="flex flex-col items-center justify-center gap-1 text-primary">
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px] font-medium">Início</span>
        </Link>
        <Link to="/profissional/patients" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-medium">Pacientes</span>
        </Link>
        <Link to="/profissional/reports" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <FileText className="w-5 h-5" />
          <span className="text-[10px] font-medium">Relatórios</span>
        </Link>
        <Link to="/profissional/vendas" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <Wallet className="w-5 h-5" />
          <span className="text-[10px] font-medium">Vendas</span>
        </Link>
      </div>
    </nav>
  );
}

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user || user.role !== 'professional') {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await dashboardApi.getProfessionalDashboard();
        if (response.success && response.data) {
          setDashboardData(response.data);
        } else {
          toast.error('Erro ao carregar dados do dashboard');
        }
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Erro ao carregar dados do dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);
  
  if (!user) return null;
  
  return (
    <div className="min-h-screen bg-background">
      <ProfessionalHeader />
      
      <main className="container mx-auto px-4 py-6 pb-24 md:pb-6">
        <WelcomeSection />
        <StatsSummary stats={dashboardData?.stats} isLoading={isLoading} />
        
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-4 gap-2 md:gap-4">
            <QuickAction icon={Plus} label="Nova Avaliação" href="/avaliacao/selecionar" />
            <QuickAction icon={Users} label="Pacientes" href="/profissional/patients" />
            <QuickAction icon={Calendar} label="Agenda" href="/profissional/schedule" />
            <QuickAction icon={HelpCircle} label="Suporte" />
          </div>
        </div>
        
        {/* Main Modules */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Seus Módulos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <ModuleCard
              title="Meus Pacientes"
              description="Gerencie seus pacientes e acompanhe o desenvolvimento"
              icon={Users}
              color="primary"
              stats={{ label: 'Pacientes ativos', value: dashboardData?.stats?.activePatients || 0 }}
              href="/profissional/patients"
              action="Gerenciar pacientes"
              isLoading={isLoading}
            />
            
            <ModuleCard
              title="Avaliações"
              description="Veja as avaliações realizadas e pendentes"
              icon={ClipboardList}
              color="secondary"
              stats={{ label: 'Pendentes', value: dashboardData?.stats?.pendingAssessments || 0 }}
              href="/profissional/triagens"
              action="Ver avaliações"
              isLoading={isLoading}
            />
            
            <ModuleCard
              title="Relatórios"
              description="Acesse os relatórios com insights da IA"
              icon={FileText}
              color="success"
              stats={{ label: 'Disponíveis', value: dashboardData?.stats?.reports || 0 }}
              href="/profissional/reports"
              action="Ver relatórios"
              isLoading={isLoading}
            />
            
            <ModuleCard
              title="Jogos & Treinamentos"
              description="Recursos gratuitos para auxiliar seus pacientes"
              icon={Gamepad2}
              color="warning"
              stats={{ label: 'Jogos', value: '12' }}
              href="/jogos-terapeuticos"
              action="Ver jogos"
            />
            
            <ModuleCard
              title="Vendas & Comissões"
              description="Ganhe indicando a DesenvolveBem para seus pacientes"
              icon={Wallet}
              color="primary"
              stats={{ 
                label: 'Disponível', 
                value: dashboardData?.stats?.commissions > 0 
                  ? `R$ ${dashboardData.stats.commissions.toFixed(2)}` 
                  : 'R$ 0,00' 
              }}
              href="/profissional/vendas"
              action="Ver comissões"
              isLoading={isLoading}
            />
          </div>
        </div>
        
        {/* Recent Activity */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Atividade Recente
          </h2>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4 space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : dashboardData?.recentActivities && dashboardData.recentActivities.length > 0 ? (
                dashboardData.recentActivities.map((activity: any, i: number) => {
                  const iconMap: Record<string, React.ElementType> = {
                    FileText,
                    ClipboardList,
                    CheckCircle: CheckCircle2,
                    TrendingUp,
                    MessageSquare,
                  };
                  
                  const Icon = iconMap[activity.icon] || ClipboardList;
                  const timeAgo = activity.created_at 
                    ? (() => {
                        const now = new Date();
                        const created = new Date(activity.created_at);
                        const diffMs = now.getTime() - created.getTime();
                        const diffMins = Math.floor(diffMs / 60000);
                        const diffHours = Math.floor(diffMs / 3600000);
                        const diffDays = Math.floor(diffMs / 86400000);
                        
                        if (diffMins < 60) return `Há ${diffMins} minuto${diffMins !== 1 ? 's' : ''}`;
                        if (diffHours < 24) return `Há ${diffHours} hora${diffHours !== 1 ? 's' : ''}`;
                        if (diffDays === 1) return 'Ontem';
                        if (diffDays < 7) return `Há ${diffDays} dias`;
                        return created.toLocaleDateString('pt-BR');
                      })()
                    : 'Data não disponível';

                  return (
                    <div key={activity.id || i} className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-full bg-muted flex items-center justify-center", activity.color || 'text-primary')}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">{timeAgo}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">Nenhuma atividade recente</p>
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
