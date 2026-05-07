import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { assessmentTypesApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  Search,
  Eye,
  Edit,
  Trash2,
  Plus,
  Package,
  DollarSign,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  ChevronLeft,
  ChevronRight,
  Save,
  X,
  Calendar,
  FileText,
} from 'lucide-react';

// Types
interface PlanData {
  id: number;
  slug: string;
  name: string;
  full_name: string;
  description?: string | null;
  short_description?: string | null;
  icon?: string | null;
  color?: string | null;
  bg_color?: string | null;
  gradient?: string | null;
  duration_minutes?: number | null;
  age_range_min?: number | null;
  age_range_max?: number | null;
  price: number;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

// Helper function to format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

// Helper function to format date
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Data não disponível';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return 'Data inválida';
  }
}

export default function Plans() {
  const { user } = useAuth();

  if (!user) return null;

  // Only admin can access
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <PlansContent />
    </DashboardLayout>
  );
}

function PlansContent() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [plans, setPlans] = useState<PlanData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasFetched = useRef(false);
  
  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanData | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<Partial<PlanData>>({
    slug: '',
    name: '',
    full_name: '',
    description: '',
    short_description: '',
    icon: '',
    color: '',
    bg_color: '',
    gradient: '',
    duration_minutes: null,
    age_range_min: null,
    age_range_max: null,
    price: 0,
    is_active: true,
  });
  const [isSaving, setIsSaving] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch plans from API
  useEffect(() => {
    if (!user || user.role !== 'admin' || hasFetched.current) {
      return;
    }

    hasFetched.current = true;

    const fetchPlans = async () => {
      try {
        setIsLoading(true);
        const response = await assessmentTypesApi.getAll();
        if (response.success && response.data) {
          const plansData: PlanData[] = response.data.map((item: any) => ({
            id: Number(item.id),
            slug: String(item.slug || ''),
            name: String(item.name || ''),
            full_name: String(item.full_name || ''),
            description: item.description ? String(item.description) : null,
            short_description: item.short_description ? String(item.short_description) : null,
            icon: item.icon ? String(item.icon) : null,
            color: item.color ? String(item.color) : null,
            bg_color: item.bg_color ? String(item.bg_color) : null,
            gradient: item.gradient ? String(item.gradient) : null,
            duration_minutes: item.duration_minutes ? Number(item.duration_minutes) : null,
            age_range_min: item.age_range_min ? Number(item.age_range_min) : null,
            age_range_max: item.age_range_max ? Number(item.age_range_max) : null,
            price: Number(item.price || 0),
            is_active: Boolean(item.is_active === true || item.is_active === 1),
            created_at: item.created_at ? String(item.created_at) : null,
            updated_at: item.updated_at ? String(item.updated_at) : null,
          }));
          setPlans(plansData);
        }
      } catch (error) {
        console.error('Error fetching plans:', error);
        toast.error('Erro ao carregar planos');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlans();
  }, [user]);

  const filteredPlans = plans.filter((plan) => {
    // Status filter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && plan.is_active) ||
      (statusFilter === 'inactive' && !plan.is_active);
    
    // Search filter
    const matchesSearch = 
      plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plan.description && plan.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesStatus && matchesSearch;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredPlans.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPlans = filteredPlans.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchQuery]);

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle create
  const handleCreate = () => {
    setFormData({
      slug: '',
      name: '',
      full_name: '',
      description: '',
      short_description: '',
      icon: '',
      color: '',
      bg_color: '',
      gradient: '',
      duration_minutes: null,
      age_range_min: null,
      age_range_max: null,
      price: 29.90,
      is_active: true,
    });
    setIsCreateDialogOpen(true);
  };

  // Handle edit
  const handleEdit = (plan: PlanData) => {
    setFormData({
      slug: plan.slug,
      name: plan.name,
      full_name: plan.full_name,
      description: plan.description || '',
      short_description: plan.short_description || '',
      icon: plan.icon || '',
      color: plan.color || '',
      bg_color: plan.bg_color || '',
      gradient: plan.gradient || '',
      duration_minutes: plan.duration_minutes || null,
      age_range_min: plan.age_range_min || null,
      age_range_max: plan.age_range_max || null,
      price: plan.price,
      is_active: plan.is_active,
    });
    setSelectedPlan(plan);
    setIsEditDialogOpen(true);
  };

  // Handle view
  const handleView = (plan: PlanData) => {
    setSelectedPlan(plan);
    setIsViewDialogOpen(true);
  };

  // Handle delete
  const handleDelete = (plan: PlanData) => {
    setSelectedPlan(plan);
    setIsDeleteDialogOpen(true);
  };

  // Refresh plans list
  const refreshPlans = async () => {
    try {
      setIsLoading(true);
      const response = await assessmentTypesApi.getAll();
      if (response.success && response.data) {
        const plansData: PlanData[] = response.data.map((item: any) => ({
          id: Number(item.id),
          slug: String(item.slug || ''),
          name: String(item.name || ''),
          full_name: String(item.full_name || ''),
          description: item.description ? String(item.description) : null,
          short_description: item.short_description ? String(item.short_description) : null,
          icon: item.icon ? String(item.icon) : null,
          color: item.color ? String(item.color) : null,
          bg_color: item.bg_color ? String(item.bg_color) : null,
          gradient: item.gradient ? String(item.gradient) : null,
          duration_minutes: item.duration_minutes ? Number(item.duration_minutes) : null,
          age_range_min: item.age_range_min ? Number(item.age_range_min) : null,
          age_range_max: item.age_range_max ? Number(item.age_range_max) : null,
          price: Number(item.price || 0),
          is_active: Boolean(item.is_active === true || item.is_active === 1),
          created_at: item.created_at ? String(item.created_at) : null,
          updated_at: item.updated_at ? String(item.updated_at) : null,
        }));
        setPlans(plansData);
      }
    } catch (error) {
      console.error('Error refreshing plans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Save create
  const handleSaveCreate = async () => {
    if (!formData.slug || !formData.name || !formData.full_name) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      setIsSaving(true);
      const response = await assessmentTypesApi.create(formData);
      if (response.success) {
        toast.success('Plano criado com sucesso');
        setIsCreateDialogOpen(false);
        await refreshPlans();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao criar plano');
    } finally {
      setIsSaving(false);
    }
  };

  // Save update
  const handleSaveUpdate = async () => {
    if (!selectedPlan) return;

    try {
      setIsSaving(true);
      const response = await assessmentTypesApi.update(selectedPlan.id, formData);
      if (response.success) {
        toast.success('Plano atualizado com sucesso');
        setIsEditDialogOpen(false);
        await refreshPlans();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao atualizar plano');
    } finally {
      setIsSaving(false);
    }
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!selectedPlan) return;

    try {
      setIsSaving(true);
      const response = await assessmentTypesApi.delete(selectedPlan.id);
      if (response.success) {
        toast.success('Plano desativado com sucesso');
        setIsDeleteDialogOpen(false);
        await refreshPlans();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao desativar plano');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Planos de Triagem</h1>
              <p className="text-muted-foreground">
                {isLoading ? 'Carregando...' : `${filteredPlans.length} de ${plans.length} planos`}
              </p>
            </div>
          </div>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo Plano
          </Button>
        </div>
      </div>
        {/* Informative Banner */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Info className="w-4 h-4 text-primary" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-foreground mb-1">
                  Sobre esta página
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Gerencie todos os <strong>planos de triagem</strong> disponíveis no sistema. 
                  Aqui você pode criar, editar, visualizar e desativar planos, além de definir preços e configurações para cada tipo de avaliação.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome, slug ou descrição..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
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
            {/* Plans List */}
            <div className="space-y-4">
              {paginatedPlans.length === 0 ? (
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8 text-center">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhum plano encontrado</p>
                  </CardContent>
                </Card>
              ) : (
                paginatedPlans.map((plan) => (
                  <Card key={plan.id} className="border-0 shadow-soft overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className="relative flex-shrink-0">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Package className="w-6 h-6 text-primary" />
                          </div>
                          {!plan.is_active && (
                            <div className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border-2 border-background bg-red-100 text-red-700">
                              INATIVO
                            </div>
                          )}
                        </div>
                        
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-foreground">{plan.name}</h3>
                                {plan.is_active ? (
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
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{plan.full_name}</p>
                              
                              {plan.short_description && (
                                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                                  {plan.short_description}
                                </p>
                              )}
                              
                              <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                                {plan.duration_minutes && (
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {plan.duration_minutes} min
                                  </span>
                                )}
                                {(plan.age_range_min || plan.age_range_max) && (
                                  <span>
                                    Idade: {plan.age_range_min || '?'} - {plan.age_range_max || '?'} anos
                                  </span>
                                )}
                                <span className="text-muted-foreground">
                                  Slug: {plan.slug}
                                </span>
                              </div>
                            </div>
                            
                            {/* Price - Highlighted */}
                            <div className="flex-shrink-0 text-right">
                              <div className="inline-flex flex-col items-end p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 border-2 border-green-200/50">
                                <Label className="text-xs text-green-700/70 mb-1 font-medium">Preço</Label>
                                <div className="flex items-baseline gap-1">
                                  <DollarSign className="w-5 h-5 text-green-700" />
                                  <span className="text-3xl font-bold text-green-700">
                                    {plan.price.toFixed(2).replace('.', ',')}
                                  </span>
                                </div>
                                <span className="text-xs text-green-600 mt-1">BRL</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleView(plan)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Ver
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEdit(plan)}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDelete(plan)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Excluir
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Pagination Controls */}
            {filteredPlans.length > itemsPerPage && (
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Mostrando {startIndex + 1} - {Math.min(endIndex, filteredPlans.length)} de {filteredPlans.length} planos
                </div>
                
                <div className="flex items-center gap-2">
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

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      const showPage = 
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1) ||
                        (currentPage <= 3 && page <= 5) ||
                        (currentPage >= totalPages - 2 && page >= totalPages - 4);

                      if (!showPage) {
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

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Criar Novo Plano</DialogTitle>
            <DialogDescription>
              Preencha os dados para criar um novo plano de triagem
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="slug">Slug *</Label>
                  <Input
                    id="slug"
                    value={formData.slug || ''}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="ex: tdah"
                  />
                </div>
                <div>
                  <Label htmlFor="name">Nome *</Label>
                  <Input
                    id="name"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ex: TDAH"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="full_name">Nome Completo *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name || ''}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="ex: Transtorno de Déficit de Atenção e Hiperatividade"
                />
              </div>
              <div>
                <Label htmlFor="short_description">Descrição Curta</Label>
                <Textarea
                  id="short_description"
                  value={formData.short_description || ''}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  placeholder="Breve descrição do plano"
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="description">Descrição Completa</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descrição detalhada do plano"
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="price">Preço (R$)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price || 0}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="duration_minutes">Duração (min)</Label>
                  <Input
                    id="duration_minutes"
                    type="number"
                    value={formData.duration_minutes || ''}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value ? parseInt(e.target.value) : null })}
                  />
                </div>
                <div>
                  <Label htmlFor="is_active">Status</Label>
                  <select
                    id="is_active"
                    value={formData.is_active ? '1' : '0'}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.value === '1' })}
                    className="w-full px-3 py-2 rounded-lg border bg-card text-sm"
                  >
                    <option value="1">Ativo</option>
                    <option value="0">Inativo</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age_range_min">Idade Mínima</Label>
                  <Input
                    id="age_range_min"
                    type="number"
                    value={formData.age_range_min || ''}
                    onChange={(e) => setFormData({ ...formData, age_range_min: e.target.value ? parseInt(e.target.value) : null })}
                  />
                </div>
                <div>
                  <Label htmlFor="age_range_max">Idade Máxima</Label>
                  <Input
                    id="age_range_max"
                    type="number"
                    value={formData.age_range_max || ''}
                    onChange={(e) => setFormData({ ...formData, age_range_max: e.target.value ? parseInt(e.target.value) : null })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="icon">Ícone</Label>
                  <Input
                    id="icon"
                    value={formData.icon || ''}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="ex: Brain"
                  />
                </div>
                <div>
                  <Label htmlFor="color">Cor</Label>
                  <Input
                    id="color"
                    value={formData.color || ''}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="ex: #3B82F6"
                  />
                </div>
                <div>
                  <Label htmlFor="bg_color">Cor de Fundo</Label>
                  <Input
                    id="bg_color"
                    value={formData.bg_color || ''}
                    onChange={(e) => setFormData({ ...formData, bg_color: e.target.value })}
                    placeholder="ex: #EFF6FF"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="gradient">Gradiente</Label>
                <Input
                  id="gradient"
                  value={formData.gradient || ''}
                  onChange={(e) => setFormData({ ...formData, gradient: e.target.value })}
                  placeholder="ex: from-blue-500 to-purple-500"
                />
              </div>
            </div>
          </ScrollArea>
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" className="flex-1" onClick={() => setIsCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveCreate} disabled={isSaving} className="flex-1 gap-2">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Criar Plano
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Editar Plano</DialogTitle>
            <DialogDescription>
              Atualize as informações do plano de triagem
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-slug">Slug *</Label>
                  <Input
                    id="edit-slug"
                    value={formData.slug || ''}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-name">Nome *</Label>
                  <Input
                    id="edit-name"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-full_name">Nome Completo *</Label>
                <Input
                  id="edit-full_name"
                  value={formData.full_name || ''}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-short_description">Descrição Curta</Label>
                <Textarea
                  id="edit-short_description"
                  value={formData.short_description || ''}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Descrição Completa</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-price">Preço (R$)</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price || 0}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-duration_minutes">Duração (min)</Label>
                  <Input
                    id="edit-duration_minutes"
                    type="number"
                    value={formData.duration_minutes || ''}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value ? parseInt(e.target.value) : null })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-is_active">Status</Label>
                  <select
                    id="edit-is_active"
                    value={formData.is_active ? '1' : '0'}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.value === '1' })}
                    className="w-full px-3 py-2 rounded-lg border bg-card text-sm"
                  >
                    <option value="1">Ativo</option>
                    <option value="0">Inativo</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-age_range_min">Idade Mínima</Label>
                  <Input
                    id="edit-age_range_min"
                    type="number"
                    value={formData.age_range_min || ''}
                    onChange={(e) => setFormData({ ...formData, age_range_min: e.target.value ? parseInt(e.target.value) : null })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-age_range_max">Idade Máxima</Label>
                  <Input
                    id="edit-age_range_max"
                    type="number"
                    value={formData.age_range_max || ''}
                    onChange={(e) => setFormData({ ...formData, age_range_max: e.target.value ? parseInt(e.target.value) : null })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-icon">Ícone</Label>
                  <Input
                    id="edit-icon"
                    value={formData.icon || ''}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-color">Cor</Label>
                  <Input
                    id="edit-color"
                    value={formData.color || ''}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-bg_color">Cor de Fundo</Label>
                  <Input
                    id="edit-bg_color"
                    value={formData.bg_color || ''}
                    onChange={(e) => setFormData({ ...formData, bg_color: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-gradient">Gradiente</Label>
                <Input
                  id="edit-gradient"
                  value={formData.gradient || ''}
                  onChange={(e) => setFormData({ ...formData, gradient: e.target.value })}
                />
              </div>
            </div>
          </ScrollArea>
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" className="flex-1" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveUpdate} disabled={isSaving} className="flex-1 gap-2">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Salvar Alterações
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog - Modern and Robust */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[95vh] p-0 overflow-hidden">
          {selectedPlan && (
            <>
              {/* Header Section with Gradient */}
              <div className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-primary-foreground p-6">
                <DialogHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <Package className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <DialogTitle className="text-2xl font-bold text-white">
                          {selectedPlan.name}
                        </DialogTitle>
                        <p className="text-sm text-white/80 mt-1">
                          {selectedPlan.full_name}
                        </p>
                      </div>
                    </div>
                    {selectedPlan.is_active ? (
                      <div className="px-4 py-2 rounded-lg backdrop-blur-sm border-2 border-white/20 bg-white/10">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="font-semibold">Ativo</span>
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-2 rounded-lg backdrop-blur-sm border-2 border-white/20 bg-white/10">
                        <div className="flex items-center gap-2">
                          <XCircle className="w-4 h-4" />
                          <span className="font-semibold">Inativo</span>
                        </div>
                      </div>
                    )}
                  </div>
                </DialogHeader>
              </div>

              <ScrollArea className="max-h-[calc(95vh-200px)] px-6 py-6">
                <div className="space-y-6">
                  {/* Price Card - Large and Prominent */}
                  <Card className="border-2 border-green-200 shadow-lg bg-gradient-to-br from-green-50 to-green-100/50">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-green-700/70 mb-2 block font-medium">Valor do Plano</Label>
                          <div className="flex items-baseline gap-2">
                            <DollarSign className="w-8 h-8 text-green-700" />
                            <p className="text-5xl font-bold text-green-700">
                              {selectedPlan.price.toFixed(2).replace('.', ',')}
                            </p>
                          </div>
                          <p className="text-sm text-green-600 mt-2">Pagamento único via PIX</p>
                        </div>
                        <div className="w-32 h-32 rounded-full bg-green-200/50 flex items-center justify-center">
                          <DollarSign className="w-16 h-16 text-green-700/50" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Main Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Information Card */}
                    <Card className="border shadow-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                            <Package className="w-4 h-4 text-blue-700" />
                          </div>
                          <Label className="text-base font-semibold">Informações Básicas</Label>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Nome</Label>
                            <p className="text-sm font-semibold">{selectedPlan.name}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Nome Completo</Label>
                            <p className="text-sm">{selectedPlan.full_name}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Slug (Identificador)</Label>
                            <div className="flex items-center gap-2">
                              <span className="px-3 py-1.5 rounded-lg bg-muted font-mono text-sm font-semibold">
                                {selectedPlan.slug}
                              </span>
                            </div>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Status</Label>
                            {selectedPlan.is_active ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-100 text-green-700 text-sm font-medium">
                                <CheckCircle2 className="w-4 h-4" />
                                Ativo - Disponível para uso
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-sm font-medium">
                                <XCircle className="w-4 h-4" />
                                Inativo - Não disponível
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Specifications Card */}
                    <Card className="border shadow-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                            <Clock className="w-4 h-4 text-purple-700" />
                          </div>
                          <Label className="text-base font-semibold">Especificações</Label>
                        </div>
                        <div className="space-y-4">
                          {selectedPlan.duration_minutes ? (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Duração Estimada</Label>
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                <p className="text-sm font-semibold">{selectedPlan.duration_minutes} minutos</p>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Duração Estimada</Label>
                              <p className="text-sm text-muted-foreground">Não especificada</p>
                            </div>
                          )}
                          {(selectedPlan.age_range_min || selectedPlan.age_range_max) ? (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Faixa Etária Recomendada</Label>
                              <p className="text-sm font-semibold">
                                {selectedPlan.age_range_min || '?'} - {selectedPlan.age_range_max || '?'} anos
                              </p>
                            </div>
                          ) : (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Faixa Etária</Label>
                              <p className="text-sm text-muted-foreground">Não especificada</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Description Card - Full Width if exists */}
                    {(selectedPlan.short_description || selectedPlan.description) && (
                      <Card className="border shadow-sm md:col-span-2">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                              <FileText className="w-4 h-4 text-orange-700" />
                            </div>
                            <Label className="text-base font-semibold">Descrição</Label>
                          </div>
                          <div className="space-y-4">
                            {selectedPlan.short_description && (
                              <div>
                                <Label className="text-xs text-muted-foreground mb-2 block">Descrição Curta</Label>
                                <p className="text-sm leading-relaxed">{selectedPlan.short_description}</p>
                              </div>
                            )}
                            {selectedPlan.description && (
                              <div className="pt-4 border-t">
                                <Label className="text-xs text-muted-foreground mb-2 block">Descrição Completa</Label>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{selectedPlan.description}</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Visual Customization Card */}
                    {(selectedPlan.icon || selectedPlan.color || selectedPlan.bg_color || selectedPlan.gradient) && (
                      <Card className="border shadow-sm md:col-span-2">
                        <CardContent className="p-5">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center">
                              <Package className="w-4 h-4 text-pink-700" />
                            </div>
                            <Label className="text-base font-semibold">Personalização Visual</Label>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {selectedPlan.icon && (
                              <div>
                                <Label className="text-xs text-muted-foreground mb-2 block">Ícone</Label>
                                <div className="p-3 rounded-lg bg-muted/50">
                                  <p className="text-sm font-mono text-center">{selectedPlan.icon}</p>
                                </div>
                              </div>
                            )}
                            {selectedPlan.color && (
                              <div>
                                <Label className="text-xs text-muted-foreground mb-2 block">Cor Principal</Label>
                                <div className="flex flex-col items-center gap-2">
                                  <div 
                                    className="w-16 h-16 rounded-lg border-2 shadow-sm"
                                    style={{ backgroundColor: selectedPlan.color }}
                                  />
                                  <p className="text-xs font-mono">{selectedPlan.color}</p>
                                </div>
                              </div>
                            )}
                            {selectedPlan.bg_color && (
                              <div>
                                <Label className="text-xs text-muted-foreground mb-2 block">Cor de Fundo</Label>
                                <div className="flex flex-col items-center gap-2">
                                  <div 
                                    className="w-16 h-16 rounded-lg border-2 shadow-sm"
                                    style={{ backgroundColor: selectedPlan.bg_color }}
                                  />
                                  <p className="text-xs font-mono">{selectedPlan.bg_color}</p>
                                </div>
                              </div>
                            )}
                            {selectedPlan.gradient && (
                              <div className="md:col-span-2">
                                <Label className="text-xs text-muted-foreground mb-2 block">Gradiente</Label>
                                <div className="p-3 rounded-lg bg-muted/50">
                                  <p className="text-sm font-mono break-all">{selectedPlan.gradient}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Metadata Card */}
                    <Card className="border shadow-sm md:col-span-2">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                            <Info className="w-4 h-4 text-gray-700" />
                          </div>
                          <Label className="text-base font-semibold">Informações do Sistema</Label>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Criado em</Label>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <p className="text-sm font-medium">{formatDate(selectedPlan.created_at)}</p>
                            </div>
                          </div>
                          {selectedPlan.updated_at && (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Última Atualização</Label>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                <p className="text-sm font-medium">{formatDate(selectedPlan.updated_at)}</p>
                              </div>
                            </div>
                          )}
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">ID do Plano</Label>
                            <span className="inline-block px-3 py-1.5 rounded-lg bg-muted font-mono text-sm font-semibold">
                              #{selectedPlan.id}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </ScrollArea>

              {/* Footer */}
              <div className="border-t px-6 py-4 bg-muted/30 flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Fechar
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja desativar o plano <strong>{selectedPlan?.name}</strong>?
              <br />
              Esta ação irá desativar o plano (soft delete) e ele não aparecerá mais para novos usuários.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              className="flex-1 gap-2"
              onClick={handleConfirmDelete}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Desativando...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Desativar
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
