import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { dashboardApi } from '@/services/api';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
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
  GraduationCap,
  Gamepad2,
  School,
  BarChart3,
  UserPlus,
  BookOpen,
  Clock,
  CheckCircle,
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
              <h3 className="font-semibold text-foreground mb-1">{title}</h3>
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

// Stats Summary for Schools
function StatsSummary({ stats }: { stats: { students: number; assessments: number; reports: number } | null }) {
  if (!stats) {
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
    { label: 'Alunos Cadastrados', value: stats.students.toString() },
    { label: 'Triagens Realizadas', value: stats.assessments.toString() },
    { label: 'Relatórios', value: stats.reports.toString() },
  ];
  
  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {displayStats.map((stat) => (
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
function SchoolHeader() {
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
        
        <Link to="/escolas/settings" className="p-2 hover:bg-muted rounded-lg transition-colors">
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
        <School className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {getGreeting()}, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-muted-foreground">
            Área da Instituição de Ensino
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
        <Link to="/escolas/dashboard" className="flex flex-col items-center justify-center gap-1 text-primary">
          <School className="w-5 h-5" />
          <span className="text-[10px] font-medium">Início</span>
        </Link>
        <Link to="/escolas/patients" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <GraduationCap className="w-5 h-5" />
          <span className="text-[10px] font-medium">Alunos</span>
        </Link>
        <Link to="/escolas/triagens" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px] font-medium">Triagens</span>
        </Link>
        <Link to="/escolas/reports" className="flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground">
          <FileText className="w-5 h-5" />
          <span className="text-[10px] font-medium">Relatórios</span>
        </Link>
      </div>
    </nav>
  );
}

// Info Card for Schools
function InfoCard() {
  return (
    <Card className="bg-gradient-to-br from-secondary/20 to-secondary/5 border-secondary/20">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-secondary-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-1">Inclusão Escolar</h4>
            <p className="text-sm text-muted-foreground">
              A identificação precoce de transtornos do neurodesenvolvimento permite intervenções mais efetivas e melhora o desempenho acadêmico dos alunos.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SchoolDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<{
    stats: { students: number; assessments: number; reports: number; games: number } | null;
    recentActivities: any[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        const response = await dashboardApi.getSchoolDashboard();
        if (response.success && response.data) {
          setDashboardData(response.data);
        } else {
          toast.error('Erro ao carregar dados do dashboard');
        }
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        toast.error(error.message || 'Erro ao buscar dados do dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (!user) return null;

  const getIconForActivity = (icon: string) => {
    switch (icon) {
      case 'FileText': return FileText;
      case 'ClipboardList': return ClipboardList;
      case 'CheckCircle': return CheckCircle;
      case 'Clock': return Clock;
      case 'UserPlus': return UserPlus;
      case 'BarChart3': return BarChart3;
      default: return FileText;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SchoolHeader />
      
      <main className="container mx-auto px-4 py-6 pb-24 md:pb-6">
        <WelcomeSection />
        <StatsSummary stats={dashboardData?.stats || null} />
        
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-4 gap-2 md:gap-4">
            <QuickAction icon={UserPlus} label="Novo Aluno" href="/escolas/patients" />
            <QuickAction icon={Plus} label="Nova Triagem" href="/avaliacao/selecionar" />
            <QuickAction icon={BarChart3} label="Estatísticas" href="/escolas/reports" />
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
              title="Alunos"
              description="Gerencie os alunos cadastrados e acompanhe o desenvolvimento"
              icon={GraduationCap}
              color="primary"
              stats={dashboardData?.stats ? { label: 'Alunos cadastrados', value: dashboardData.stats.students.toString() } : undefined}
              href="/escolas/patients"
              action="Gerenciar alunos"
            />
            
            <ModuleCard
              title="Triagens"
              description="Veja as avaliações realizadas e pendentes"
              icon={ClipboardList}
              color="secondary"
              stats={dashboardData?.stats ? { label: 'Realizadas', value: dashboardData.stats.assessments.toString() } : undefined}
              href="/escolas/triagens"
              action="Ver triagens"
            />
            
            <ModuleCard
              title="Relatórios"
              description="Acesse os relatórios com insights sobre os alunos"
              icon={FileText}
              color="success"
              stats={dashboardData?.stats ? { label: 'Disponíveis', value: dashboardData.stats.reports.toString() } : undefined}
              href="/escolas/reports"
              action="Ver relatórios"
            />
            
            <ModuleCard
              title="Jogos Terapêuticos"
              description="Recursos gratuitos para auxiliar no desenvolvimento"
              icon={Gamepad2}
              color="warning"
              stats={dashboardData?.stats ? { label: 'Jogos', value: dashboardData.stats.games.toString() } : undefined}
              href="/jogos-terapeuticos"
              action="Ver jogos"
            />
          </div>
        </div>
        
        {/* Info Card */}
        <div className="mb-8">
          <InfoCard />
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
                dashboardData.recentActivities.map((activity, i) => {
                  const Icon = getIconForActivity(activity.icon);
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-full bg-muted flex items-center justify-center", activity.color || 'text-primary')}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">{activity.time_ago || 'Agora'}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  Nenhuma atividade recente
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
