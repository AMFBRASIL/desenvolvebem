import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { childrenApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Search,
  Eye,
  FileText,
  Baby,
  Calendar,
  ClipboardList,
  User,
  Mail,
  Users,
  Filter,
} from 'lucide-react';

// Types
interface Child {
  id: number;
  name: string;
  birth_date: string;
  gender: 'male' | 'female' | 'other';
  parent_id: number;
  triagesCount: number;
  reportsCount: number;
  lastTriage: string | null;
  created_at?: string;
  // Admin fields
  parent_name?: string;
  parent_email?: string;
}

// Helper function to calculate age
function calculateAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// Helper function to format date
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Data não disponível';
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// Gender configs
const genderConfig = {
  male: { label: 'Masculino', color: 'bg-blue-100 text-blue-700', icon: '👦' },
  female: { label: 'Feminino', color: 'bg-pink-100 text-pink-700', icon: '👧' },
  other: { label: 'Outro', color: 'bg-purple-100 text-purple-700', icon: '👤' },
};

export default function Children() {
  const { user } = useAuth();

  if (!user) return null;

  // Only admin can access
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <ChildrenContent />
    </DashboardLayout>
  );
}

function ChildrenContent() {
  const { user } = useAuth();
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female' | 'other'>('all');
  const [triagesFilter, setTriagesFilter] = useState<'all' | 'with' | 'without'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch children from API
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        setIsLoading(true);
        console.log('[Children Page] Fetching children for user:', user?.role, user?.id);
        const response = await childrenApi.getAll();
        console.log('[Children Page] API Response:', response);
        if (response.success && response.data) {
          console.log('[Children Page] Setting children:', response.data.length);
          setChildren(response.data);
        } else {
          console.warn('[Children Page] Response not successful or no data:', response);
          setChildren([]);
        }
      } catch (error) {
        console.error('[Children Page] Error fetching children:', error);
        toast.error('Erro ao carregar crianças');
        setChildren([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchChildren();
    }
  }, [user]);

  const filteredChildren = children.filter((child) => {
    // Gender filter
    const matchesGender = genderFilter === 'all' || child.gender === genderFilter;
    
    // Triages filter
    const matchesTriages = triagesFilter === 'all' || 
      (triagesFilter === 'with' && child.triagesCount > 0) ||
      (triagesFilter === 'without' && child.triagesCount === 0);
    
    // Search filter
    const matchesSearch = child.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (child.parent_name && child.parent_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (child.parent_email && child.parent_email.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesGender && matchesTriages && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Baby className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Crianças</h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Carregando...' : `${children.length} crianças cadastradas`}
            </p>
          </div>
        </div>
      </div>
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome ou responsável..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Filter Tabs - Gender */}
        <div className="mb-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Gênero</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todos' },
              { key: 'male', label: 'Masculino' },
              { key: 'female', label: 'Feminino' },
              { key: 'other', label: 'Outro' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setGenderFilter(tab.key as typeof genderFilter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  genderFilter === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Tabs - Triages */}
        <div className="mb-6">
          <p className="text-xs font-medium text-muted-foreground mb-2">Triagens</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'Todas' },
              { key: 'with', label: 'Com Triagens', icon: ClipboardList },
              { key: 'without', label: 'Sem Triagens', icon: FileText },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setTriagesFilter(tab.key as typeof triagesFilter)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2",
                  triagesFilter === tab.key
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
            {/* Children List */}
            <div className="space-y-4">
              {filteredChildren.length === 0 ? (
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8 text-center">
                    <Baby className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhuma criança encontrada</p>
                  </CardContent>
                </Card>
              ) : (
                filteredChildren.map((child) => {
                  const age = calculateAge(child.birth_date);
                  const gender = genderConfig[child.gender];
                  
                  return (
                    <Card key={child.id} className="border-0 shadow-soft overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="relative flex-shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
                              {gender.icon}
                            </div>
                          </div>
                          
                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-foreground">{child.name}</h3>
                              <span className="text-xs text-muted-foreground">• {age} anos</span>
                            </div>
                            
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", gender.color)}>
                                {gender.label}
                              </span>
                              
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(child.birth_date)}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <ClipboardList className="w-3 h-3" />
                                {child.triagesCount} triagens
                              </span>
                              <span className="flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                                {child.reportsCount} relatórios
                              </span>
                              {child.lastTriage && (
                                <span className="text-muted-foreground">
                                  Última: {formatDate(child.lastTriage)}
                                </span>
                              )}
                            </div>

                            {/* Admin: Show parent info */}
                            {user?.role === 'admin' && child.parent_name && (
                              <div className="mt-2 pt-2 border-t border-border">
                                <span className="text-xs text-muted-foreground">
                                  Responsável: <span className="font-medium text-foreground">{child.parent_name}</span>
                                  {child.parent_email && (
                                    <span className="text-muted-foreground"> • {child.parent_email}</span>
                                  )}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Actions */}
                          <div className="flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedChild(child)}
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
          </>
        )}

      {/* Child Detail Dialog */}
      <Dialog open={!!selectedChild} onOpenChange={() => setSelectedChild(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Baby className="w-5 h-5 text-primary" />
              Detalhes da Criança
            </DialogTitle>
          </DialogHeader>
          {selectedChild && (
            <ScrollArea className="max-h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Nome</Label>
                    <p className="font-semibold">{selectedChild.name}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Idade</Label>
                    <p className="font-semibold">{calculateAge(selectedChild.birth_date)} anos</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Data de Nascimento</Label>
                    <p className="text-sm">{formatDate(selectedChild.birth_date)}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Gênero</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {(() => {
                        const gender = genderConfig[selectedChild.gender];
                        return (
                          <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", gender.color)}>
                            {gender.icon} {gender.label}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Total de Triagens</Label>
                    <p className="font-semibold flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-primary" />
                      {selectedChild.triagesCount}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Total de Relatórios</Label>
                    <p className="font-semibold flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      {selectedChild.reportsCount}
                    </p>
                  </div>
                  {selectedChild.lastTriage && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Última Triagem</Label>
                      <p className="text-sm">{formatDate(selectedChild.lastTriage)}</p>
                    </div>
                  )}
                  {selectedChild.created_at && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Cadastrado em</Label>
                      <p className="text-sm">{formatDate(selectedChild.created_at)}</p>
                    </div>
                  )}
                </div>

                {/* Admin: Parent Info */}
                {user?.role === 'admin' && selectedChild.parent_name && (
                  <div className="pt-4 border-t">
                    <Label className="text-sm font-semibold mb-3 block flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Responsável
                    </Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground">Nome</Label>
                        <p className="font-semibold">{selectedChild.parent_name}</p>
                      </div>
                      {selectedChild.parent_email && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Email</Label>
                          <p className="text-sm flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {selectedChild.parent_email}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" className="flex-1" onClick={() => setSelectedChild(null)}>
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
