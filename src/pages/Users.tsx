import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { usersApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Search,
  Eye,
  User,
  Mail,
  Phone,
  Users as UsersIcon,
  Baby,
  ClipboardList,
  FileText,
  CheckCircle2,
  XCircle,
  Shield,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

// Types
interface UserData {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  role?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  childrenCount: number;
  assessmentsCount: number;
  reportsCount: number;
  lastActivity: string | null;
}

// Role configs
const roleConfig: Record<string, { label: string; color: string; bgColor: string; borderColor: string; icon: any }> = {
  admin: { label: 'Administrador', color: 'text-purple-700', bgColor: 'bg-purple-100', borderColor: 'border-purple-300', icon: Shield },
  parent: { label: 'Responsável', color: 'text-blue-700', bgColor: 'bg-blue-100', borderColor: 'border-blue-300', icon: User },
  professional: { label: 'Profissional', color: 'text-green-700', bgColor: 'bg-green-100', borderColor: 'border-green-300', icon: User },
  school: { label: 'Escola', color: 'text-orange-700', bgColor: 'bg-orange-100', borderColor: 'border-orange-300', icon: UsersIcon },
};

function getRoleConfig(roleSlug: string) {
  return roleConfig[roleSlug] || { label: roleSlug, color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-primary/30', icon: User };
}

// Helper function to format date
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Data não disponível';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return 'Data inválida';
  }
}

export default function Users() {
  const { user } = useAuth();

  if (!user) return null;

  // Only admin can access
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <UsersContent />
    </DashboardLayout>
  );
}

