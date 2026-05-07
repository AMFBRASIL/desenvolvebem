import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { 
  Lock,
  Unlock,
  CheckCircle2,
  FileText,
  Brain,
  Target,
  Sparkles,
  Shield,
  Clock,
  User,
  Calendar,
  ArrowRight,
  Copy,
  Check,
  RefreshCw,
  QrCode,
  CreditCard,
  Smartphone,
  AlertCircle,
  Bot,
  Eye
} from "lucide-react";
import { Link } from "react-router-dom";
import { UserData, Answer } from "@/pages/TesteTDAH";

interface TDAHUnlockScreenProps {
  userData: UserData;
  answers: Answer[];
  timeSpent: number;
  isPaid: boolean;
  onUnlock: () => void;
  onAccessReport: () => void;
  onRestart: () => void;
}

type ModalStep = "benefits" | "confirmation" | "pix" | "success";

const TDAHUnlockScreen = ({ 
  userData, 
  answers, 
  timeSpent, 
  isPaid,
  onUnlock, 
  onAccessReport,
  onRestart 
}: TDAHUnlockScreenProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<ModalStep>("benefits");
  const [copied, setCopied] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs}s`;
  };

  // Simulated PIX data
  const pixCode = "00020126580014BR.GOV.BCB.PIX0136a1b2c3d4-e5f6-7890-abcd-ef1234567890520400005303986540529.905802BR5925DESENVOLVEBEM SAUDE LTD6009SAO PAULO62070503***6304ABCD";
  
  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleOpenModal = () => {
    setModalStep("benefits");
    setIsModalOpen(true);
  };

  const handleProceedToConfirmation = () => {
    setModalStep("confirmation");
  };

  const handleProceedToPix = () => {
    setModalStep("pix");
  };

  const handlePaymentComplete = () => {
    setModalStep("success");
    onUnlock();
  };

  const handleCloseAndAccessReport = () => {
    setIsModalOpen(false);
    onAccessReport();
  };

  const benefits = [
    { icon: FileText, text: "Relatório completo em PDF" },
    { icon: Brain, text: "Análise detalhada por categoria" },
    { icon: Target, text: "Recomendações personalizadas" },
    { icon: Sparkles, text: "Gráficos e visualizações" },
  ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="py-12"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10"
            >
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-glow">
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                Teste Concluído!
              </h1>
              <p className="text-muted-foreground">
                Parabéns por completar a triagem de TDAH
              </p>
            </motion.div>

            {/* User Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card border border-border rounded-2xl p-6 mb-6 flex flex-wrap gap-6 justify-center"
            >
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card border border-border rounded-3xl p-8 mb-6 shadow-soft relative overflow-hidden"
            >
              {!isPaid ? (
                <>
                  {/* Blur overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/50 to-card z-10" />
                  
                  {/* Blurred preview content */}
                  <div className="blur-sm select-none pointer-events-none">
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 mb-4">
                        <span className="font-semibold text-amber-700">
                          Indicação ████ de TDAH
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold text-foreground mb-2">
                        Tipo ██████████
                      </h2>
                      <p className="text-muted-foreground">
                        Pontuação: ██ de 72 pontos (██%)
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-blue-100 rounded-xl p-4 h-24"></div>
                      <div className="bg-orange-100 rounded-xl p-4 h-24"></div>
                      <div className="bg-rose-100 rounded-xl p-4 h-24"></div>
                    </div>
                  </div>

                  {/* Lock overlay */}
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mb-4 shadow-lg"
                    >
                      <Lock className="w-8 h-8 text-primary-foreground" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-foreground mb-2">
                      Resultado Bloqueado
                    </h3>
                    <p className="text-muted-foreground text-center max-w-sm mb-6">
                      Seu resultado está pronto! Desbloqueie para ver a análise completa com gráficos e recomendações personalizadas.
                    </p>
                    <Button
                      variant="hero"
                      size="xl"
                      onClick={handleOpenModal}
                      className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500"
                    >
                      <Unlock className="w-5 h-5" />
                      Desbloquear Resultado Agora
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-glow"
                  >
                    <CheckCircle2 className="w-10 h-10 text-primary-foreground" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Pagamento Confirmado!
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Seu relatório completo está disponível. Clique abaixo para acessar.
                  </p>
                  <Button
                    variant="hero"
                    size="xl"
                    onClick={onAccessReport}
                    className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500"
                  >
                    <Eye className="w-5 h-5" />
                    Acessar Relatório Completo
                  </Button>
                </div>
              )}
            </motion.div>

            {/* Benefits preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            >
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.text}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="bg-card border border-border rounded-xl p-4 text-center"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <benefit.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground">{benefit.text}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Secondary actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                variant="outline"
                size="lg"
                onClick={onRestart}
                className="gap-2"
              >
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

            {/* Security Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-10 text-center"
            >
              <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
                <Shield className="w-4 h-4" />
                <span>Pagamento 100% seguro via PIX</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Payment Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          {modalStep === "benefits" && (
            <>
              <DialogHeader className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4">
                  <Unlock className="w-7 h-7 text-white" />
                </div>
                <DialogTitle className="text-2xl">Desbloquear Resultados</DialogTitle>
                <DialogDescription>
                  Acesse seu relatório completo com análise detalhada
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {[
                  { icon: FileText, text: "Relatório completo em PDF para download" },
                  { icon: Brain, text: "Análise detalhada de cada categoria" },
                  { icon: Target, text: "Identificação do tipo de TDAH" },
                  { icon: Sparkles, text: "Recomendações personalizadas" },
                ].map((item, index) => (
                  <motion.div
                    key={item.text}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-foreground">{item.text}</span>
                  </motion.div>
                ))}
              </div>

              <div className="bg-muted/50 rounded-2xl p-4 text-center mb-4">
                <p className="text-sm text-muted-foreground mb-1">Valor do desbloqueio</p>
                <p className="text-3xl font-bold text-foreground">R$ 29,90</p>
                <p className="text-xs text-muted-foreground">Pagamento único via PIX</p>
              </div>

              <Button
                variant="hero"
                size="lg"
                onClick={handleProceedToConfirmation}
                className="w-full gap-2 bg-gradient-to-r from-amber-500 to-orange-500"
              >
                <CreditCard className="w-5 h-5" />
                Pagar Agora
              </Button>
            </>
          )}

          {modalStep === "confirmation" && (
            <>
              <DialogHeader className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-7 h-7 text-white" />
                </div>
                <DialogTitle className="text-2xl">Confirmação de Pagamento</DialogTitle>
                <DialogDescription>
                  Revise os detalhes antes de prosseguir
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="bg-muted/30 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Produto</span>
                    <span className="font-medium text-foreground">Resultado TDAH</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Participante</span>
                    <span className="font-medium text-foreground">{userData.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Questões respondidas</span>
                    <span className="font-medium text-foreground">{answers.length}</span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="font-bold text-xl text-foreground">R$ 29,90</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">
                    Após o pagamento, seu resultado será liberado instantaneamente.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setModalStep("benefits")}
                  className="flex-1"
                >
                  Voltar
                </Button>
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleProceedToPix}
                  className="flex-1 gap-2 bg-gradient-to-r from-amber-500 to-orange-500"
                >
                  <QrCode className="w-5 h-5" />
                  Pagar com PIX
                </Button>
              </div>
            </>
          )}

          {modalStep === "pix" && (
            <>
              <DialogHeader className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mx-auto mb-4">
                  <QrCode className="w-7 h-7 text-white" />
                </div>
                <DialogTitle className="text-2xl">Pagamento PIX</DialogTitle>
                <DialogDescription>
                  Escaneie o QR Code ou copie o código
                </DialogDescription>
              </DialogHeader>

              <div className="py-4">
                {/* QR Code placeholder - in production this would be a real QR code */}
                <div className="bg-white border-2 border-border rounded-2xl p-6 mx-auto w-fit mb-4">
                  <div className="w-48 h-48 bg-gradient-to-br from-gray-900 to-gray-700 rounded-xl flex items-center justify-center relative">
                    {/* Simulated QR code pattern */}
                    <div className="absolute inset-4 grid grid-cols-8 gap-1">
                      {Array.from({ length: 64 }).map((_, i) => (
                        <div
                          key={i}
                          className={`rounded-sm ${
                            Math.random() > 0.4 ? "bg-white" : "bg-transparent"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-white p-2 rounded-lg">
                        <Smartphone className="w-6 h-6 text-gray-900" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-center mb-4">
                  <p className="text-2xl font-bold text-foreground">R$ 29,90</p>
                  <p className="text-sm text-muted-foreground">Desenvolvebem Saúde LTDA</p>
                </div>

                {/* PIX Code */}
                <div className="bg-muted/30 rounded-xl p-4 mb-4">
                  <p className="text-xs text-muted-foreground mb-2 text-center">Código PIX Copia e Cola</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pixCode}
                      readOnly
                      className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-xs font-mono truncate"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyPix}
                      className="gap-1 flex-shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl mb-4">
                  <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-800">
                    O código PIX expira em <strong>30 minutos</strong>. Após o pagamento, aguarde alguns segundos para a confirmação.
                  </p>
                </div>

                <Button
                  variant="hero"
                  size="lg"
                  onClick={handlePaymentComplete}
                  className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-teal-600"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Já Realizei o Pagamento
                </Button>

                <button
                  onClick={() => setModalStep("confirmation")}
                  className="w-full text-sm text-muted-foreground hover:text-foreground mt-3 transition-colors"
                >
                  ← Voltar para confirmação
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TDAHUnlockScreen;
