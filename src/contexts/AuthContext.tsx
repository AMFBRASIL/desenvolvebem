import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, UserRole } from '@/types/user';
import { authApi } from '@/services/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, redirectTo?: string) => Promise<void>;
  register: (data: RegisterData, redirectTo?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role_id: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Map role slug to UserRole type
  const mapRoleSlugToRole = (slug: string): UserRole => {
    switch (slug) {
      case 'admin':
        return 'admin';
      case 'professional':
        return 'professional';
      case 'parent':
        return 'parent';
      case 'school':
        return 'school';
      default:
        return 'parent';
    }
  };

  // Convert API user to app User type
  const convertApiUserToUser = (apiUser: any): User => {
    return {
      id: String(apiUser.id),
      email: apiUser.email,
      name: apiUser.name,
      role: apiUser.role ? mapRoleSlugToRole(apiUser.role.slug) : 'parent',
      avatar: apiUser.avatar || '',
      phone: apiUser.phone,
      createdAt: new Date(apiUser.created_at || Date.now()),
      lastLogin: apiUser.last_login ? new Date(apiUser.last_login) : undefined,
    };
  };

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          await refreshUser();
        } catch (error) {
          // Token invalid, clear it
          localStorage.removeItem('auth_token');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const refreshUser = async () => {
    try {
      const response = await authApi.me();
      const appUser = convertApiUserToUser(response.user);
      setUser(appUser);
    } catch (error: any) {
      console.error('Error refreshing user:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string, redirectTo?: string) => {
    try {
      setIsLoading(true);
      const response = await authApi.login(email, password);
      const appUser = convertApiUserToUser(response.user);
      setUser(appUser);
      
      toast.success('Login realizado com sucesso!');
      
      // Small delay to ensure state is updated
      setTimeout(() => {
        // If redirectTo is provided, use it (from protected route)
        if (redirectTo && redirectTo !== '/auth') {
          navigate(redirectTo, { replace: true });
        } else {
          // Otherwise, redirect based on role
          const role = appUser.role;
          if (role === 'admin') {
            navigate('/dashboard');
          } else if (role === 'professional') {
            navigate('/profissional/dashboard');
          } else if (role === 'parent') {
            navigate('/responsaveis/dashboard');
          } else if (role === 'school') {
            navigate('/escolas/dashboard');
          } else {
            navigate('/dashboard');
          }
        }
      }, 100);
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Erro ao fazer login. Verifique suas credenciais.');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData, redirectTo?: string) => {
    try {
      setIsLoading(true);
      const response = await authApi.register(data);
      const appUser = convertApiUserToUser(response.user);
      setUser(appUser);
      
      toast.success('Conta criada com sucesso!');
      
      // Small delay to ensure state is updated
      setTimeout(() => {
        // If redirectTo is provided, use it (from protected route)
        if (redirectTo && redirectTo !== '/auth') {
          navigate(redirectTo, { replace: true });
        } else {
          // Otherwise, redirect based on role
          const role = appUser.role;
          if (role === 'admin') {
            navigate('/dashboard');
          } else if (role === 'professional') {
            navigate('/profissional/dashboard');
          } else if (role === 'parent') {
            navigate('/responsaveis/dashboard');
          } else if (role === 'school') {
            navigate('/escolas/dashboard');
          } else {
            navigate('/dashboard');
          }
        }
      }, 100);
    } catch (error: any) {
      console.error('Register error:', error);
      toast.error(error.message || 'Erro ao criar conta. Tente novamente.');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    toast.success('Logout realizado com sucesso!');
    // Use navigate if available, otherwise use window.location
    try {
      navigate('/auth');
    } catch {
      window.location.href = '/auth';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
