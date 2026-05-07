import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Clock, ArrowRight, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Activity {
  id: string | number;
  user: string;
  action: string;
  target: string;
  time: string;
  type: 'success' | 'warning' | 'error' | 'info';
}

const typeIcons = {
  success: CheckCircle,
  warning: AlertCircle,
  error: XCircle,
  info: Clock,
};

const typeColors = {
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-destructive',
  info: 'text-primary',
};

export function RecentActivityList({ activities = [] }: { activities?: Activity[] }) {
  if (activities.length === 0) {
    return (
      <Card className="shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Atividade Recente</CardTitle>
          <Button variant="ghost" size="sm" className="text-primary">
            Ver tudo <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>Nenhuma atividade recente</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Atividade Recente</CardTitle>
        <Button variant="ghost" size="sm" className="text-primary">
          Ver tudo <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => {
            const Icon = typeIcons[activity.type];
            return (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {activity.user.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    <span className="text-foreground">{activity.user}</span>{' '}
                    <span className="text-muted-foreground">{activity.action}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">{activity.target}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Icon className={cn('h-4 w-4', typeColors[activity.type])} />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {activity.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// Pending Approvals Component
export interface PendingItem {
  id: string | number;
  title: string;
  subtitle: string;
  type: string;
  priority: 'high' | 'medium' | 'low';
  date: string;
}

const priorityColors = {
  high: 'bg-destructive/10 text-destructive',
  medium: 'bg-warning/10 text-warning',
  low: 'bg-success/10 text-success',
};

const priorityLabels = {
  high: 'Urgente',
  medium: 'Médio',
  low: 'Baixo',
};

export function PendingApprovalsList({ items = [] }: { items?: PendingItem[] }) {
  if (items.length === 0) {
    return (
      <Card className="shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Pendentes de Aprovação</CardTitle>
          <Badge variant="secondary">0</Badge>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>Nenhum item pendente</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Pendentes de Aprovação</CardTitle>
        <Badge variant="secondary">{items.length}</Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 rounded-lg border hover:border-primary/50 transition-colors"
            >
              <div className="flex-1">
                <p className="font-medium text-sm">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={priorityColors[item.priority]} variant="secondary">
                  {priorityLabels[item.priority]}
                </Badge>
                <Button size="sm" variant="outline">
                  Revisar
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Quick Actions Component
interface QuickAction {
  label: string;
  icon: React.ElementType;
  color: string;
  onClick?: () => void;
}

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="text-lg">Ações Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto py-4 flex flex-col gap-2 hover:border-primary hover:bg-primary/5"
              onClick={action.onClick}
            >
              <action.icon className={cn('h-6 w-6', action.color)} />
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
