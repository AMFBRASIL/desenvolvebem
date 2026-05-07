import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/user';
import { Loader2 } from 'lucide-react';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

/**
 * Componente que protege rotas baseado no role do usuário
 * Se o usuário não tiver o role permitido, redireciona para o dashboard correto
 */
export function RoleProtectedRoute({ 
  children, 
  allowedRoles,
  redirectTo 
}: RoleProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Aguarda o carregamento da autenticação
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Se não estiver autenticado, redireciona para login
  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Se o role do usuário não estiver na lista de roles permitidos
  if (!allowedRoles.includes(user.role)) {
    // Se foi especificado um redirectTo, usa ele
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    // Caso contrário, redireciona para o dashboard correto baseado no role
    const dashboardRoutes: Record<UserRole, string> = {
      admin: '/dashboard',
      professional: '/profissional/dashboard',
      parent: '/responsaveis/dashboard',
      school: '/escolas/dashboard',
    };

    const correctDashboard = dashboardRoutes[user.role] || '/dashboard';
    return <Navigate to={correctDashboard} replace />;
  }

  // Se tudo estiver ok, renderiza o componente filho
  return <>{children}</>;
}

/**
 * Helper para criar rotas protegidas por role específico
 */
export function createRoleProtectedRoute(
  Component: React.ComponentType,
  allowedRoles: UserRole[],
  redirectTo?: string
) {
  return (
    <RoleProtectedRoute allowedRoles={allowedRoles} redirectTo={redirectTo}>
      <Component />
    </RoleProtectedRoute>
  );
}
