import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/user';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Users,
  Baby,
  ClipboardList,
  FileText,
  BookOpen,
  GraduationCap,
  CreditCard,
  Plug,
  Shield,
  History,
  Settings,
  HelpCircle,
  BarChart3,
  MessageSquare,
  Download,
  Calendar,
  Heart,
  Building,
  Brain,
  TrendingUp,
  FolderOpen,
  Bell,
  Lock,
} from 'lucide-react';

interface MenuItem {
  title: string;
  url: string;
  icon: React.ElementType;
  badge?: string;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const adminMenuGroups: MenuGroup[] = [
  {
    label: 'Visão Geral',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
      { title: 'Analytics', url: '/dashboard/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Gestão',
    items: [
      { title: 'Usuários', url: '/dashboard/users', icon: Users, badge: '156' },
      { title: 'Crianças/Alunos', url: '/dashboard/children', icon: Baby, badge: '342' },
      { title: 'Triagens', url: '/dashboard/assessments', icon: ClipboardList, badge: '12' },
      { title: 'Relatórios IA', url: '/dashboard/reports', icon: FileText },
    ],
  },
  {
    label: 'Conteúdo',
    items: [
      { title: 'E-books', url: '/dashboard/ebooks', icon: BookOpen },
      { title: 'Cursos', url: '/dashboard/courses', icon: GraduationCap },
    ],
  },
  {
    label: 'Financeiro',
    items: [
      { title: 'Pagamentos', url: '/dashboard/payments', icon: CreditCard },
      { title: 'Planos', url: '/dashboard/plans', icon: TrendingUp },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { title: 'Integrações', url: '/dashboard/integrations', icon: Plug },
      { title: 'LGPD', url: '/dashboard/lgpd', icon: Shield },
      { title: 'Auditoria', url: '/dashboard/audit', icon: History },
      { title: 'Configurações', url: '/dashboard/settings', icon: Settings },
    ],
  },
];

const professionalMenuGroups: MenuGroup[] = [
  {
    label: 'Visão Geral',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
      { title: 'Agenda', url: '/dashboard/schedule', icon: Calendar },
    ],
  },
  {
    label: 'Pacientes',
    items: [
      { title: 'Meus Pacientes', url: '/dashboard/patients', icon: Users, badge: '28' },
      { title: 'Avaliações', url: '/dashboard/assessments', icon: ClipboardList, badge: '5' },
      { title: 'Relatórios', url: '/dashboard/reports', icon: FileText },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { title: 'Sugestões IA', url: '/dashboard/ai-suggestions', icon: Brain },
      { title: 'Histórico Clínico', url: '/dashboard/clinical-history', icon: FolderOpen },
    ],
  },
  {
    label: 'Recursos',
    items: [
      { title: 'Materiais', url: '/dashboard/materials', icon: BookOpen },
      { title: 'Comunicação', url: '/dashboard/messages', icon: MessageSquare },
    ],
  },
];

const parentMenuGroups: MenuGroup[] = [
  {
    label: 'Visão Geral',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
      { title: 'Progresso', url: '/dashboard/progress', icon: TrendingUp },
    ],
  },
  {
    label: 'Minha Criança',
    items: [
      { title: 'Resultados', url: '/dashboard/results', icon: ClipboardList },
      { title: 'Relatórios', url: '/dashboard/reports', icon: FileText },
      { title: 'Recomendações', url: '/dashboard/recommendations', icon: Heart },
    ],
  },
  {
    label: 'Recursos',
    items: [
      { title: 'Atividades', url: '/dashboard/activities', icon: BookOpen },
      { title: 'Materiais', url: '/dashboard/downloads', icon: Download },
      { title: 'Profissionais', url: '/dashboard/professionals', icon: Users },
    ],
  },
  {
    label: 'Histórico',
    items: [
      { title: 'Triagens Anteriores', url: '/dashboard/history', icon: History },
      { title: 'Mensagens', url: '/dashboard/messages', icon: MessageSquare },
    ],
  },
];

const schoolMenuGroups: MenuGroup[] = [
  {
    label: 'Visão Geral',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
      { title: 'Analytics', url: '/dashboard/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Alunos',
    items: [
      { title: 'Todos os Alunos', url: '/dashboard/students', icon: Users, badge: '450' },
      { title: 'Triagens', url: '/dashboard/assessments', icon: ClipboardList },
      { title: 'Relatórios', url: '/dashboard/reports', icon: FileText },
    ],
  },
  {
    label: 'Equipe',
    items: [
      { title: 'Profissionais', url: '/dashboard/professionals', icon: Building },
      { title: 'Comunicação', url: '/dashboard/messages', icon: MessageSquare },
    ],
  },
  {
    label: 'Recursos',
    items: [
      { title: 'Materiais', url: '/dashboard/materials', icon: BookOpen },
      { title: 'Treinamentos', url: '/dashboard/training', icon: GraduationCap },
    ],
  },
];

const menuByRole: Record<UserRole, MenuGroup[]> = {
  admin: adminMenuGroups,
  professional: professionalMenuGroups,
  parent: parentMenuGroups,
  school: schoolMenuGroups,
};

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function DashboardSidebar({ collapsed, onToggle }: DashboardSidebarProps) {
  const { user } = useAuth();
  const location = useLocation();
  const { state } = useSidebar();

  if (!user) return null;

  const menuGroups = menuByRole[user.role];
  const isCollapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon" className="border-r bg-card">
      <SidebarHeader className="border-b p-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-glow">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-lg text-foreground">DesenvolveBem</span>
              <span className="text-xs text-muted-foreground">Plataforma de Triagem</span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {menuGroups.map((group) => (
          <SidebarGroup key={group.label}>
            {!isCollapsed && (
              <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = location.pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={isCollapsed ? item.title : undefined}
                      >
                        <Link
                          to={item.url}
                          className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all',
                            isActive
                              ? 'bg-primary text-primary-foreground shadow-soft'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          )}
                        >
                          <item.icon className="h-5 w-5 flex-shrink-0" />
                          {!isCollapsed && (
                            <>
                              <span className="flex-1">{item.title}</span>
                              {item.badge && (
                                <span
                                  className={cn(
                                    'ml-auto text-xs font-medium px-2 py-0.5 rounded-full',
                                    isActive
                                      ? 'bg-primary-foreground/20 text-primary-foreground'
                                      : 'bg-muted text-muted-foreground'
                                  )}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={isCollapsed ? 'Ajuda' : undefined}>
              <Link
                to="/dashboard/help"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
              >
                <HelpCircle className="h-5 w-5" />
                {!isCollapsed && <span>Central de Ajuda</span>}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
