import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { childrenApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { 
  ArrowLeft,
  Baby,
  Plus,
  ChevronRight,
  Calendar,
  ClipboardList,
  FileText,
  Edit,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

// Interface for child data
interface Child {
  id: number;
  name: string;
  birth_date: string;
  gender: 'male' | 'female' | 'other';
  parent_id: number;
  triagesCount?: number;
  reportsCount?: number;
  lastTriage?: string | null;
  avatar?: string | null;
  created_at?: string;
  updated_at?: string;
}

function calculateAge(birthDate: string): string {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  if (age < 1) {
    const months = today.getMonth() - birth.getMonth() + (today.getFullYear() - birth.getFullYear()) * 12;
    return `${months} meses`;
  }
  return `${age} anos`;
}

export default function MyChildren() {
  const { user } = useAuth();
  const location = useLocation();
  const [children, setChildren] = useState<Child[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newChild, setNewChild] = useState({ 
    name: '', 
    birthDate: '', 
    gender: 'other' as 'male' | 'female' | 'other' 
  });

  // Determinar a rota de retorno baseada na URL atual ou role do usuário
  const getBackRoute = () => {
    // Se a URL contém /responsaveis, retorna para /responsaveis/dashboard
    if (location.pathname.includes('/responsaveis')) {
      return '/responsaveis/dashboard';
    }
    // Se a URL contém /profissional, retorna para /profissional/dashboard
    if (location.pathname.includes('/profissional')) {
      return '/profissional/dashboard';
    }
    // Se a URL contém /escolas, retorna para /escolas/dashboard
    if (location.pathname.includes('/escolas')) {
      return '/escolas/dashboard';
    }
    // Caso contrário, usa o role do usuário
    if (user) {
      switch (user.role) {
        case 'parent':
          return '/responsaveis/dashboard';
        case 'professional':
          return '/profissional/dashboard';
        case 'school':
          return '/escolas/dashboard';
        default:
          return '/dashboard';
      }
    }
    return '/dashboard';
  };

  // Fetch children from API
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        setIsLoading(true);
        const response = await childrenApi.getAll();
        if (response.success && response.data) {
          setChildren(response.data);
        }
      } catch (error) {
        console.error('Error fetching children:', error);
        toast.error('Erro ao carregar filhos');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchChildren();
    }
  }, [user]);

  const handleAddChild = async () => {
    if (!newChild.name || !newChild.birthDate) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await childrenApi.create({
        name: newChild.name,
        birth_date: newChild.birthDate,
        gender: newChild.gender,
      });

      if (response.success) {
        toast.success('Filho adicionado com sucesso!');
        setIsAddDialogOpen(false);
        setNewChild({ name: '', birthDate: '', gender: 'other' });
        
        // Refresh children list immediately
        setIsLoading(true);
        try {
          const refreshResponse = await childrenApi.getAll();
          if (refreshResponse.success && refreshResponse.data) {
            setChildren(refreshResponse.data);
            console.log('✅ Children list refreshed:', refreshResponse.data);
          }
        } catch (refreshError) {
          console.error('Error refreshing children list:', refreshError);
        } finally {
          setIsLoading(false);
        }
      }
    } catch (error: any) {
      console.error('Error adding child:', error);
      toast.error(error?.response?.data?.error || 'Erro ao adicionar filho');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-foreground">Meus Filhos</h1>
            <p className="text-xs text-muted-foreground">{children.length} cadastrados</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Adicionar Filho
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Filho</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Criança *</Label>
                  <Input
                    id="name"
                    placeholder="Digite o nome"
                    value={newChild.name}
                    onChange={(e) => setNewChild({ ...newChild, name: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="birthDate">Data de Nascimento *</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={newChild.birthDate}
                    onChange={(e) => setNewChild({ ...newChild, birthDate: e.target.value })}
                    max={new Date().toISOString().split('T')[0]}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gênero *</Label>
                  <select
                    id="gender"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newChild.gender}
                    onChange={(e) => setNewChild({ ...newChild, gender: e.target.value as 'male' | 'female' | 'other' })}
                    disabled={isSubmitting}
                  >
                    <option value="male">Masculino</option>
                    <option value="female">Feminino</option>
                    <option value="other">Outro</option>
                  </select>
                </div>
                <Button 
                  onClick={handleAddChild} 
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Salvar'
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Children List */}
            <div className="space-y-3">
              {children.map((child) => (
                <Card key={child.id} className="border-0 shadow-soft overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                        <Baby className="w-7 h-7 text-secondary" />
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-lg text-foreground">{child.name}</h3>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit className="w-4 h-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {calculateAge(child.birth_date)}
                          </span>
                          <span>Nascimento: {new Date(child.birth_date).toLocaleDateString('pt-BR')}</span>
                        </div>
                        
                        {/* Quick Stats */}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                              <ClipboardList className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <span className="font-semibold text-foreground">{child.triagesCount || 0}</span>
                              <span className="text-muted-foreground ml-1">triagens</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
                              <FileText className="w-4 h-4 text-success" />
                            </div>
                            <div>
                              <span className="font-semibold text-foreground">{child.reportsCount || 0}</span>
                              <span className="text-muted-foreground ml-1">relatórios</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t">
                      <Link to={location.pathname.includes('/responsaveis') 
                        ? `/responsaveis/triagens?child=${child.id}`
                        : location.pathname.includes('/profissional')
                        ? `/profissional/triagens?child=${child.id}`
                        : location.pathname.includes('/escolas')
                        ? `/escolas/triagens?child=${child.id}`
                        : `/dashboard/triagens?child=${child.id}`} className="flex-1">
                        <Button variant="outline" className="w-full" size="sm">
                          <ClipboardList className="w-4 h-4 mr-2" />
                          Ver Triagens
                        </Button>
                      </Link>
                      <Link to={`/avaliacao/selecionar?child_id=${child.id}`} className="flex-1">
                        <Button className="w-full" size="sm">
                          <Plus className="w-4 h-4 mr-2" />
                          Nova Triagem
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {children.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                  <Baby className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">Nenhuma criança cadastrada</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Comece adicionando seu primeiro filho
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Filho
                </Button>
              </div>
            )}

            {/* Tip Card */}
            <div className="mt-6 p-4 bg-primary/5 rounded-2xl">
              <h4 className="font-semibold text-foreground mb-1 text-sm">💡 Dica</h4>
              <p className="text-sm text-muted-foreground">
                Cadastre todos os seus filhos para acompanhar o desenvolvimento de cada um de forma organizada.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
