import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  ResponsiveContainer,
} from 'recharts';

// Default data for fallback
const defaultAssessmentData = [
  { name: 'TDAH', value: 0, color: 'hsl(172, 66%, 40%)' },
  { name: 'TEA', value: 0, color: 'hsl(15, 85%, 65%)' },
];

const defaultMonthlyData = [
  { month: 'Jan', triagens: 0, usuarios: 0, pagamentos: 0 },
];

const defaultRiskDistribution = [
  { name: 'Baixo', value: 0, color: 'hsl(152, 70%, 45%)' },
  { name: 'Moderado', value: 0, color: 'hsl(38, 95%, 55%)' },
  { name: 'Alto', value: 0, color: 'hsl(0, 84%, 60%)' },
];

// Color mapping for assessment types
const assessmentColors: Record<string, string> = {
  'TDAH': 'hsl(172, 66%, 40%)',
  'TEA': 'hsl(15, 85%, 65%)',
  'TDL': 'hsl(260, 60%, 50%)',
  'Dislexia': 'hsl(38, 95%, 55%)',
  'Superdotação': 'hsl(152, 70%, 45%)',
  'Apraxia': 'hsl(0, 84%, 60%)',
};

// Risk level colors
const riskColors: Record<string, string> = {
  'Baixo': 'hsl(152, 70%, 45%)',
  'Moderado': 'hsl(38, 95%, 55%)',
  'Alto': 'hsl(0, 84%, 60%)',
  'Muito Alto': 'hsl(0, 84%, 60%)',
};

const chartConfig = {
  triagens: {
    label: 'Triagens',
    color: 'hsl(172, 66%, 40%)',
  },
  usuarios: {
    label: 'Novos Usuários',
    color: 'hsl(15, 85%, 65%)',
  },
  pagamentos: {
    label: 'Pagamentos (R$)',
    color: 'hsl(152, 70%, 45%)',
  },
};

export function AssessmentDistributionChart({ data = [] }: { data?: Array<{ name: string; value: number }> }) {
  const assessmentData = data.length > 0 
    ? data.map(item => ({
        ...item,
        color: assessmentColors[item.name] || 'hsl(172, 66%, 40%)',
      }))
    : defaultAssessmentData;

  return (
    <Card className="shadow-soft overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg">Distribuição de Triagens</CardTitle>
        <CardDescription>Por tipo de avaliação</CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={assessmentData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {assessmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function MonthlyTriagesChart({ data = [] }: { data?: Array<{ month: string; triagens: number; usuarios: number; pagamentos: number }> }) {
  const monthlyData = data.length > 0 ? data : defaultMonthlyData;

  return (
    <Card className="shadow-soft overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg">Triagens Mensais</CardTitle>
        <CardDescription>Evolução ao longo do tempo</CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart 
              data={monthlyData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorTriagens" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(172, 66%, 40%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(172, 66%, 40%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickMargin={8}
              />
              <YAxis 
                className="text-xs"
                tick={{ fontSize: 12 }}
                width={40}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="triagens"
                stroke="hsl(172, 66%, 40%)"
                strokeWidth={2}
                fill="url(#colorTriagens)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function UsersGrowthChart({ data = [] }: { data?: Array<{ month: string; triagens: number; usuarios: number; pagamentos: number }> }) {
  const monthlyData = data.length > 0 ? data : defaultMonthlyData;

  return (
    <Card className="shadow-soft overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg">Crescimento de Usuários</CardTitle>
        <CardDescription>Novos cadastros mensais</CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={monthlyData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickMargin={8}
              />
              <YAxis 
                className="text-xs"
                tick={{ fontSize: 12 }}
                width={40}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar 
                dataKey="usuarios" 
                fill="hsl(15, 85%, 65%)" 
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function RiskDistributionChart({ data = [] }: { data?: Array<{ name: string; value: number }> }) {
  const riskDistribution = data.length > 0
    ? data.map(item => ({
        ...item,
        color: riskColors[item.name] || 'hsl(152, 70%, 45%)',
      }))
    : defaultRiskDistribution;

  // Calculate total for percentage
  const total = riskDistribution.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="shadow-soft overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg">Distribuição de Risco</CardTitle>
        <CardDescription>Níveis identificados nas triagens</CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={riskDistribution}
                cx="50%"
                cy="50%"
                outerRadius={70}
                dataKey="value"
                label={({ name, value }) => {
                  const percent = total > 0 ? ((value / total) * 100).toFixed(0) : '0';
                  return `${name}: ${percent}%`;
                }}
                labelLine={false}
              >
                {riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function RevenueChart({ data = [] }: { data?: Array<{ month: string; triagens: number; usuarios: number; pagamentos: number }> }) {
  const monthlyData = data.length > 0 ? data : defaultMonthlyData;

  return (
    <Card className="shadow-soft overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg">Receita Mensal</CardTitle>
        <CardDescription>Evolução de pagamentos</CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart 
              data={monthlyData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                className="text-xs"
                tick={{ fontSize: 12 }}
                tickMargin={8}
              />
              <YAxis 
                className="text-xs" 
                tickFormatter={(value) => `R$${value / 1000}k`}
                tick={{ fontSize: 12 }}
                width={50}
              />
              <ChartTooltip
                content={<ChartTooltipContent />}
                formatter={(value) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, 'Receita']}
              />
              <Line
                type="monotone"
                dataKey="pagamentos"
                stroke="hsl(152, 70%, 45%)"
                strokeWidth={2}
                dot={{ fill: 'hsl(152, 70%, 45%)', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}