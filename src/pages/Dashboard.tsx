import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { SimpleDashboard } from '@/components/dashboard/SimpleDashboard';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { AssessmentDistributionChart, MonthlyTriagesChart, UsersGrowthChart, RiskDistributionChart, RevenueChart } from '@/components/dashboard/DashboardCharts';
import { RecentActivityList, PendingApprovalsList, QuickActions } from '@/components/dashboard/ActivityWidgets';
import { Users, Baby, ClipboardList, FileText, CreditCard, TrendingUp, Brain, Calendar, Heart, Plus, UserPlus, FileCheck } from 'lucide-react';
import { dashboardApi } from '@/services/api';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  // Render simple dashboard for most users, admin gets full dashboard
  if (user.role === 'admin') {
    return (
      <DashboardLayout>
        <AdminDashboard />
      </DashboardLayout>
    );
  }

  // All other roles get the simplified, friendly dashboard
  return <SimpleDashboard />;
}

function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const response = await dashboardApi.getAdminDashboard();
        if (response.success) {
          setDashboardData(response.data);
        } else {
          toast.error('Erro ao carregar dados do dashboard');
        }
      } catch (error: any) {
        console.error('Error fetching admin dashboard:', error);
        toast.error(error.message || 'Erro ao carregar dados do dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const quickActions = [
    { label: 'Novo Usuário', icon: UserPlus, color: 'text-primary' },
    { label: 'Nova Triagem', icon: ClipboardList, color: 'text-secondary' },
    { label: 'Gerar Relatório', icon: FileCheck, color: 'text-success' },
    { label: 'Análise IA', icon: Brain, color: 'text-accent-foreground' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Não foi possível carregar os dados do dashboard</p>
      </div>
    );
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const formatCurrency = (value: number): string => {
    if (value >= 1000) {
      return `R$ ${(value / 1000).toFixed(1)}k`;
    }
    return `R$ ${value.toFixed(2)}`;
  };

  const kpis = dashboardData.kpis || {};
  const charts = dashboardData.charts || {};
  const recentActivities = dashboardData.recentActivities || [];
  const pendingApprovals = dashboardData.pendingApprovals || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard Administrativo</h1>
        <p className="text-muted-foreground">Visão geral da plataforma DesenvolveBem</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Total de Usuários" 
          value={formatNumber(kpis.totalUsers?.value || 0)} 
          change={kpis.totalUsers?.change || 0} 
          changeLabel="vs mês anterior" 
          icon={Users} 
          trend={kpis.totalUsers?.change >= 0 ? "up" : "down"} 
          color="primary" 
        />
        <KPICard 
          title="Crianças Cadastradas" 
          value={formatNumber(kpis.totalChildren?.value || 0)} 
          change={kpis.totalChildren?.change || 0} 
          changeLabel="vs mês anterior" 
          icon={Baby} 
          trend={kpis.totalChildren?.change >= 0 ? "up" : "down"} 
          color="secondary" 
        />
        <KPICard 
          title="Triagens Realizadas" 
          value={formatNumber(kpis.totalAssessments?.value || 0)} 
          change={kpis.totalAssessments?.change || 0} 
          changeLabel="vs mês anterior" 
          icon={ClipboardList} 
          trend={kpis.totalAssessments?.change >= 0 ? "up" : "down"} 
          color="warning" 
        />
        <KPICard 
          title="Receita Mensal" 
          value={formatCurrency(kpis.monthlyRevenue?.value || 0)} 
          change={kpis.monthlyRevenue?.change || 0} 
          changeLabel="vs mês anterior" 
          icon={CreditCard} 
          trend={kpis.monthlyRevenue?.change >= 0 ? "up" : "down"} 
          color="success" 
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTriagesChart data={charts.monthlyData || []} />
        <AssessmentDistributionChart data={charts.assessmentDistribution || []} />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UsersGrowthChart data={charts.monthlyData || []} />
        <RiskDistributionChart data={charts.riskDistribution || []} />
        <QuickActions actions={quickActions} />
      </div>

      {/* Activity and Pending */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivityList activities={recentActivities} />
        <PendingApprovalsList items={pendingApprovals} />
      </div>
    </div>
  );
}