function UsersContent() {
  const { user } = useAuth();
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'parent' | 'professional' | 'school'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasFetched = useRef(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch users from API - EXACTLY like Assessments
  useEffect(() => {
    if (!user || user.role !== 'admin' || hasFetched.current) {
      return;
    }

    hasFetched.current = true;

    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const response = await usersApi.getAll();
        if (response.success && response.data) {
          const usersData: UserData[] = response.data.map((item: any) => ({
            id: Number(item.id),
            name: String(item.name || ''),
            email: String(item.email || ''),
            phone: item.phone ? String(item.phone) : null,
            avatar: item.avatar ? String(item.avatar) : null,
            role: item.role && typeof item.role === 'object' ? {
              id: Number(item.role.id),
              name: String(item.role.name || ''),
              slug: String(item.role.slug || ''),
            } : null,
            is_active: Boolean(item.is_active === true || item.is_active === 1),
            is_verified: Boolean(item.is_verified === true || item.is_verified === 1),
            created_at: item.created_at ? String(item.created_at) : '',
            childrenCount: Number(item.childrenCount || 0),
            assessmentsCount: Number(item.assessmentsCount || 0),
            reportsCount: Number(item.reportsCount || 0),
            lastActivity: item.lastActivity ? String(item.lastActivity) : null,
          }));
          setUsers(usersData);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Erro ao carregar usuários');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [user]);

  const filteredUsers = users.filter((userData) => {
    // Role filter
    const matchesRole = roleFilter === 'all' || userData.role?.slug === roleFilter;
    
    // Status filter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && userData.is_active) ||
      (statusFilter === 'inactive' && !userData.is_active);
    
    // Search filter
    const matchesSearch = userData.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      userData.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (userData.phone && userData.phone.includes(searchQuery));
    
    return matchesRole && matchesStatus && matchesSearch;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, statusFilter, searchQuery]);

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <UsersIcon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Usuários</h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Carregando...' : `${filteredUsers.length} de ${users.length} usuários cadastrados`}
            </p>
          </div>
        </div>
      </div>
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome, email ou telefone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Filter Tabs - Role */}
        <div className="mb-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Perfil</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todos' },
              { key: 'admin', label: 'Admin' },
              { key: 'parent', label: 'Responsável' },
              { key: 'professional', label: 'Profissional' },
              { key: 'school', label: 'Escola' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setRoleFilter(tab.key as typeof roleFilter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  roleFilter === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Tabs - Status */}
        <div className="mb-6">
          <p className="text-xs font-medium text-muted-foreground mb-2">Status</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todos' },
              { key: 'active', label: 'Ativos', icon: CheckCircle2 },
              { key: 'inactive', label: 'Inativos', icon: XCircle },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key as typeof statusFilter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2",
                  statusFilter === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tab.icon && <tab.icon className="w-4 h-4" />}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Users List */}
            <div className="space-y-4">
              {paginatedUsers.length === 0 ? (
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8 text-center">
                    <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhum usuário encontrado</p>
                  </CardContent>
                </Card>
              ) : (
                paginatedUsers.map((userData) => {
                  const roleInfo = userData.role ? getRoleConfig(userData.role.slug) : null;
                  const RoleIcon = roleInfo?.icon || User;
                  
                  return (
                    <Card key={userData.id} className="border-0 shadow-soft overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="relative flex-shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                              <User className="w-6 h-6 text-primary" />
                            </div>
                            {/* Role badge on avatar */}
                            {roleInfo && (
                              <div className={cn(
                                "absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border-2 border-background",
                                roleInfo.bgColor,
                                roleInfo.color
                              )}>
                                {userData.role?.slug.toUpperCase().substring(0, 3) || 'USR'}
                              </div>
                            )}
                          </div>
                          
                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-foreground">{userData.name}</h3>
                              {!userData.is_active && (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                                  <XCircle className="w-3 h-3" />
                                  Inativo
                                </span>
                              )}
                              {userData.is_verified && (
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Verificado
                                </span>
                              )}
                            </div>
                            
                            {/* Role badge - Large and prominent */}
                            {roleInfo && (
                              <div className="mb-2">
                                <span className={cn(
                                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border-2",
                                  roleInfo.bgColor,
                                  roleInfo.color,
                                  roleInfo.borderColor
                                )}>
                                  <RoleIcon className="w-4 h-4" />
                                  {roleInfo.label}
                                </span>
                                <span className="text-xs text-muted-foreground ml-2">{formatDate(userData.created_at)}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {userData.email}
                              </span>
                              {userData.phone && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Phone className="w-3 h-3" />
                                  {userData.phone}
                                </span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Baby className="w-3 h-3" />
                                {userData.childrenCount} crianças
                              </span>
                              <span className="flex items-center gap-1">
                                <ClipboardList className="w-3 h-3" />
                                {userData.assessmentsCount} triagens
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                                {userData.reportsCount} relatórios
                              </span>
                              {userData.lastActivity && (
                                <span className="text-muted-foreground">
                                  Última: {formatDate(userData.lastActivity)}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedUser(userData)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Detalhes
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>

            {/* Pagination Controls */}
            {filteredUsers.length > itemsPerPage && (
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Mostrando {startIndex + 1} - {Math.min(endIndex, filteredUsers.length)} de {filteredUsers.length} usuários
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Previous Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Anterior
                  </Button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current
                      const showPage = 
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1) ||
                        (currentPage <= 3 && page <= 5) ||
                        (currentPage >= totalPages - 2 && page >= totalPages - 4);

                      if (!showPage) {
                        // Show ellipsis
                        const prevPage = page - 1;
                        const nextPage = page + 1;
                        const showEllipsisBefore = 
                          prevPage === 1 || 
                          (prevPage >= currentPage - 1 && prevPage <= currentPage + 1);
                        const showEllipsisAfter = 
                          nextPage === totalPages || 
                          (nextPage >= currentPage - 1 && nextPage <= currentPage + 1);

                        if (showEllipsisBefore && !showEllipsisAfter) {
                          return (
                            <span key={page} className="px-2 text-muted-foreground">
                              ...
                            </span>
                          );
                        }
                        return null;
                      }

                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(page)}
                          className={cn(
                            "min-w-[40px]",
                            currentPage === page && "bg-primary text-primary-foreground"
                          )}
                        >
                          {page}
                        </Button>
                      );
                    })}
                  </div>

                  {/* Next Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="gap-1"
                  >
                    Próxima
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

      {/* User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Detalhes do Usuário
            </DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <ScrollArea className="max-h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Nome</Label>
                    <p className="font-semibold">{selectedUser.name}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Email</Label>
                    <p className="text-sm flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {selectedUser.email}
                    </p>
                  </div>
                  {selectedUser.phone && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Telefone</Label>
                      <p className="text-sm flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {selectedUser.phone}
                      </p>
                    </div>
                  )}
                  <div>
                    <Label className="text-xs text-muted-foreground">Perfil</Label>
                    {selectedUser.role && (() => {
                      const roleInfo = getRoleConfig(selectedUser.role.slug);
                      const RoleIcon = roleInfo.icon;
                      return (
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium mt-1",
                          roleInfo.bgColor,
                          roleInfo.color
                        )}>
                          <RoleIcon className="w-3 h-3" />
                          {roleInfo.label}
                        </span>
                      );
                    })()}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedUser.is_active ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                          <CheckCircle2 className="w-3 h-3" />
                          Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">
                          <XCircle className="w-3 h-3" />
                          Inativo
                        </span>
                      )}
                      {selectedUser.is_verified && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                          <CheckCircle2 className="w-3 h-3" />
                          Verificado
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Cadastrado em</Label>
                    <p className="text-sm">{formatDate(selectedUser.created_at)}</p>
                  </div>
                </div>

                {/* Statistics */}
                <div className="pt-4 border-t">
                  <Label className="text-sm font-semibold mb-3 block">Estatísticas</Label>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <Baby className="w-5 h-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">{selectedUser.childrenCount}</p>
                      <p className="text-xs text-muted-foreground">Crianças</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <ClipboardList className="w-5 h-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">{selectedUser.assessmentsCount}</p>
                      <p className="text-xs text-muted-foreground">Triagens</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <FileText className="w-5 h-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">{selectedUser.reportsCount}</p>
                      <p className="text-xs text-muted-foreground">Relatórios</p>
                    </div>
                  </div>
                </div>

                {/* Last Activity */}
                {selectedUser.lastActivity && (
                  <div className="pt-4 border-t">
                    <Label className="text-xs text-muted-foreground">Última Atividade</Label>
                    <p className="text-sm">{formatDate(selectedUser.lastActivity)}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" className="flex-1" onClick={() => setSelectedUser(null)}>
                    Fechar
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
