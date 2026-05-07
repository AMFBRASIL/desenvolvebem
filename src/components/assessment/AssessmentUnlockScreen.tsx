import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Lock, Unlock, CheckCircle2, FileText, Brain, Target, Sparkles, Shield, Clock, User, Calendar, ArrowRight, Copy, Check, RefreshCw, CreditCard, AlertCircle, Eye, Loader2, QrCode } from "lucide-react";
import { Link } from "react-router-dom";
import { UserData, Answer } from "@/types/assessment";
import { assessmentApi } from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface AssessmentUnlockScreenProps {
  assessmentId?: number;
  userData: UserData;
  answers: Answer[];
  timeSpent: number;
  isPaid: boolean;
  price?: number;
  onUnlock: () => void;
  onAccessReport: () => void;
  onRestart: () => void;
  config: { name: string; fullName: string };
  gradientClass: string;
}

type ModalStep = "benefits" | "confirmation" | "pix" | "success";

const AssessmentUnlockScreen = ({ 
  assessmentId,
  userData, answers, timeSpent, isPaid, price = 29.90, onUnlock, onAccessReport, onRestart, config, gradientClass 
}: AssessmentUnlockScreenProps) => {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<ModalStep>("benefits");
  const [copied, setCopied] = useState(false);
  const [isLoadingPix, setIsLoadingPix] = useState(false);
  const [pixData, setPixData] = useState<{
    qrCode: string;
    qrCodeBase64: string;
    transactionAmount: number;
    dateOfExpiration?: string;
  } | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'approved' | 'rejected' | 'checking'>('pending');
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [attemptedToClose, setAttemptedToClose] = useState(false);
  
  // Calculate final price with discount, rounded to 2 decimal places
  const finalPrice = hasDiscount ? Math.round((price * 0.8) * 100) / 100 : price;
  const discountAmount = hasDiscount ? Math.round((price * 0.2) * 100) / 100 : 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs}s`;
  };
  
  const handleCopyPix = () => {
    if (pixData?.qrCode) {
      navigator.clipboard.writeText(pixData.qrCode);
      setCopied(true);
      toast.success('Código PIX copiado!');
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleOpenModal = () => {
    setModalStep("benefits");
    setIsModalOpen(true);
    setAttemptedToClose(false);
    setShowDiscountModal(false);
  };

  const handleCloseModal = (open: boolean) => {
    // If user is trying to close the modal and hasn't clicked "Pagar Agora" yet
    if (!open && modalStep === "benefits" && !attemptedToClose && !discountApplied) {
      setAttemptedToClose(true);
      setShowDiscountModal(true);
      return; // Prevent closing
    }
    
    setIsModalOpen(open);
    if (!open) {
      // Reset states when modal is actually closed
      setModalStep("benefits");
      setAttemptedToClose(false);
      setShowDiscountModal(false);
    }
  };

  const handleApplyDiscount = () => {
    setHasDiscount(true);
    setDiscountApplied(true);
    setShowDiscountModal(false);
    // Open payment modal with discount applied
    setModalStep("benefits");
    setIsModalOpen(true);
    toast.success('Desconto de 20% aplicado!');
  };

  const handleDeclineDiscount = () => {
    setShowDiscountModal(false);
    setIsModalOpen(false);
    setAttemptedToClose(false);
  };

  const handleGeneratePix = async () => {
    if (!assessmentId) {
      toast.error('ID da avaliação não encontrado');
      return;
    }

    setIsLoadingPix(true);
    try {
      // Use final price with discount if applied, rounded to 2 decimal places
      const paymentPrice = Math.round(finalPrice * 100) / 100;
      
      // Use public endpoint if not authenticated, otherwise use authenticated endpoint
      // For public payments, generate email from name if not provided
      let payerEmail = user?.email;
      
      // If no user email, generate a valid email from name
      if (!payerEmail) {
        const userName = (userData?.name || '').trim();
        console.log('[PIX Payment] Generating email from name:', {
          originalName: userName,
          nameLength: userName.length,
          isEmpty: !userName || userName.length === 0,
        });
        
        // Sanitize name: lowercase, trim, replace spaces with dots, remove special chars
        let sanitizedName = userName
          .toLowerCase()
          .trim()
          .normalize('NFD') // Normalize to remove accents
          .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
          .replace(/\s+/g, '.') // Replace spaces with dots
          .replace(/[^a-z0-9.]/g, '') // Remove special characters
          .replace(/\.+/g, '.') // Replace multiple dots with single dot
          .replace(/^\.|\.$/g, ''); // Remove leading/trailing dots
        
        // Ensure we have at least something before @
        // If name is empty or invalid, use a timestamp-based fallback
        if (!sanitizedName || sanitizedName.length === 0) {
          // Use timestamp to ensure uniqueness and validity
          const timestamp = Date.now().toString(36);
          sanitizedName = `cliente.${timestamp}`;
          console.log('[PIX Payment] Name was empty, using timestamp fallback:', sanitizedName);
        }
        
        // Limit length and ensure it doesn't start/end with dot
        sanitizedName = sanitizedName.substring(0, 50).replace(/^\.|\.$/g, '');
        
        // Final fallback if still empty (shouldn't happen, but safety check)
        if (!sanitizedName || sanitizedName.length === 0) {
          sanitizedName = 'cliente';
        }
        
        payerEmail = `${sanitizedName}@desenvolvebem.com.br`;
        console.log('[PIX Payment] Generated email:', payerEmail);
      }
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(payerEmail)) {
        console.error('[PIX Payment] Invalid email format:', payerEmail);
        toast.error('E-mail inválido. Por favor, verifique os dados.');
        setIsLoadingPix(false);
        return;
      }
      
      console.log('[PIX Payment] Using email:', payerEmail, 'for user:', userData.name);
      
      console.log('[PIX Payment] Sending payment request:', {
        assessmentId,
        paymentPrice,
        paymentPriceType: typeof paymentPrice,
        hasDiscount,
        originalPrice: price,
        finalPrice,
      });

      const response = user
        ? await assessmentApi.createPixPayment(assessmentId)
        : await assessmentApi.createPixPaymentPublic(assessmentId, {
            payerEmail: payerEmail,
            payerName: userData.name || 'Cliente',
            amount: paymentPrice, // Pass discounted price if applicable (already rounded)
          });
      
      if (response.success && response.data) {
        setPixData({
          qrCode: response.data.qrCode,
          qrCodeBase64: response.data.qrCodeBase64,
          transactionAmount: response.data.transactionAmount,
          dateOfExpiration: response.data.dateOfExpiration,
        });
        setModalStep("pix");
        // Start polling for payment status
        startPaymentPolling(assessmentId, response.data.id);
      } else {
        toast.error('Erro ao gerar pagamento PIX');
      }
    } catch (error: any) {
      console.error('Error generating PIX:', error);
      toast.error(error.message || 'Erro ao gerar pagamento PIX');
    } finally {
      setIsLoadingPix(false);
    }
  };

  const startPaymentPolling = (assessmentId: number, paymentId: string) => {
    const interval = setInterval(async () => {
      try {
        // Use public endpoint if not authenticated, otherwise use authenticated endpoint
        // Check if user exists and has valid id (more explicit check)
        const hasValidUser = user && typeof user === 'object' && 'id' in user && user.id;
        const isAuthenticated = !!hasValidUser;
        
        // Force public endpoint if user is not properly authenticated
        const checkPaymentFn = isAuthenticated && hasValidUser
          ? assessmentApi.checkPayment 
          : assessmentApi.checkPaymentPublic;
        
        console.log('🔵 [PaymentPolling] Checking payment status:', {
          assessmentId,
          hasUser: !!user,
          userId: user?.id,
          isAuthenticated,
          usingPublicEndpoint: !isAuthenticated,
          endpoint: !isAuthenticated ? '/payment/check/public' : '/payment/check',
        });
        
        if (!checkPaymentFn) {
          console.error('🔴 [PaymentPolling] checkPaymentFn is undefined!');
          return;
        }
        
        const response = await checkPaymentFn(assessmentId);
        if (response.success && response.data?.payment_authorized && response.data?.is_paid) {
          clearInterval(interval);
          setPaymentStatus('approved');
          // Não chama onUnlock automaticamente - apenas mostra o botão
          setModalStep("success");
          toast.success('Pagamento confirmado e autorizado! Você pode acessar o relatório completo.');
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }
    }, 5000); // Check every 5 seconds

    // Stop polling after 30 minutes
    setTimeout(() => {
      clearInterval(interval);
    }, 30 * 60 * 1000);
  };

  const handlePaymentComplete = async () => {
    if (!assessmentId) {
      toast.error('ID da avaliação não encontrado');
      return;
    }

    setIsCheckingPayment(true);
    setPaymentStatus('checking');

    try {
      // Consultar no banco de dados se o pagamento foi autorizado
      // Usa endpoint específico que verifica com Mercado Pago também
      // Use public endpoint if not authenticated, otherwise use authenticated endpoint
      const hasValidUser = user && typeof user === 'object' && 'id' in user && user.id;
      const isAuthenticated = !!hasValidUser;
      
      const checkPaymentFn = isAuthenticated && hasValidUser
        ? assessmentApi.checkPayment 
        : assessmentApi.checkPaymentPublic;
      
      console.log('🔵 [handlePaymentComplete] Checking payment:', {
        assessmentId,
        hasUser: !!user,
        userId: user?.id,
        isAuthenticated,
        usingPublicEndpoint: !isAuthenticated,
      });
      
      const response = await checkPaymentFn(assessmentId);
      
      if (response.success && response.data) {
        if (response.data.payment_authorized && response.data.is_paid) {
          // Pagamento confirmado e autorizado - mostrar botão de acesso
          setPaymentStatus('approved');
          setModalStep("success");
          toast.success('Pagamento confirmado e autorizado! Você pode acessar o relatório completo.');
        } else {
          // Pagamento ainda não confirmado ou não autorizado
          setPaymentStatus('pending');
          toast.info('Pagamento ainda não confirmado. Aguarde alguns instantes e tente novamente.');
        }
      } else {
        setPaymentStatus('pending');
        toast.error('Erro ao verificar pagamento');
      }
    } catch (error: any) {
      console.error('Error checking payment:', error);
      setPaymentStatus('pending');
      toast.error(error.message || 'Erro ao verificar pagamento. Tente novamente.');
    } finally {
      setIsCheckingPayment(false);
    }
  };

  const handleAccessReport = () => {
    // Só libera quando o botão for clicado
    onUnlock();
    setIsModalOpen(false);
  };

  const benefits = [
    { icon: FileText, text: "Relatório completo em PDF" },
    { icon: Brain, text: "Análise detalhada por categoria" },
    { icon: Target, text: "Recomendações personalizadas" },
    { icon: Sparkles, text: "Gráficos e visualizações" },
  ];

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
              <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${gradientClass} flex items-center justify-center mx-auto mb-6 shadow-glow`}>
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Teste Concluído!</h1>
              <p className="text-muted-foreground">Parabéns por completar a triagem de {config.name}</p>
            </motion.div>

            {/* User Info Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card border border-border rounded-2xl p-6 mb-6 flex flex-wrap gap-6 justify-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Nome</p>
                  <p className="font-semibold text-foreground">{userData.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Idade</p>
                  <p className="font-semibold text-foreground">{userData.age} anos</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tempo</p>
                  <p className="font-semibold text-foreground">{formatTime(timeSpent)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Questões</p>
                  <p className="font-semibold text-foreground">{answers.length} respondidas</p>
                </div>
              </div>
            </motion.div>

            {/* Result Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft relative overflow-hidden">
              {!isPaid ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/50 to-card z-10" />
                  <div className="blur-sm select-none pointer-events-none">
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 mb-4">
                        <span className="font-semibold text-amber-700">Indicação ████ de {config.name}</span>
                      </div>
                      <h2 className="text-2xl font-bold text-foreground mb-2">Tipo ██████████</h2>
                      <p className="text-muted-foreground">Pontuação: ██ de ██ pontos (██%)</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-blue-100 rounded-xl p-4 h-24"></div>
                      <div className="bg-orange-100 rounded-xl p-4 h-24"></div>
                      <div className="bg-rose-100 rounded-xl p-4 h-24"></div>
                    </div>
                  </div>
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 }} className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradientClass} flex items-center justify-center mb-4 shadow-lg`}>
                      <Lock className="w-8 h-8 text-white" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Resultado Bloqueado</h3>
                    <p className="text-muted-foreground text-center max-w-sm mb-6">Seu resultado está pronto! Desbloqueie para ver a análise completa com gráficos e recomendações personalizadas.</p>
                    <Button variant="hero" size="xl" onClick={handleOpenModal} className={`gap-2 bg-gradient-to-r ${gradientClass}`}>
                      <Unlock className="w-5 h-5" />
                      Desbloquear Resultado Agora
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-glow">
                    <CheckCircle2 className="w-10 h-10 text-white" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Pagamento Confirmado!</h3>
                  <p className="text-muted-foreground mb-6">Seu relatório completo está disponível. Clique abaixo para acessar.</p>
                  <Button variant="hero" size="xl" onClick={onAccessReport} className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500">
                    <Eye className="w-5 h-5" />
                    Acessar Relatório Completo
                  </Button>
                </div>
              )}
            </motion.div>

            {/* Benefits preview */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {benefits.map((benefit, index) => (
                <motion.div key={benefit.text} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + index * 0.1 }} className="bg-card border border-border rounded-xl p-4 text-center">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <benefit.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground">{benefit.text}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Secondary actions */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" size="lg" onClick={onRestart} className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Refazer Teste
              </Button>
              <Button variant="glass" size="lg" asChild>
                <Link to="/" className="gap-2">
                  Voltar ao Início
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-10 text-center">
              <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
                <Shield className="w-4 h-4" />
                <span>Pagamento 100% seguro via PIX</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Discount Modal */}
      <Dialog open={showDiscountModal} onOpenChange={(open) => !open && handleDeclineDiscount()}>
        <DialogContent className="max-w-md rounded-3xl p-0">
          <div className="p-6 sm:p-8">
            <DialogHeader className="text-center mb-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4"
              >
                <Sparkles className="w-8 h-8 text-white" />
              </motion.div>
              <DialogTitle className="text-2xl font-bold">Espere! 🎁</DialogTitle>
              <DialogDescription className="text-base">
                Temos uma oferta especial para você!
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mb-6">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-xl p-6 border-2 border-amber-200 dark:border-amber-800">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Desconto Exclusivo</p>
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <span className="text-4xl font-bold text-amber-600 dark:text-amber-400">20%</span>
                    <span className="text-lg text-muted-foreground">OFF</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground line-through">
                      De: R$ {price.toFixed(2).replace('.', ',')}
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      Por: R$ {(price * 0.8).toFixed(2).replace('.', ',')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Economize R$ {(price * 0.2).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                      Oferta por tempo limitado!
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      Aproveite este desconto especial agora e tenha acesso completo ao relatório detalhado.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                onClick={handleDeclineDiscount}
                className="flex-1"
              >
                Não, obrigado
              </Button>
              <Button
                onClick={handleApplyDiscount}
                className={`flex-1 gap-2 bg-gradient-to-r ${gradientClass}`}
              >
                <Sparkles className="w-4 h-4" />
                Aplicar Desconto
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Modal */}
      <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl md:max-w-3xl lg:max-w-4xl max-h-[95vh] overflow-y-auto rounded-3xl p-0 flex flex-col my-4 sm:my-0">
          {modalStep === "benefits" && (
            <div className="p-4 sm:p-6 overflow-y-auto">
              <DialogHeader className="text-center mb-4 sm:mb-6">
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${gradientClass} flex items-center justify-center mx-auto mb-3 sm:mb-4`}>
                  <Unlock className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <DialogTitle className="text-xl sm:text-2xl">Desbloquear Resultados</DialogTitle>
                <DialogDescription className="text-sm">Acesse seu relatório completo com análise detalhada</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {[
                  { icon: FileText, text: "Relatório completo em PDF para download" },
                  { icon: Brain, text: "Análise detalhada de cada categoria" },
                  { icon: Target, text: `Identificação do tipo de ${config.name}` },
                  { icon: Sparkles, text: "Recomendações personalizadas" },
                ].map((item, index) => (
                  <motion.div key={item.text} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <span className="text-sm text-foreground">{item.text}</span>
                  </motion.div>
                ))}
              </div>
              <div className="bg-muted/50 rounded-2xl p-4 text-center mb-6">
                <p className="text-sm text-muted-foreground mb-1">Valor do desbloqueio</p>
                {hasDiscount ? (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground line-through">
                      R$ {price.toFixed(2).replace('.', ',')}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-3xl font-bold text-foreground">
                        R$ {finalPrice.toFixed(2).replace('.', ',')}
                      </span>
                      <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-full">
                        -20%
                      </span>
                    </div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      Você economizou R$ {discountAmount.toFixed(2).replace('.', ',')}!
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-foreground">
                      R$ {price.toFixed(2).replace('.', ',')}
                    </p>
                    <p className="text-xs text-muted-foreground">Pagamento único via PIX</p>
                  </>
                )}
              </div>
              <Button 
                variant="hero" 
                size="lg" 
                onClick={() => setModalStep("confirmation")} 
                className={`w-full gap-2 bg-gradient-to-r ${gradientClass}`}
              >
                <CreditCard className="w-5 h-5" />
                Pagar Agora
              </Button>
            </div>
          )}

          {modalStep === "confirmation" && (
            <div className="p-4 sm:p-6 overflow-y-auto">
              <DialogHeader className="text-center mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <CreditCard className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <DialogTitle className="text-xl sm:text-2xl">Confirmação de Pagamento</DialogTitle>
                <DialogDescription className="text-sm">Revise os detalhes antes de prosseguir</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mb-6">
                <div className="bg-muted/30 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between"><span className="text-muted-foreground">Produto</span><span className="font-medium text-foreground">Resultado {config.name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Participante</span><span className="font-medium text-foreground">{userData.name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Questões respondidas</span><span className="font-medium text-foreground">{answers.length}</span></div>
                  {hasDiscount && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="text-muted-foreground line-through">R$ {price.toFixed(2).replace('.', ',')}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Desconto (20%)</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">- R$ {discountAmount.toFixed(2).replace('.', ',')}</span>
                      </div>
                    </>
                  )}
                  <div className="border-t border-border pt-3 flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <div className="text-right">
                      {hasDiscount && (
                        <p className="text-xs text-muted-foreground line-through mb-1">
                          R$ {price.toFixed(2).replace('.', ',')}
                        </p>
                      )}
                      <span className="font-bold text-xl text-foreground">R$ {finalPrice.toFixed(2).replace('.', ',')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">Após o pagamento, seu resultado será liberado instantaneamente.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" size="lg" onClick={() => setModalStep("benefits")} className="flex-1">Voltar</Button>
                <Button 
                  variant="hero" 
                  size="lg" 
                  onClick={handleGeneratePix}
                  disabled={isLoadingPix || !assessmentId}
                  className={`flex-1 gap-2 bg-gradient-to-r ${gradientClass}`}
                >
                  {isLoadingPix ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Gerando PIX...
                    </>
                  ) : (
                    <>
                      <QrCode className="w-5 h-5" />
                      Gerar PIX
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {modalStep === "pix" && (
            <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
              <DialogHeader className="text-center mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <QrCode className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <DialogTitle className="text-xl sm:text-2xl">Pagamento PIX</DialogTitle>
                <DialogDescription className="text-sm">Escaneie o QR Code ou copie o código</DialogDescription>
              </DialogHeader>
              
              {pixData ? (
                <div className="flex flex-col md:grid md:grid-cols-2 gap-4 sm:gap-6">
                  {/* Left Column - QR Code */}
                  <div className="space-y-3 sm:space-y-4 order-1">
                    <div className="bg-white border-2 border-dashed border-border rounded-xl sm:rounded-2xl p-4 sm:p-6 flex items-center justify-center">
                      {pixData.qrCodeBase64 ? (
                        <img 
                          src={`data:image/png;base64,${pixData.qrCodeBase64}`} 
                          alt="QR Code PIX" 
                          className="w-full max-w-[200px] sm:max-w-[280px] h-auto aspect-square object-contain"
                        />
                      ) : (
                        <div className="w-full max-w-[200px] sm:max-w-[280px] aspect-square bg-muted rounded-xl flex items-center justify-center">
                          <QrCode className="w-16 h-16 sm:w-24 sm:h-24 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    
                    {/* Amount */}
                    <div className="bg-muted/30 rounded-xl p-3 sm:p-4 text-center">
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">Valor a pagar</p>
                      <p className="text-2xl sm:text-3xl font-bold text-foreground">
                        R$ {pixData.transactionAmount.toFixed(2).replace('.', ',')}
                      </p>
                      {pixData.dateOfExpiration && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Válido até: {new Date(pixData.dateOfExpiration).toLocaleString('pt-BR')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Column - Code and Instructions */}
                  <div className="space-y-3 sm:space-y-4 flex flex-col order-2">
                    {/* Copy PIX Code */}
                    <div className="bg-muted/30 rounded-xl p-3 sm:p-4 space-y-2 sm:space-y-3">
                      <p className="text-xs sm:text-sm font-medium text-foreground">Código PIX</p>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input 
                          type="text" 
                          value={pixData.qrCode.length > 60 ? pixData.qrCode.substring(0, 60) + "..." : pixData.qrCode} 
                          readOnly 
                          className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground font-mono break-all" 
                        />
                        <Button variant="outline" size="sm" onClick={handleCopyPix} className="gap-1 flex-shrink-0 w-full sm:w-auto">
                          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copied ? "Copiado!" : "Copiar"}
                        </Button>
                      </div>
                    </div>

                    {/* Instructions */}
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 sm:p-4 flex-1 min-h-[120px]">
                      <p className="text-xs sm:text-sm text-blue-800 font-medium mb-2 sm:mb-3">Como pagar:</p>
                      <ol className="text-xs sm:text-sm text-blue-700 space-y-1.5 sm:space-y-2 list-decimal list-inside">
                        <li>Abra o app do seu banco</li>
                        <li>Escaneie o QR Code ou cole o código PIX</li>
                        <li>Confirme o pagamento</li>
                        <li>O resultado será liberado automaticamente</li>
                      </ol>
                    </div>

                    {/* Payment Button - Always visible at bottom */}
                    <div className="mt-auto pt-2 space-y-2">
                      <Button 
                        variant="hero" 
                        size="lg" 
                        onClick={handlePaymentComplete}
                        disabled={isCheckingPayment}
                        className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-sm sm:text-base py-6 sm:py-7"
                      >
                        {isCheckingPayment ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Verificando pagamento...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-5 h-5" />
                            Já fiz o pagamento
                          </>
                        )}
                      </Button>
                      
                      {paymentStatus === 'pending' && pixData && (
                        <p className="text-xs text-center text-muted-foreground px-2">
                          O pagamento pode levar alguns minutos para ser confirmado
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">Gerando código PIX...</p>
                </div>
              )}
            </div>
          )}

          {modalStep === "success" && (
            <div className="p-4 sm:p-6 overflow-y-auto">
              <DialogHeader className="text-center mb-4 sm:mb-6">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </motion.div>
                <DialogTitle className="text-xl sm:text-2xl">Pagamento Confirmado!</DialogTitle>
                <DialogDescription className="text-sm">Seu relatório completo está disponível</DialogDescription>
              </DialogHeader>
              <div className="py-6 text-center">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
                  <p className="text-sm text-emerald-800 font-medium mb-2">✓ Pagamento autorizado e confirmado</p>
                  <p className="text-xs text-emerald-700">Seu pagamento foi processado com sucesso. Agora você pode acessar o relatório completo.</p>
                </div>
                <p className="text-sm text-muted-foreground mb-6">Clique no botão abaixo para acessar seu relatório completo com análise detalhada e recomendações personalizadas.</p>
                <Button 
                  variant="hero" 
                  size="lg" 
                  onClick={handleAccessReport}
                  className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-500"
                >
                  <Eye className="w-5 h-5" />
                  Acessar Relatório Completo
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AssessmentUnlockScreen;
