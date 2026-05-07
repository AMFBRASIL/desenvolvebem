import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { dashboardApi } from '@/services/api';
import {
  ArrowLeft,
  DollarSign, 
  TrendingUp,
  Users,
  Link2,
  Copy,
  Check,
  Share2,
  Wallet,
  CreditCard,
  ChevronRight,
  ExternalLink,
  Gift,
  Loader2,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// ========== STAT CARD ==========
interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  color: 'primary' | 'secondary' | 'success' | 'warning';
  subtitle?: string;
}

const statColors = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning'
};

function StatCard({ title, value, icon: Icon, color, subtitle }: StatCardProps) {
  return (
    <Card className="border-0 shadow-soft">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", statColors[color])}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-xl font-bold text-foreground">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ========== AFFILIATE PANEL PAGE ==========
export default function AffiliatePanel() {
  const { user } = useAuth();
  const location = useLocation();
  const [copied, setCopied] = useState(false);
  const [salesData, setSalesData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({
    amount: '',
    pixKey: '',
    pixKeyType: 'cpf',
    fullName: '',
    cpf: '',
    bankName: '',
    agency: '',
    account: '',
    accountType: 'conta_corrente',
    observations: '',
  });
  
  // Fetch sales data
  useEffect(() => {
    const fetchSalesData = async () => {
      if (!user || (user.role !== 'professional' && user.role !== 'parent')) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await dashboardApi.getProfessionalSales();
        if (response.success && response.data) {
          setSalesData(response.data);
          // If user is not an affiliate yet, show registration modal (only for parents)
          if (!response.data.isAffiliate && user.role === 'parent') {
            setShowRegisterModal(true);
          }
        } else {
          toast.error('Erro ao carregar dados de vendas');
        }
      } catch (error: any) {
        console.error('Error fetching sales data:', error);
        toast.error('Erro ao carregar dados de vendas');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSalesData();
  }, [user]);

  const affiliateLink = salesData?.affiliate?.referralCode 
    ? `https://desenvolvebem.com.br/ref/${salesData.affiliate.referralCode}`
    : `https://desenvolvebem.com.br/ref/${user?.id?.slice(0, 8) || 'abc123'}`;
  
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
  
  const copyLink = () => {
    navigator.clipboard.writeText(affiliateLink);
    setCopied(true);
    toast.success('Link copiado!');
    setTimeout(() => setCopied(false), 2000);
  };
  
  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'DesenvolveBem - Triagem Infantil',
          text: 'Faça a triagem de desenvolvimento do seu filho com a DesenvolveBem!',
          url: affiliateLink,
        });
      } catch (err) {
        copyLink();
      }
    } else {
      copyLink();
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const stats = salesData?.stats || {
    availableBalance: 0,
    totalEarnings: 0,
    totalReferrals: 0,
    monthlySales: 0,
  };

  const transactions = salesData?.transactions || [];
  const commissionRate = salesData?.affiliate?.commissionRate || 50;
  const isAffiliate = salesData?.isAffiliate !== false; // Default to true if not specified (for professionals)

  const handleRegisterAsAffiliate = async () => {
    setIsRegistering(true);
    try {
      const response = await dashboardApi.registerAsAffiliate();
      if (response.success) {
        toast.success(response.message || 'Cadastro realizado com sucesso!');
        setShowRegisterModal(false);
        setShowConfirmModal(false);
        // Refresh sales data
        const refreshResponse = await dashboardApi.getProfessionalSales();
        if (refreshResponse.success && refreshResponse.data) {
          setSalesData(refreshResponse.data);
        }
      } else {
        toast.error(response.error || 'Erro ao realizar cadastro');
      }
    } catch (error: any) {
      console.error('Error registering as affiliate:', error);
      toast.error('Erro ao realizar cadastro como afiliado');
    } finally {
      setIsRegistering(false);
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
          <div>
            <h1 className="font-bold text-foreground">Vendas & Comissões</h1>
            <p className="text-xs text-muted-foreground">Painel de Afiliado</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !isAffiliate && user?.role === 'parent' ? (
          <div className="flex items-center justify-center py-12">
            <Card className="border-0 shadow-soft max-w-md">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">Torne-se um Afiliado</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Clique no botão abaixo para se cadastrar como afiliado e começar a ganhar comissões!
                </p>
                <Button 
                  onClick={() => {
                    setShowConfirmModal(true);
                  }} 
                  variant="hero" 
                  size="lg"
                >
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Quero ser Afiliado
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <StatCard 
                title="Saldo Disponível" 
                value={formatCurrency(stats.availableBalance)} 
                icon={Wallet} 
                color="success"
                subtitle="Disponível para saque"
              />
              <StatCard 
                title="Total Ganho" 
                value={formatCurrency(stats.totalEarnings)} 
                icon={TrendingUp} 
                color="primary"
                subtitle="Desde o início"
              />
              <StatCard 
                title="Indicações" 
                value={stats.totalReferrals.toString()} 
                icon={Users} 
                color="secondary"
              />
              <StatCard 
                title="Vendas no Mês" 
                value={stats.monthlySales.toString()} 
                icon={DollarSign} 
                color="warning"
              />
            </div>

        {/* Affiliate Link Card */}
        <Card className="border-0 shadow-soft mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              Seu Link de Indicação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-xl mb-4">
              <span className="flex-1 text-sm text-foreground truncate font-mono">
                {affiliateLink}
              </span>
              <Button variant="ghost" size="icon" onClick={copyLink} className="flex-shrink-0">
                {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={copyLink} className="w-full">
                <Copy className="w-4 h-4 mr-2" />
                Copiar Link
              </Button>
              <Button onClick={shareLink} className="w-full">
                <Share2 className="w-4 h-4 mr-2" />
                Compartilhar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Withdraw Button */}
        <Button 
          className="w-full h-14 text-base mb-6" 
          variant="hero"
          onClick={() => setIsWithdrawModalOpen(true)}
          disabled={stats.availableBalance <= 0}
        >
          <CreditCard className="w-5 h-5 mr-2" />
          Solicitar Saque via PIX
        </Button>

        {/* How it works */}
        <Card className="border-0 shadow-soft mb-6 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Gift className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Como funciona?</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Você ganha <span className="font-bold text-primary">{commissionRate}%</span> de cada venda feita através do seu link!
                </p>
                <p className="text-xs text-muted-foreground">
                  Triagem = R$ 29,90 → Você ganha R$ {((29.90 * commissionRate) / 100).toFixed(2)}
                </p>
                {user?.role === 'parent' && (
                  <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">
                    💡 Compartilhe com outros pais e ganhe comissões por cada triagem realizada através do seu link de indicação!
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

            {/* Transaction History */}
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                Histórico de Transações
              </h2>
              <Card className="border-0 shadow-soft">
                <CardContent className="p-0 divide-y">
                  {transactions.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <p>Nenhuma transação encontrada</p>
                    </div>
                  ) : (
                    transactions.map((tx: any) => (
                      <div key={tx.id} className="flex items-center gap-4 p-4">
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center",
                          tx.type === 'sale' && 'bg-success/10',
                          tx.type === 'withdrawal' && 'bg-warning/10',
                          tx.type === 'bonus' && 'bg-primary/10'
                        )}>
                          {tx.type === 'sale' && <DollarSign className="w-5 h-5 text-success" />}
                          {tx.type === 'withdrawal' && <CreditCard className="w-5 h-5 text-warning" />}
                          {tx.type === 'bonus' && <Gift className="w-5 h-5 text-primary" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{tx.description}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">{tx.date}</p>
                            {tx.status === 'pending' && (
                              <span className="text-xs bg-warning/10 text-warning px-2 py-0.5 rounded-full">
                                Pendente
                              </span>
                            )}
                          </div>
                        </div>
                        <span className={cn(
                          "text-sm font-bold",
                          tx.value > 0 ? 'text-success' : 'text-foreground'
                        )}>
                          {tx.value > 0 ? '+' : ''}{formatCurrency(tx.value)}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Withdraw Request Modal */}
        <Dialog open={isWithdrawModalOpen} onOpenChange={setIsWithdrawModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Solicitar Saque via PIX
              </DialogTitle>
              <DialogDescription>
                Preencha os dados abaixo para solicitar o saque do seu saldo disponível
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={async (e) => {
              e.preventDefault();
              
              const amount = parseFloat(withdrawForm.amount.replace(/[^\d,]/g, '').replace(',', '.'));
              
              if (!amount || amount <= 0) {
                toast.error('Por favor, informe um valor válido');
                return;
              }

              if (amount > stats.availableBalance) {
                toast.error('O valor solicitado não pode ser maior que o saldo disponível');
                return;
              }

              if (!withdrawForm.pixKey || !withdrawForm.fullName || !withdrawForm.cpf) {
                toast.error('Por favor, preencha todos os campos obrigatórios');
                return;
              }

              setIsSubmitting(true);
              try {
                const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/dashboard/professional/withdraw`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
                  },
                  body: JSON.stringify({
                    amount,
                    pixKey: withdrawForm.pixKey,
                    pixKeyType: withdrawForm.pixKeyType,
                    fullName: withdrawForm.fullName,
                    cpf: withdrawForm.cpf,
                    bankName: withdrawForm.bankName || null,
                    agency: withdrawForm.agency || null,
                    account: withdrawForm.account || null,
                    accountType: withdrawForm.accountType || null,
                    observations: withdrawForm.observations || null,
                  }),
                });

                const data = await response.json();

                if (response.ok && data.success) {
                  toast.success('Solicitação de saque enviada com sucesso!');
                  setIsWithdrawModalOpen(false);
                  setWithdrawForm({
                    amount: '',
                    pixKey: '',
                    pixKeyType: 'cpf',
                    fullName: '',
                    cpf: '',
                    bankName: '',
                    agency: '',
                    account: '',
                    accountType: 'conta_corrente',
                    observations: '',
                  });
                  // Refresh sales data
                  const refreshResponse = await dashboardApi.getProfessionalSales();
                  if (refreshResponse.success && refreshResponse.data) {
                    setSalesData(refreshResponse.data);
                  }
                } else {
                  toast.error(data.error || 'Erro ao enviar solicitação de saque');
                }
              } catch (error: any) {
                console.error('Error submitting withdraw request:', error);
                toast.error('Erro ao enviar solicitação de saque');
              } finally {
                setIsSubmitting(false);
              }
            }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="amount">Valor do Saque *</Label>
                  <Input
                    id="amount"
                    type="text"
                    placeholder="R$ 0,00"
                    value={withdrawForm.amount}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d,]/g, '');
                      setWithdrawForm({ ...withdrawForm, amount: value });
                    }}
                    disabled={isSubmitting}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Saldo disponível: {formatCurrency(stats.availableBalance)}
                  </p>
                </div>

                <div>
                  <Label htmlFor="pixKeyType">Tipo de Chave PIX *</Label>
                  <select
                    id="pixKeyType"
                    className="w-full px-3 py-2 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={withdrawForm.pixKeyType}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, pixKeyType: e.target.value })}
                    disabled={isSubmitting}
                    required
                  >
                    <option value="cpf">CPF</option>
                    <option value="email">E-mail</option>
                    <option value="phone">Telefone</option>
                    <option value="random">Chave Aleatória</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="pixKey">Chave PIX *</Label>
                  <Input
                    id="pixKey"
                    type="text"
                    placeholder={withdrawForm.pixKeyType === 'cpf' ? '000.000.000-00' : withdrawForm.pixKeyType === 'email' ? 'email@exemplo.com' : withdrawForm.pixKeyType === 'phone' ? '(00) 00000-0000' : 'Chave aleatória'}
                    value={withdrawForm.pixKey}
                    onChange={(e) => {
                      let value = e.target.value;
                      if (withdrawForm.pixKeyType === 'cpf') {
                        value = value.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                      } else if (withdrawForm.pixKeyType === 'phone') {
                        value = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
                      }
                      setWithdrawForm({ ...withdrawForm, pixKey: value });
                    }}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="fullName">Nome Completo *</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Nome completo do titular"
                    value={withdrawForm.fullName}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, fullName: e.target.value })}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    type="text"
                    placeholder="000.000.000-00"
                    value={withdrawForm.cpf}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                      setWithdrawForm({ ...withdrawForm, cpf: value });
                    }}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="bankName">Banco (Opcional)</Label>
                  <Input
                    id="bankName"
                    type="text"
                    placeholder="Nome do banco"
                    value={withdrawForm.bankName}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, bankName: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <Label htmlFor="agency">Agência (Opcional)</Label>
                  <Input
                    id="agency"
                    type="text"
                    placeholder="0000"
                    value={withdrawForm.agency}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, agency: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <Label htmlFor="account">Conta (Opcional)</Label>
                  <Input
                    id="account"
                    type="text"
                    placeholder="00000-0"
                    value={withdrawForm.account}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, account: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <Label htmlFor="accountType">Tipo de Conta (Opcional)</Label>
                  <select
                    id="accountType"
                    className="w-full px-3 py-2 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={withdrawForm.accountType}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, accountType: e.target.value })}
                    disabled={isSubmitting}
                  >
                    <option value="conta_corrente">Conta Corrente</option>
                    <option value="conta_poupanca">Conta Poupança</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="observations">Observações (Opcional)</Label>
                  <Textarea
                    id="observations"
                    placeholder="Informações adicionais sobre a solicitação de saque"
                    value={withdrawForm.observations}
                    onChange={(e) => setWithdrawForm({ ...withdrawForm, observations: e.target.value })}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsWithdrawModalOpen(false);
                    setWithdrawForm({
                      amount: '',
                      pixKey: '',
                      pixKeyType: 'cpf',
                      fullName: '',
                      cpf: '',
                      bankName: '',
                      agency: '',
                      account: '',
                      accountType: 'conta_corrente',
                      observations: '',
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="hero"
                  disabled={isSubmitting || stats.availableBalance <= 0}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Enviar Solicitação
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Register as Affiliate Modal */}
        <Dialog open={showRegisterModal} onOpenChange={setShowRegisterModal}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 gap-0">
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
              <DialogTitle className="flex items-center gap-3 text-2xl">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div>Torne-se um Afiliado</div>
                  <DialogDescription className="text-sm mt-1">
                    Ganhe comissões compartilhando a DesenvolveBem
                  </DialogDescription>
                </div>
              </DialogTitle>
            </DialogHeader>

            <ScrollArea className="flex-1 px-6">
              <div className="py-6 space-y-6">
                {/* Benefits Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Gift className="w-5 h-5 text-primary" />
                    Como Funciona?
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Link2 className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground mb-1">1. Obtenha seu Link</h4>
                            <p className="text-sm text-muted-foreground">
                              Após o cadastro, você receberá um link único de indicação personalizado.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Share2 className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground mb-1">2. Compartilhe</h4>
                            <p className="text-sm text-muted-foreground">
                              Compartilhe seu link com outros pais através de WhatsApp, redes sociais ou email.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <DollarSign className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground mb-1">3. Ganhe Comissões</h4>
                            <p className="text-sm text-muted-foreground">
                              Quando alguém realizar uma triagem através do seu link, você ganha <strong className="text-primary">50%</strong> de comissão!
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-primary/20 bg-primary/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Wallet className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground mb-1">4. Saque via PIX</h4>
                            <p className="text-sm text-muted-foreground">
                              Quando acumular saldo, solicite o saque via PIX diretamente pelo painel.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Commission Details */}
                <Card className="bg-gradient-to-br from-orange-500/10 to-amber-500/10 border-orange-500/20">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-foreground mb-2">💰 Exemplo de Ganhos</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Valor da Triagem:</span>
                            <span className="font-semibold text-foreground">R$ 29,90</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Sua Comissão (50%):</span>
                            <span className="font-bold text-primary text-lg">R$ 14,95</span>
                          </div>
                          <div className="pt-2 border-t border-border/50">
                            <p className="text-xs text-muted-foreground">
                              💡 <strong>Dica:</strong> Quanto mais você compartilhar, mais você ganha! Cada triagem realizada através do seu link gera uma comissão automática.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Terms and Conditions */}
                <Card className="border-amber-500/20 bg-amber-500/5">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="space-y-2 text-sm">
                        <h4 className="font-semibold text-foreground">📋 Termos e Condições</h4>
                        <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                          <li>As comissões são creditadas automaticamente após a confirmação do pagamento da triagem</li>
                          <li>O saldo mínimo para saque é de R$ 50,00</li>
                          <li>Os saques são processados em até 5 dias úteis</li>
                          <li>Você pode acompanhar todas as suas comissões e indicações em tempo real</li>
                          <li>O link de afiliado é válido permanentemente e pode ser compartilhado quantas vezes quiser</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>

            <div className="px-6 py-4 border-t bg-muted/50 flex items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={() => setShowRegisterModal(false)}
                disabled={isRegistering}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleRegisterAsAffiliate}
                disabled={isRegistering}
                variant="hero"
                className="min-w-[180px]"
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Cadastrando...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Quero ser Afiliado
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Confirmation Modal */}
        <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-xl">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div>Confirmação de Afiliado</div>
                  <DialogDescription className="text-sm mt-1">
                    Confirmar cadastro como afiliado?
                  </DialogDescription>
                </div>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      Ao confirmar, você será cadastrado como afiliado e poderá:
                    </p>
                    <ul className="space-y-1 text-muted-foreground list-disc list-inside ml-2">
                      <li>Receber um link único de indicação</li>
                      <li>Ganhar <strong className="text-primary">50% de comissão</strong> em cada triagem realizada através do seu link</li>
                      <li>Solicitar saques via PIX quando acumular saldo</li>
                      <li>Acompanhar suas comissões em tempo real</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <Info className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  O cadastro é <strong>gratuito</strong> e você pode começar a compartilhar imediatamente após a confirmação.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowConfirmModal(false)}
                disabled={isRegistering}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={async () => {
                  await handleRegisterAsAffiliate();
                }}
                disabled={isRegistering}
                variant="hero"
                className="flex-1"
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Cadastrando...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Confirmar e Cadastrar
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
