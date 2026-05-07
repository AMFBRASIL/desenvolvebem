import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { dashboardApi } from '@/services/api';
import { 
  ClipboardList, 
  FileText, 
  Users, 
  DollarSign, 
  TrendingUp,
  ChevronRight,
  Plus,
  Eye,
  Baby,
  Share2,
  Wallet,
  Home,
  Settings,
  HelpCircle,
  LogOut,
  Brain
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// ========== MÓDULO CARD GRANDE COM ÍCONE ==========
interface ModuleCardProps {
  title: string;
  description: string;
  icon: React.ElementType;
  color: 'primary' | 'secondary' | 'success' | 'warning';
  stats?: { label: string; value: string };
  href: string;
  action?: string;
}

const colorClasses = {
  primary: {
    bg: 'bg-primary/10',
    icon: 'bg-primary text-primary-foreground',
    border: 'border-primary/20 hover:border-primary/40',
    text: 'text-primary'
  },
  secondary: {
    bg: 'bg-secondary/10',
    icon: 'bg-secondary text-secondary-foreground',
    border: 'border-secondary/20 hover:border-secondary/40',
    text: 'text-secondary'
  },
  success: {
    bg: 'bg-success/10',
    icon: 'bg-success text-success-foreground',
    border: 'border-success/20 hover:border-success/40',
    text: 'text-success'
  },
  warning: {
    bg: 'bg-warning/10',
    icon: 'bg-warning text-warning-foreground',
    border: 'border-warning/20 hover:border-warning/40',
    text: 'text-warning'
  }
};

function ModuleCard({ title, description, icon: Icon, color, stats, href, action }: ModuleCardProps) {
  const colors = colorClasses[color];
  
  return (
    <Link 
      to={href}
      className={cn(
        "group relative flex flex-col p-6 rounded-2xl border-2 bg-card transition-all duration-300",
        "hover:shadow-medium hover:scale-[1.02] cursor-pointer",
        colors.border
      )}
    >
      {/* Icon */}
      <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-soft", colors.icon)}>
        <Icon className="w-8 h-8" />
      </div>
      
      {/* Content */}
      <h3 className="text-xl font-bold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{description}</p>
      
      {/* Stats */}
      {stats && (
        <div className={cn("mt-auto pt-4 border-t border-border")}>
          <span className="text-xs text-muted-foreground">{stats.label}</span>
          <span className={cn("block text-2xl font-bold", colors.text)}>{stats.value}</span>
        </div>
      )}
      
      {/* Action indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground transition-colors">
        <span>{action || 'Acessar'}</span>
        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}

// ========== QUICK ACTION BUTTON ==========
interface QuickActionProps {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  href?: string;
}

function QuickAction({ icon: Icon, label, onClick, href }: QuickActionProps) {
  const content = (
    <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer group">
      <div className="w-12 h-12 rounded-xl bg-card flex items-center justify-center shadow-soft group-hover:shadow-medium transition-shadow">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground text-center">{label}</span>
    </div>
  );

  if (href) {
    return <Link to={href}>{content}</Link>;
  }
  
  return <button onClick={onClick}>{content}</button>;
}

// ========== SIMPLE HEADER ==========
function SimpleHeader() {
  const { user, logout } = useAuth();
  
  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-glow">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-foreground hidden sm:block">DesenvolveBem</span>
        </Link>
        
        {/* User info */}
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-foreground">{user?.name}</p>
            <p className="text-xs text-muted-foreground">
              {user?.role === 'admin' && 'Administrador'}
              {user?.role === 'professional' && 'Profissional'}
              {user?.role === 'parent' && 'Responsável'}
              {user?.role === 'school' && 'Escola'}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}

// ========== BOTTOM NAVIGATION (MOBILE) ==========
function BottomNav() {
  const location = useLocation();
  const { user } = useAuth();
  
  // Helper para obter o prefixo da rota baseado no role
  const getRoutePrefix = () => {
    if (!user) return '/dashboard';
    switch (user.role) {
      case 'admin':
        return '/dashboard';
      case 'professional':
        return '/profissional';
      case 'parent':
        return '/responsaveis';
      case 'school':
        return '/escolas';
      default:
        return '/dashboard';
    }
  };
  
  const routePrefix = getRoutePrefix();
  
  const navItems = [
    { icon: Home, label: 'Início', href: `${routePrefix}/dashboard` },
    { icon: ClipboardList, label: 'Triagens', href: `${routePrefix}/triagens` },
    { icon: DollarSign, label: 'Vendas', href: `${routePrefix}/vendas` },
    { icon: Settings, label: 'Config', href: `${routePrefix}/settings` },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t z-50 md:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// ========== WELCOME SECTION ==========
function WelcomeSection() {
  const { user } = useAuth();
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };
  
  const firstName = user?.name?.split(' ')[0] || 'Usuário';
  
  return (
    <div className="mb-8">
      <h1 className="text-2xl md:text-3xl font-bold text-foreground">
        {getGreeting()}, {firstName}! 👋
      </h1>
      <p className="text-muted-foreground mt-1">
        O que você gostaria de fazer hoje?
      </p>
    </div>
  );
}

// ========== MAIN SIMPLE DASHBOARD ==========
export function SimpleDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const response = await dashboardApi.getResponsibleDashboard();
        if (response.success) {
          setDashboardData(response.data);
        }
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);
  
  if (!user) return null;
  
  // Módulos baseados no perfil
  const isAffiliate = user.role === 'parent' || user.role === 'professional';
  
  // Helper para obter o prefixo da rota baseado no role
  const getRoutePrefix = () => {
    switch (user.role) {
      case 'admin':
        return '/dashboard';
      case 'professional':
        return '/profissional';
      case 'parent':
        return '/responsaveis';
      case 'school':
        return '/escolas';
      default:
        return '/dashboard';
    }
  };
  
  const routePrefix = getRoutePrefix();
  
  const stats = dashboardData?.stats || {};
  const recentActivities = dashboardData?.recentActivities || [];
  
  // Format recent activities for display
  const formatActivity = (activity: any) => {
    const getTimeAgo = (dateString: string | null) => {
      if (!dateString) return 'Recente';
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Agora';
      if (diffMins < 60) return `Há ${diffMins} min`;
      if (diffHours < 24) return `Há ${diffHours}h`;
      if (diffDays < 7) return `Há ${diffDays} dias`;
      return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    };

    const getActivityText = (activity: any) => {
      if (activity.status === 'completed') {
        return `Triagem ${activity.title} concluída${activity.child_name ? ` para ${activity.child_name}` : ''}`;
      }
      if (activity.status === 'in_progress') {
        return `Triagem ${activity.title} em andamento${activity.child_name ? ` para ${activity.child_name}` : ''}`;
      }
      return `Triagem ${activity.title} criada${activity.child_name ? ` para ${activity.child_name}` : ''}`;
    };

    const getActivityIcon = (activity: any) => {
      if (activity.status === 'completed') return FileText;
      if (activity.status === 'in_progress') return ClipboardList;
      return ClipboardList;
    };

    return {
      text: getActivityText(activity),
      time: getTimeAgo(activity.created_at || activity.completed_at),
      icon: getActivityIcon(activity),
    };
  };

  const displayActivities = recentActivities.slice(0, 3).map(formatActivity);
  
  return (
    <div className="min-h-screen bg-background">
      <SimpleHeader />
      
      <main className="container mx-auto px-4 py-6 pb-24 md:pb-6">
        <WelcomeSection />
        
        {/* Quick Actions - Ações Rápidas */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-4 gap-2 md:gap-4">
            <QuickAction icon={Plus} label="Nova Triagem" href="/avaliacao/selecionar" />
            <QuickAction icon={Eye} label="Ver Resultados" href={`${routePrefix}/reports`} />
            <QuickAction icon={Share2} label="Compartilhar Link" />
            <QuickAction icon={HelpCircle} label="Ajuda" />
          </div>
        </div>
        
        {/* Main Modules - Cards Grandes */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Seus Módulos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <ModuleCard
              title="Minhas Triagens"
              description="Veja e gerencie os testes de desenvolvimento realizados"
              icon={ClipboardList}
              color="primary"
              stats={{ label: 'Triagens realizadas', value: String(stats.assessmentsCount || 0) }}
              href={`${routePrefix}/triagens`}
              action="Ver triagens"
            />
            
            <ModuleCard
              title={user.role === 'parent' ? 'Meus Filhos' : user.role === 'school' ? 'Meus Alunos' : 'Meus Pacientes'}
              description="Cadastre e acompanhe o desenvolvimento das crianças"
              icon={Baby}
              color="secondary"
              stats={{ label: 'Cadastrados', value: String(stats.childrenCount || 0) }}
              href={user.role === 'school' ? `${routePrefix}/patients` : `${routePrefix}/criancas`}
              action="Gerenciar"
            />
            
            <ModuleCard
              title="Relatórios"
              description="Acesse os relatórios simplificados com insights da IA"
              icon={FileText}
              color="success"
              stats={{ label: 'Disponíveis', value: String(stats.reportsCount || 0) }}
              href={`${routePrefix}/reports`}
              action="Ver relatórios"
            />
            
            {isAffiliate && (
              <ModuleCard
                title="Vendas & Comissões"
                description="Ganhe dinheiro indicando a DesenvolveBem"
                icon={Wallet}
                color="warning"
                stats={{ label: 'Seu saldo', value: 'R$ 0,00' }}
                href={`${routePrefix}/vendas`}
                action="Ver ganhos"
              />
            )}
          </div>
        </div>
        
        {/* Affiliate CTA - For non-affiliates */}
        {!isAffiliate && (
          <div className="bg-gradient-warm rounded-2xl p-6 text-white mb-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-1">Ganhe dinheiro conosco!</h3>
                <p className="text-white/80 text-sm mb-4">
                  Torne-se um afiliado e ganhe comissões por cada indicação.
                </p>
                <Button variant="secondary" className="bg-white text-secondary hover:bg-white/90">
                  Quero ser afiliado
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Recent Activity - Simple List */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Atividade Recente
          </h2>
          <div className="bg-card rounded-2xl border divide-y">
            {isLoading ? (
              <div className="p-4 text-center text-muted-foreground">
                Carregando atividades...
              </div>
            ) : displayActivities.length > 0 ? (
              displayActivities.map((activity, index) => (
                <div key={index} className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <activity.icon className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                Nenhuma atividade recente
              </div>
            )}
          </div>
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}
