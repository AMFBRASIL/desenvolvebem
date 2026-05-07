import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { childrenApi } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Baby,
  Calendar,
  Phone,
  Mail,
  MapPin,
  FileText,
  ClipboardList,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Edit,
  Trash2,
  Download,
  MessageSquare,
  ChevronRight,
  Users,
  Activity,
  Brain,
  Star,
  History,
  Info,
  Save,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Patient {
  id: number;
  name: string;
  birthDate: string;
  age: number;
  gender: 'M' | 'F';
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  address: string;
  status: 'active' | 'inactive' | 'pending';
  riskLevel: 'low' | 'moderate' | 'high' | null;
  lastAssessment: string | null;
  totalAssessments: number;
  nextAppointment: string | null;
  notes: string;
  tags: string[];
  createdAt: string;
  avatar?: string | null;
}

const statusConfig = {
  active: { label: 'Ativo', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  inactive: { label: 'Inativo', color: 'bg-muted text-muted-foreground', icon: Clock },
  pending: { label: 'Pendente', color: 'bg-amber-100 text-amber-700', icon: AlertCircle },
};

const riskConfig = {
  low: { label: 'Baixo', color: 'bg-green-100 text-green-700' },
  moderate: { label: 'Moderado', color: 'bg-amber-100 text-amber-700' },
  high: { label: 'Alto', color: 'bg-red-100 text-red-700' },
};

// Patient Detail Dialog
function PatientDetailDialog({ patient, open, onOpenChange, isSchool = false }: {
  patient: Patient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSchool?: boolean;
}) {
  const status = statusConfig[patient.status];
  const risk = patient.riskLevel ? riskConfig[patient.riskLevel] : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Baby className="w-6 h-6 text-primary" />
            </div>
            <div>
              <span className="block">{patient.name}</span>
              <span className="text-sm font-normal text-muted-foreground">{patient.age} anos</span>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="info" className="mt-4">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="info">Informações</TabsTrigger>
            <TabsTrigger value="assessments">Avaliações</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
            <TabsTrigger value="notes">Anotações</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[400px] mt-4">
            <TabsContent value="info" className="space-y-4">
              {/* Status and Risk */}
              <div className="flex gap-2">
                <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", status.color)}>
                  <status.icon className="w-3 h-3" />
                  {status.label}
                </span>
                {risk && (
                  <span className={cn("text-xs px-2 py-1 rounded-full", risk.color)}>
                    Risco {risk.label}
                  </span>
                )}
              </div>

              {/* Patient Info */}
              <Card className="border-0 shadow-soft">
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-semibold text-foreground">Dados {isSchool ? 'do Aluno' : 'do Paciente'}</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Data de Nascimento</p>
                      <p className="font-medium">
                        {patient.birthDate ? new Date(patient.birthDate).toLocaleDateString('pt-BR') : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Gênero</p>
                      <p className="font-medium">{patient.gender === 'M' ? 'Masculino' : 'Feminino'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total de Avaliações</p>
                      <p className="font-medium">{patient.totalAssessments}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Cadastrado em</p>
                      <p className="font-medium">
                        {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString('pt-BR') : 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Parent Info */}
              <Card className="border-0 shadow-soft">
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-semibold text-foreground">Responsável</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span>{patient.parentName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{patient.parentPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span>{patient.parentEmail}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{patient.address}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {patient.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                    {tag}
                  </span>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="assessments" className="space-y-4">
              {patient.totalAssessments === 0 ? (
                <div className="text-center py-8">
                  <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Nenhuma avaliação realizada</p>
                  <Link 
                    to={`/avaliacao/selecionar?child_id=${patient.id}`}
                    state={{ from: '/profissional/patients' }}
                  >
                    <Button className="mt-4">
                      <Plus className="w-4 h-4 mr-2" />
                      Nova Avaliação
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {[1, 2, 3].slice(0, patient.totalAssessments).map((i) => (
                    <Card key={i} className="border-0 shadow-soft">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Brain className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">Avaliação TDAH</p>
                              <p className="text-xs text-muted-foreground">15/01/2025</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <div className="space-y-3">
                {[
                  { action: 'Avaliação TDAH concluída', date: '15/01/2025', icon: CheckCircle2, color: 'text-green-500' },
                  { action: 'Agendamento criado', date: '10/01/2025', icon: Calendar, color: 'text-blue-500' },
                  { action: isSchool ? 'Aluno cadastrado' : 'Paciente cadastrado', date: '08/01/2025', icon: Plus, color: 'text-primary' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <div className={cn("w-8 h-8 rounded-full bg-muted flex items-center justify-center", item.color)}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground">{item.action}</p>
                      <p className="text-xs text-muted-foreground">{item.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="notes" className="space-y-4">
              <Card className="border-0 shadow-soft">
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">{patient.notes}</p>
                </CardContent>
              </Card>
              <Button variant="outline" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Anotação
              </Button>
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <div className="flex gap-2 mt-4 pt-4 border-t">
          <Link 
            to={`/avaliacao/selecionar?child_id=${patient.id}`}
            state={{ from: isSchool ? '/escolas/patients' : '/profissional/patients' }}
            className="flex-1"
          >
            <Button className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Nova Avaliação
            </Button>
          </Link>
          <Button variant="outline">
            <MessageSquare className="w-4 h-4 mr-2" />
            Mensagem
          </Button>
          <Button variant="outline">
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Add Patient Dialog
function AddPatientDialog({ 
  open, 
  onOpenChange,
  onPatientAdded,
  isSchool = false
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onPatientAdded?: () => void;
  isSchool?: boolean;
}) {
  const [formData, setFormData] = useState({
    name: '',
    birth_date: '',
    gender: 'other' as 'male' | 'female' | 'other',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.birth_date || !formData.gender) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await childrenApi.create({
        name: formData.name,
        birth_date: formData.birth_date,
        gender: formData.gender,
      });

      if (response.success) {
        toast.success(isSchool ? 'Aluno cadastrado com sucesso!' : 'Paciente cadastrado com sucesso!');
        setFormData({
          name: '',
          birth_date: '',
          gender: 'other',
          notes: '',
        });
        onOpenChange(false);
        if (onPatientAdded) {
          onPatientAdded();
        }
      }
    } catch (error: any) {
      console.error('Error creating patient/student:', error);
      toast.error(error?.response?.data?.error || (isSchool ? 'Erro ao cadastrar aluno' : 'Erro ao cadastrar paciente'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        name: '',
        birth_date: '',
        gender: 'other',
        notes: '',
      });
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] flex flex-col p-0 gap-0 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 border-b flex-shrink-0">
          <DialogHeader>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                <Baby className="w-7 h-7 text-primary" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-2xl font-bold text-foreground">
                  {isSchool ? 'Novo Aluno' : 'Novo Paciente'}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground mt-1">
                  {isSchool 
                    ? 'Cadastre um novo aluno para acompanhamento escolar'
                    : 'Cadastre um novo paciente para acompanhamento profissional'
                  }
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <ScrollArea className="h-full px-6">
            <form onSubmit={handleSubmit} id="patient-form" className="space-y-6 py-6">
            {/* Patient Information Section */}
            <Card className="border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Baby className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">
                      {isSchool ? 'Dados do Aluno' : 'Dados do Paciente'}
                    </h3>
                    <p className="text-sm text-muted-foreground">Informações básicas da criança</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">
                      Nome Completo <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Baby className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Digite o nome completo da criança"
                        className="pl-10"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birth_date" className="text-sm font-medium">
                      Data de Nascimento <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="birth_date"
                        type="date"
                        value={formData.birth_date}
                        onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                        className="pl-10"
                        required
                        max={new Date().toISOString().split('T')[0]}
                        disabled={isSubmitting}
                      />
                    </div>
                    {formData.birth_date && (
                      <p className="text-xs text-muted-foreground">
                        Idade: {(() => {
                          const birth = new Date(formData.birth_date);
                          const today = new Date();
                          let age = today.getFullYear() - birth.getFullYear();
                          const monthDiff = today.getMonth() - birth.getMonth();
                          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
                            age--;
                          }
                          return age;
                        })()} anos
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender" className="text-sm font-medium">
                      Gênero <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                      <select
                        id="gender"
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'male' | 'female' | 'other' })}
                        className="w-full h-10 pl-10 pr-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        required
                        disabled={isSubmitting}
                      >
                        <option value="male">Masculino</option>
                        <option value="female">Feminino</option>
                        <option value="other">Outro</option>
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="notes" className="text-sm font-medium">
                      Observações Iniciais
                    </Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Adicione observações relevantes sobre o paciente (opcional)"
                        className="pl-10 min-h-[100px]"
                        disabled={isSubmitting}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Você pode adicionar informações importantes sobre o histórico ou condições {isSchool ? 'do aluno' : 'do paciente'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Importante:</strong> {isSchool 
                        ? 'O aluno será vinculado automaticamente à sua instituição. Você poderá realizar avaliações e acompanhamentos após o cadastro.'
                        : 'O paciente será vinculado automaticamente ao seu perfil profissional. Você poderá realizar avaliações e acompanhamentos após o cadastro.'
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
          </ScrollArea>
        </div>

        {/* Footer Actions - Fixed at bottom */}
        <div className="flex gap-3 p-6 border-t bg-background flex-shrink-0">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="patient-form"
            className="flex-1"
            disabled={isSubmitting || !formData.name || !formData.birth_date || !formData.gender}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Cadastrando...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Cadastrar Paciente
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Patients() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'active' | 'pending' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasFetched = useRef(false);

  const isSchool = user?.role === 'school';
  const isProfessional = user?.role === 'professional';

  // Function to fetch patients/students
  const fetchPatients = async () => {
    if (!user || (!isProfessional && !isSchool)) {
      return;
    }

    try {
      setIsLoading(true);
      console.log('[Patients Page] Fetching patients/students for:', user?.role, user?.id);
      const response = await childrenApi.getPatients();
      console.log('[Patients Page] API Response:', response);
      if (response.success && response.data) {
        console.log('[Patients Page] Received patients/students:', response.data.length);
        const patientsData: Patient[] = response.data.map((item: any) => ({
          id: Number(item.id),
          name: String(item.name || ''),
          birthDate: String(item.birthDate || ''),
          age: Number(item.age || 0),
          gender: (item.gender === 'M' || item.gender === 'male') ? 'M' : 'F',
          parentName: String(item.parentName || 'N/A'),
          parentPhone: String(item.parentPhone || 'N/A'),
          parentEmail: String(item.parentEmail || 'N/A'),
          address: String(item.address || ''),
          status: item.status || 'pending',
          riskLevel: item.riskLevel || null,
          lastAssessment: item.lastAssessment || null,
          totalAssessments: Number(item.totalAssessments || 0),
          nextAppointment: item.nextAppointment || null,
          notes: String(item.notes || ''),
          tags: Array.isArray(item.tags) ? item.tags : [],
          createdAt: String(item.createdAt || ''),
          avatar: item.avatar || null,
        }));
        setPatients(patientsData);
      } else {
        setPatients([]);
      }
    } catch (error) {
      console.error('Error fetching patients/students:', error);
      toast.error(isSchool ? 'Erro ao carregar alunos' : 'Erro ao carregar pacientes');
      setPatients([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch patients/students from API on mount
  useEffect(() => {
    if (!user || (!isProfessional && !isSchool) || hasFetched.current) {
      return;
    }

    hasFetched.current = true;
    fetchPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filteredPatients = patients.filter((patient) => {
    const matchesFilter = filter === 'all' || patient.status === filter;
    const matchesSearch = patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: patients.length,
    active: patients.filter(p => p.status === 'active').length,
    pending: patients.filter(p => p.status === 'pending').length,
    highRisk: patients.filter(p => p.riskLevel === 'high').length,
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link 
            to={isSchool ? "/escolas/dashboard" : "/profissional/dashboard"} 
            className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-foreground">
              {isSchool ? 'Meus Alunos' : 'Meus Pacientes'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {isLoading 
                ? 'Carregando...' 
                : `${stats.total} ${isSchool ? 'alunos' : 'pacientes'} cadastrados`
              }
            </p>
          </div>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            {isSchool ? 'Novo Aluno' : 'Novo'}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <Card className="border-0 shadow-soft">
            <CardContent className="p-3 text-center">
              <Users className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold">{stats.total}</p>
              <p className="text-[10px] text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-3 text-center">
              <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto mb-1" />
              <p className="text-lg font-bold">{stats.active}</p>
              <p className="text-[10px] text-muted-foreground">Ativos</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-3 text-center">
              <Clock className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <p className="text-lg font-bold">{stats.pending}</p>
              <p className="text-[10px] text-muted-foreground">Pendentes</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-3 text-center">
              <AlertCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
              <p className="text-lg font-bold">{stats.highRisk}</p>
              <p className="text-[10px] text-muted-foreground">Alto Risco</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nome, responsável ou tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { key: 'all', label: 'Todos' },
            { key: 'active', label: 'Ativos' },
            { key: 'pending', label: 'Pendentes' },
            { key: 'inactive', label: 'Inativos' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as typeof filter)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Patients List */}
        <div className="space-y-3">
          {isLoading ? (
            <Card className="border-0 shadow-soft">
              <CardContent className="p-8 text-center">
                <Loader2 className="w-8 h-8 text-primary mx-auto mb-4 animate-spin" />
                <p className="text-muted-foreground">
                  {isSchool ? 'Carregando alunos...' : 'Carregando pacientes...'}
                </p>
              </CardContent>
            </Card>
          ) : filteredPatients.length === 0 ? (
            <Card className="border-0 shadow-soft">
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery || filter !== 'all' 
                    ? (isSchool ? 'Nenhum aluno encontrado com os filtros aplicados' : 'Nenhum paciente encontrado com os filtros aplicados')
                    : (isSchool ? 'Nenhum aluno cadastrado ainda' : 'Nenhum paciente cadastrado ainda')
                  }
                </p>
                {!searchQuery && filter === 'all' && (
                  <Button className="mt-4" onClick={() => setShowAddDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    {isSchool ? 'Cadastrar Aluno' : 'Cadastrar Paciente'}
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredPatients.map((patient) => {
              const status = statusConfig[patient.status];
              const risk = patient.riskLevel ? riskConfig[patient.riskLevel] : null;

              return (
                <Card 
                  key={patient.id} 
                  className="border-0 shadow-soft overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                  onClick={() => setSelectedPatient(patient)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Baby className="w-6 h-6 text-primary" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{patient.name}</h3>
                          <span className="text-xs text-muted-foreground">• {patient.age} anos</span>
                        </div>

                        <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                          <Users className="w-3 h-3" />
                          <span>{patient.parentName}</span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full", status.color)}>
                            <status.icon className="w-3 h-3" />
                            {status.label}
                          </span>

                          {risk && (
                            <span className={cn("text-xs px-2 py-1 rounded-full", risk.color)}>
                              Risco {risk.label}
                            </span>
                          )}

                          {patient.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                              {tag}
                            </span>
                          ))}
                        </div>

                        {patient.nextAppointment && (
                          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>Próxima consulta: {patient.nextAppointment}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col items-end gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={(e) => e.stopPropagation()}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              Ver Detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => navigate(`/avaliacao/selecionar?child_id=${patient.id}`, { state: { from: '/profissional/patients' } })}
                            >
                              <ClipboardList className="w-4 h-4 mr-2" />
                              Nova Avaliação
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Enviar Mensagem
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPatientToDelete(patient);
                                setShowDeleteDialog(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <span className="text-xs text-muted-foreground">
                          {patient.totalAssessments} avaliações
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>

      {/* Patient Detail Dialog */}
      {selectedPatient && (
        <PatientDetailDialog
          patient={selectedPatient}
          open={!!selectedPatient}
          onOpenChange={(open) => !open && setSelectedPatient(null)}
          isSchool={isSchool}
        />
      )}

      {/* Add Patient Dialog */}
      <AddPatientDialog 
        open={showAddDialog} 
        onOpenChange={setShowAddDialog}
        onPatientAdded={() => {
          hasFetched.current = false;
          fetchPatients();
        }}
        isSchool={isSchool}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>
              Confirmar Exclusão
            </DialogTitle>
            <DialogDescription className="pt-4">
              Tem certeza que deseja excluir {isSchool ? 'o aluno' : 'o paciente'} <strong>{patientToDelete?.name}</strong>?
              <br />
              <br />
              <span className="text-sm text-muted-foreground">
                Esta ação não pode ser desfeita. {isSchool ? 'O aluno' : 'O paciente'} será removido permanentemente do sistema.
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-4">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={() => {
                setShowDeleteDialog(false);
                setPatientToDelete(null);
              }}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              className="flex-1 gap-2"
              onClick={async () => {
                if (!patientToDelete) return;
                
                try {
                  setIsDeleting(true);
                  const response = await childrenApi.delete(patientToDelete.id);
                  
                  if (response.success) {
                    toast.success(isSchool ? 'Aluno excluído com sucesso!' : 'Paciente excluído com sucesso!');
                    setShowDeleteDialog(false);
                    setPatientToDelete(null);
                    // Refresh patients list
                    hasFetched.current = false;
                    fetchPatients();
                  } else {
                    toast.error(isSchool ? 'Erro ao excluir aluno' : 'Erro ao excluir paciente');
                  }
                } catch (error: any) {
                  console.error('Error deleting patient:', error);
                  toast.error(error?.response?.data?.error || (isSchool ? 'Erro ao excluir aluno' : 'Erro ao excluir paciente'));
                } finally {
                  setIsDeleting(false);
                }
              }}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Excluindo...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Excluir
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
