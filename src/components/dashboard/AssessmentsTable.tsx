import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  MoreHorizontal,
  Plus,
  Download,
  Eye,
  FileText,
  ClipboardList,
  Brain,
} from 'lucide-react';

interface Assessment {
  id: string;
  childName: string;
  childAge: number;
  type: 'TDAH' | 'TEA' | 'TDL' | 'Dislexia' | 'Superdotação' | 'Apraxia';
  status: 'pending' | 'in_progress' | 'completed' | 'reviewed';
  riskLevel?: 'low' | 'moderate' | 'high';
  score?: number;
  completedAt?: string;
  professional?: string;
}

const mockAssessments: Assessment[] = [
  { id: '1', childName: 'Lucas Mendes', childAge: 7, type: 'TDAH', status: 'completed', riskLevel: 'high', score: 78, completedAt: '10/01/2025', professional: 'Dra. Maria Silva' },
  { id: '2', childName: 'Ana Clara', childAge: 5, type: 'TEA', status: 'in_progress', completedAt: undefined },
  { id: '3', childName: 'Pedro Henrique', childAge: 8, type: 'TDL', status: 'reviewed', riskLevel: 'moderate', score: 62, completedAt: '08/01/2025', professional: 'Dr. Pedro Santos' },
  { id: '4', childName: 'Maria Luiza', childAge: 6, type: 'Dislexia', status: 'pending' },
  { id: '5', childName: 'João Gabriel', childAge: 9, type: 'Superdotação', status: 'completed', riskLevel: 'low', score: 45, completedAt: '05/01/2025' },
];

const typeColors = {
  TDAH: 'bg-primary/10 text-primary',
  TEA: 'bg-secondary/10 text-secondary',
  TDL: 'bg-accent text-accent-foreground',
  Dislexia: 'bg-warning/10 text-warning',
  Superdotação: 'bg-success/10 text-success',
  Apraxia: 'bg-destructive/10 text-destructive',
};

const statusColors = {
  pending: 'bg-muted text-muted-foreground',
  in_progress: 'bg-primary/10 text-primary',
  completed: 'bg-success/10 text-success',
  reviewed: 'bg-accent text-accent-foreground',
};

const statusLabels = {
  pending: 'Pendente',
  in_progress: 'Em Progresso',
  completed: 'Concluída',
  reviewed: 'Revisada',
};

const riskColors = {
  low: 'bg-success/10 text-success',
  moderate: 'bg-warning/10 text-warning',
  high: 'bg-destructive/10 text-destructive',
};

const riskLabels = {
  low: 'Baixo',
  moderate: 'Moderado',
  high: 'Alto',
};

export function AssessmentsTable() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const filteredAssessments = mockAssessments.filter((assessment) => {
    const matchesSearch = assessment.childName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || assessment.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg">Triagens e Avaliações</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nova Triagem
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome da criança..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['all', 'TDAH', 'TEA', 'TDL', 'Dislexia'].map((type) => (
              <Button
                key={type}
                variant={selectedType === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedType(type)}
              >
                {type === 'all' ? 'Todas' : type}
              </Button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Criança</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risco</TableHead>
                <TableHead>Pontuação</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssessments.map((assessment) => (
                <TableRow key={assessment.id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-secondary/10 text-secondary text-xs">
                          {assessment.childName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{assessment.childName}</p>
                        <p className="text-xs text-muted-foreground">{assessment.childAge} anos</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={typeColors[assessment.type]} variant="secondary">
                      {assessment.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[assessment.status]} variant="secondary">
                      {statusLabels[assessment.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {assessment.riskLevel ? (
                      <Badge className={riskColors[assessment.riskLevel]} variant="secondary">
                        {riskLabels[assessment.riskLevel]}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {assessment.score !== undefined ? (
                      <span className="font-medium">{assessment.score}/100</span>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {assessment.completedAt || '-'}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          Visualizar
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <FileText className="h-4 w-4 mr-2" />
                          Ver Relatório
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Brain className="h-4 w-4 mr-2" />
                          Análise IA
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <ClipboardList className="h-4 w-4 mr-2" />
                          Detalhes
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-muted/30 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{mockAssessments.length}</p>
            <p className="text-sm text-muted-foreground">Total</p>
          </div>
          <div className="bg-success/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-success">
              {mockAssessments.filter((a) => a.status === 'completed' || a.status === 'reviewed').length}
            </p>
            <p className="text-sm text-muted-foreground">Concluídas</p>
          </div>
          <div className="bg-primary/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary">
              {mockAssessments.filter((a) => a.status === 'in_progress').length}
            </p>
            <p className="text-sm text-muted-foreground">Em Progresso</p>
          </div>
          <div className="bg-warning/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-warning">
              {mockAssessments.filter((a) => a.status === 'pending').length}
            </p>
            <p className="text-sm text-muted-foreground">Pendentes</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
