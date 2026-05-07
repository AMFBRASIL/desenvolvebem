import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { paymentApi } from '@/services/api';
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
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Baby,
  FileText,
  Calendar,
  DollarSign,
  Info,
  ChevronLeft,
  ChevronRight,
  QrCode,
  Mail,
  Phone,
} from 'lucide-react';

// Types
interface PaymentData {
  id: number;
  assessmentId: number;
  transactionId?: string | null;
  preferenceId?: string | null;
  amount: number;
  paidAt: string | null;
  createdAt: string | null;
  status: string;
  accessCode?: string | null;
  assessmentType: {
    name: string;
    slug: string;
  };
  child: {
    name: string;
    birthDate: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
  };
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
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Data inválida';
  }
}

// Helper function to format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

// Status configs
const statusConfig: Record<string, { label: string; color: string; bgColor: string; icon: any }> = {
  completed: { label: 'Concluído', color: 'text-green-700', bgColor: 'bg-green-100', icon: CheckCircle2 },
  pending: { label: 'Pendente', color: 'text-amber-700', bgColor: 'bg-amber-100', icon: Clock },
  reviewed: { label: 'Revisado', color: 'text-blue-700', bgColor: 'bg-blue-100', icon: CheckCircle2 },
  cancelled: { label: 'Cancelado', color: 'text-red-700', bgColor: 'bg-red-100', icon: XCircle },
};

function getStatusConfig(status: string) {
  return statusConfig[status] || { label: status, color: 'text-primary', bgColor: 'bg-primary/10', icon: Clock };
}

export default function Payments() {
  const { user } = useAuth();

  if (!user) return null;

  // Only admin can access
  if (user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <PaymentsContent />
    </DashboardLayout>
  );
}

