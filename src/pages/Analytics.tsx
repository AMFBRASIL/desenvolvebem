import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { AssessmentDistributionChart, MonthlyTriagesChart, UsersGrowthChart, RiskDistributionChart, RevenueChart } from '@/components/dashboard/DashboardCharts';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { dashboardApi } from '@/services/api';
import {
  Users,
  Baby,
  ClipboardList,
  FileText,
  CreditCard,
  TrendingUp,
  BarChart3,
  DollarSign,
  Activity,
  Target,
} from 'lucide-react';

export default function Analytics() {
  const { user } = useAuth();

  if (!user) return null;

  // Only admin can access analytics
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <AnalyticsContent />
    </DashboardLayout>
  );
}

function AnalyticsContent() {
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
          toast.error('Erro ao carregar dados de analytics');
        }
      } catch (error: any) {
        console.error('Error fetching analytics data:', error);
        toast.error(error.message || 'Erro ao carregar dados de analytics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
        <p className="text-muted-foreground">Não foi possível carregar os dados de analytics</p>
      </div>
    );
  }

  const kpis = dashboardData.kpis || {};
  const charts = dashboardData.charts || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground">Análises detalhadas e métricas da plataforma</p>
          </div>
        </div>
      </div>

      {/* KPIs - Enhanced */}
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
          title="Receita Total" 
          value={formatCurrency(kpis.monthlyRevenue?.value || 0)} 
          change={kpis.monthlyRevenue?.change || 0} 
          changeLabel="vs mês anterior" 
          icon={DollarSign} 
          trend={kpis.monthlyRevenue?.change >= 0 ? "up" : "down"} 
          color="success" 
        />
      </div>

      {/* Charts Row 1 - Main Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTriagesChart data={charts.monthlyData || []} />
        <AssessmentDistributionChart data={charts.assessmentDistribution || []} />
      </div>

      {/* Charts Row 2 - Growth and Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UsersGrowthChart data={charts.monthlyData || []} />
        <RiskDistributionChart data={charts.riskDistribution || []} />
        <RevenueChart data={charts.revenueData || charts.monthlyData || []} />
      </div>

      {/* Additional Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Metrics */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Métricas de Performance
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Taxa de Conversão</span>
              </div>
              <p className="text-2xl font-bold">
                {kpis.totalAssessments?.value && kpis.totalUsers?.value 
                  ? ((kpis.totalAssessments.value / kpis.totalUsers.value) * 100).toFixed(1)
                  : '0'
                }%
              </p>
            </div>
            <div className="p-4 rounded-lg border bg-card">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Crescimento</span>
              </div>
              <p className="text-2xl font-bold">
                {kpis.totalUsers?.change >= 0 ? '+' : ''}{kpis.totalUsers?.change || 0}%
              </p>
            </div>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Análise Financeira
          </h2>
          <div className="p-4 rounded-lg border bg-card">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Receita Mensal</span>
                <span className="text-lg font-semibold">
                  {formatCurrency(kpis.monthlyRevenue?.value || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Ticket Médio</span>
                <span className="text-lg font-semibold">
                  {kpis.totalAssessments?.value && kpis.monthlyRevenue?.value
                    ? formatCurrency(kpis.monthlyRevenue.value / kpis.totalAssessments.value)
                    : formatCurrency(0)
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Triagens Pagas</span>
                <span className="text-lg font-semibold">
                  {kpis.totalAssessments?.value || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