function PaymentsContent() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'reviewed' | 'cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<PaymentData | null>(null);
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasFetched = useRef(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch payments from API
  useEffect(() => {
    if (!user || user.role !== 'admin' || hasFetched.current) {
      return;
    }

    hasFetched.current = true;

    const fetchPayments = async () => {
      try {
        setIsLoading(true);
        const response = await paymentApi.getAll();
        if (response.success && response.data) {
          const paymentsData: PaymentData[] = response.data.map((item: any) => ({
            id: Number(item.id),
            assessmentId: Number(item.assessmentId),
            transactionId: item.transactionId ? String(item.transactionId) : null,
            preferenceId: item.preferenceId ? String(item.preferenceId) : null,
            amount: Number(item.amount || 0),
            paidAt: item.paidAt ? String(item.paidAt) : null,
            createdAt: item.createdAt ? String(item.createdAt) : null,
            status: String(item.status || 'completed'),
            accessCode: item.accessCode ? String(item.accessCode) : null,
            assessmentType: {
              name: String(item.assessmentType?.name || ''),
              slug: String(item.assessmentType?.slug || ''),
            },
            child: {
              name: String(item.child?.name || ''),
              birthDate: String(item.child?.birthDate || ''),
            },
            user: {
              id: Number(item.user?.id || 0),
              name: String(item.user?.name || ''),
              email: String(item.user?.email || ''),
              phone: item.user?.phone ? String(item.user?.phone) : null,
            },
          }));
          setPayments(paymentsData);
        }
      } catch (error) {
        console.error('Error fetching payments:', error);
        toast.error('Erro ao carregar pagamentos');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, [user]);

  const filteredPayments = payments.filter((payment) => {
    // Status filter
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    
    // Search filter
    const matchesSearch = 
      payment.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.child.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.assessmentType.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (payment.accessCode && payment.accessCode.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (payment.transactionId && payment.transactionId.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesStatus && matchesSearch;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPayments = filteredPayments.slice(startIndex, endIndex);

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

  // Calculate totals
  const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalPayments = filteredPayments.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pagamentos</h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Carregando...' : `${filteredPayments.length} de ${payments.length} pagamentos`}
            </p>
          </div>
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
                  Esta página lista todos os <strong>pagamentos efetuados</strong> no sistema. 
                  Aqui você pode visualizar informações detalhadas sobre cada transação, incluindo valores, datas, responsáveis e triagens relacionadas.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total de Pagamentos</p>
                  <p className="text-2xl font-bold">{totalPayments}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Valor Total</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-700" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Ticket Médio</p>
                  <p className="text-2xl font-bold">
                    {totalPayments > 0 ? formatCurrency(totalAmount / totalPayments) : formatCurrency(0)}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-700" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome, email, criança, tipo de triagem ou código..."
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
              { key: 'completed', label: 'Concluídos', icon: CheckCircle2 },
              { key: 'pending', label: 'Pendentes', icon: Clock },
              { key: 'reviewed', label: 'Revisados', icon: CheckCircle2 },
              { key: 'cancelled', label: 'Cancelados', icon: XCircle },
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
            {/* Payments List */}
            <div className="space-y-4">
              {paginatedPayments.length === 0 ? (
                <Card className="border-0 shadow-soft">
                  <CardContent className="p-8 text-center">
                    <QrCode className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhum pagamento encontrado</p>
                  </CardContent>
                </Card>
              ) : (
                paginatedPayments.map((payment) => {
                  const statusInfo = getStatusConfig(payment.status);
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <Card key={payment.id} className="border-0 shadow-soft overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Icon */}
                          <div className="relative flex-shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                              <QrCode className="w-6 h-6 text-primary" />
                            </div>
                            {/* PIX badge */}
                            <div className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border-2 border-background bg-purple-100 text-purple-700">
                              PIX
                            </div>
                          </div>
                          
                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-foreground">{formatCurrency(payment.amount)}</h3>
                              <span className={cn(
                                "inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full",
                                statusInfo.bgColor,
                                statusInfo.color
                              )}>
                                <StatusIcon className="w-3 h-3" />
                                {statusInfo.label}
                              </span>
                            </div>
                            
                            <div className="space-y-1 mb-2">
                              <div className="flex items-center gap-2 text-sm">
                                <User className="w-3 h-3 text-muted-foreground" />
                                <span className="text-foreground font-medium">{payment.user.name}</span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-muted-foreground text-xs">{payment.user.email}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <Baby className="w-3 h-3 text-muted-foreground" />
                                <span className="text-foreground">{payment.child.name}</span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-muted-foreground">{payment.assessmentType.name}</span>
                              </div>
                              {payment.accessCode && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <FileText className="w-3 h-3" />
                                  Código: {payment.accessCode}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Pago em: {formatDate(payment.paidAt)}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
                                <QrCode className="w-3 h-3" />
                                PIX
                              </span>
                              {payment.transactionId && (
                                <span className="text-muted-foreground">
                                  Transação: {payment.transactionId.substring(0, 20)}...
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedPayment(payment)}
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
            {filteredPayments.length > itemsPerPage && (
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Mostrando {startIndex + 1} - {Math.min(endIndex, filteredPayments.length)} de {filteredPayments.length} pagamentos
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

      {/* Payment Detail Dialog - Modern and Robust */}
      <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
        <DialogContent className="max-w-5xl max-h-[95vh] p-0 overflow-hidden">
          {selectedPayment && (
            <>
              {/* Header Section with Gradient */}
              <div className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-primary-foreground p-6">
                <DialogHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <QrCode className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <DialogTitle className="text-2xl font-bold text-white">
                          Detalhes do Pagamento PIX
                        </DialogTitle>
                        <p className="text-sm text-white/80 mt-1">
                          Transação realizada via Mercado Pago
                        </p>
                      </div>
                    </div>
                    {(() => {
                      const statusInfo = getStatusConfig(selectedPayment.status);
                      const StatusIcon = statusInfo.icon;
                      return (
                        <div className={cn(
                          "px-4 py-2 rounded-lg backdrop-blur-sm border-2 border-white/20",
                          "bg-white/10"
                        )}>
                          <div className="flex items-center gap-2">
                            <StatusIcon className="w-4 h-4" />
                            <span className="font-semibold">{statusInfo.label}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </DialogHeader>
              </div>

              <ScrollArea className="max-h-[calc(95vh-200px)] px-6 py-6">
                <div className="space-y-6">
                  {/* Payment Amount Card - Large and Prominent */}
                  <Card className="border-2 border-primary/20 shadow-lg bg-gradient-to-br from-primary/5 to-primary/10">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm text-muted-foreground mb-2 block">Valor Total</Label>
                          <p className="text-4xl font-bold text-foreground">
                            {formatCurrency(selectedPayment.amount)}
                          </p>
                          <div className="flex items-center gap-2 mt-3">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-100 text-purple-700 text-sm font-medium">
                              <QrCode className="w-4 h-4" />
                              PIX - Mercado Pago
                            </span>
                          </div>
                        </div>
                        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                          <DollarSign className="w-12 h-12 text-primary" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Main Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Payment Information Card */}
                    <Card className="border shadow-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                            <CreditCard className="w-4 h-4 text-blue-700" />
                          </div>
                          <Label className="text-base font-semibold">Informações do Pagamento</Label>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Data do Pagamento</Label>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <p className="text-sm font-medium">{formatDate(selectedPayment.paidAt)}</p>
                            </div>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Data da Triagem</Label>
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-muted-foreground" />
                              <p className="text-sm font-medium">{formatDate(selectedPayment.createdAt)}</p>
                            </div>
                          </div>
                          {selectedPayment.transactionId && (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">ID da Transação</Label>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 rounded-lg bg-muted font-mono text-xs break-all">
                                  {selectedPayment.transactionId}
                                </div>
                              </div>
                            </div>
                          )}
                          {selectedPayment.preferenceId && (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">ID da Preferência</Label>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 p-2 rounded-lg bg-muted font-mono text-xs break-all">
                                  {selectedPayment.preferenceId}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Assessment Information Card */}
                    <Card className="border shadow-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                            <FileText className="w-4 h-4 text-green-700" />
                          </div>
                          <Label className="text-base font-semibold">Informações da Triagem</Label>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Tipo de Triagem</Label>
                            <p className="text-sm font-semibold">{selectedPayment.assessmentType.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Slug: {selectedPayment.assessmentType.slug}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">ID da Triagem</Label>
                            <div className="flex items-center gap-2">
                              <span className="px-3 py-1.5 rounded-lg bg-muted font-mono text-sm font-semibold">
                                #{selectedPayment.assessmentId}
                              </span>
                            </div>
                          </div>
                          {selectedPayment.accessCode && (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Código de Acesso</Label>
                              <div className="flex items-center gap-2">
                                <span className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-mono text-sm font-semibold">
                                  {selectedPayment.accessCode}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Child Information Card */}
                    <Card className="border shadow-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center">
                            <Baby className="w-4 h-4 text-pink-700" />
                          </div>
                          <Label className="text-base font-semibold">Informações da Criança</Label>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Nome</Label>
                            <p className="text-sm font-semibold flex items-center gap-2">
                              <Baby className="w-4 h-4 text-muted-foreground" />
                              {selectedPayment.child.name}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Data de Nascimento</Label>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <p className="text-sm font-medium">{formatDate(selectedPayment.child.birthDate)}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* User Information Card */}
                    <Card className="border shadow-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-orange-700" />
                          </div>
                          <Label className="text-base font-semibold">Responsável</Label>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Nome</Label>
                            <p className="text-sm font-semibold flex items-center gap-2">
                              <User className="w-4 h-4 text-muted-foreground" />
                              {selectedPayment.user.name}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">Email</Label>
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              <p className="text-sm font-medium break-all">{selectedPayment.user.email}</p>
                            </div>
                          </div>
                          {selectedPayment.user.phone && (
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1 block">Telefone</Label>
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-muted-foreground" />
                                <p className="text-sm font-medium">{selectedPayment.user.phone}</p>
                              </div>
                            </div>
                          )}
                          <div>
                            <Label className="text-xs text-muted-foreground mb-1 block">ID do Usuário</Label>
                            <span className="inline-block px-2 py-1 rounded bg-muted text-xs font-mono">
                              #{selectedPayment.user.id}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Additional Info Section */}
                  <Card className="border-2 border-dashed border-muted-foreground/20">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <Info className="w-4 h-4 text-amber-700" />
                        </div>
                        <div className="flex-1">
                          <Label className="text-sm font-semibold mb-2 block">Informações Adicionais</Label>
                          <div className="text-xs text-muted-foreground space-y-1">
                            <p>• Pagamento processado instantaneamente via PIX através do Mercado Pago</p>
                            <p>• A confirmação do pagamento é automática e ocorre em tempo real</p>
                            <p>• Todos os dados da transação são criptografados e seguros</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </ScrollArea>

              {/* Footer */}
              <div className="border-t px-6 py-4 bg-muted/30 flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => setSelectedPayment(null)}>
                  Fechar
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
