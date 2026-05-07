import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Link2, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  ClipboardList,
  Shield,
  Clock,
  Sparkles,
  ArrowRight,
  Info,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { assessmentApi } from '@/services/api';

export default function LinkAssessment() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLinked, setIsLinked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Determinar a rota de retorno baseada na URL atual ou role do usuário
  const getBackRoute = () => {
    if (location.pathname.includes('/responsaveis')) {
      return '/responsaveis/dashboard';
    }
    if (location.pathname.includes('/profissional')) {
      return '/profissional/dashboard';
    }
    if (location.pathname.includes('/escolas')) {
      return '/escolas/dashboard';
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast.error('Por favor, informe o código do relatório/triagem');
      setError('Código é obrigatório');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      // Chamar API para vincular a triagem
      const response = await assessmentApi.linkByCode(code.trim().toUpperCase());
      
      if (response.success) {
        setIsLinked(true);
        toast.success(response.message || 'Relatório/Triagem vinculado com sucesso!');
        
        // Redirecionar após 2 segundos
        setTimeout(() => {
          const routePrefix = location.pathname.includes('/responsaveis') ? '/responsaveis' :
                             location.pathname.includes('/profissional') ? '/profissional' :
                             location.pathname.includes('/escolas') ? '/escolas' : '/dashboard';
          navigate(`${routePrefix}/triagens`);
        }, 2000);
      } else {
        const errorMessage = response.error || 'Erro ao vincular triagem';
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (error: any) {
      console.error('Error linking assessment:', error);
      const errorMessage = error?.response?.data?.error || error?.message || 'Erro ao vincular triagem. Tente novamente.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to={getBackRoute()} className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-foreground">Vincular Relatório/Triagem</h1>
            <p className="text-xs text-muted-foreground">Acesse seus relatórios anteriores</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Informative Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Info className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-foreground mb-2">
                    Recupere seus relatórios anteriores
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Se você já realizou uma triagem ou adquiriu um relatório anteriormente e possui o código de acesso, 
                    você pode vinculá-lo à sua conta atual para ter acesso permanente aos seus resultados e histórico.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-background/50 px-3 py-1.5 rounded-lg">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      Acesso permanente
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-background/50 px-3 py-1.5 rounded-lg">
                      <Shield className="w-4 h-4 text-primary" />
                      Seguro e confidencial
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-background/50 px-3 py-1.5 rounded-lg">
                      <Clock className="w-4 h-4 text-secondary" />
                      Histórico completo
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Success State */}
        {isLinked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6"
          >
            <Card className="bg-success/10 border-success/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-success" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-foreground mb-1">Relatório vinculado com sucesso!</h3>
                    <p className="text-sm text-muted-foreground">
                      Redirecionando para seus relatórios...
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Main Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Link2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Informe o código do relatório/triagem</CardTitle>
                  <CardDescription>
                    Digite o código que você recebeu após realizar a triagem ou comprar o relatório
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="code" className="text-base font-semibold">
                    Código do Relatório/Triagem *
                  </Label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="Ex: ABC123-XYZ789"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="text-lg font-mono h-14"
                    disabled={isLoading || isLinked}
                    required
                  />
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    O código geralmente está no e-mail de confirmação ou no comprovante de pagamento
                  </p>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-semibold" 
                  variant="hero"
                  disabled={isLoading || isLinked || !code.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Verificando código...
                    </>
                  ) : isLinked ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Vinculado com sucesso!
                    </>
                  ) : (
                    <>
                      <Link2 className="w-5 h-5 mr-2" />
                      Vincular Relatório/Triagem
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-6"
        >
          <Card className="bg-muted/30 border-0">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Como funciona?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold text-primary">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Você realizou uma triagem anteriormente</h4>
                    <p className="text-sm text-muted-foreground">
                      Se você já fez uma triagem ou comprou um relatório em algum momento, você recebeu um código único de acesso.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold text-primary">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Localize o código</h4>
                    <p className="text-sm text-muted-foreground">
                      O código pode estar no e-mail de confirmação, no comprovante de pagamento ou na plataforma onde você realizou a triagem.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold text-primary">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Vincule à sua conta</h4>
                    <p className="text-sm text-muted-foreground">
                      Digite o código acima e clique em vincular. Seu relatório/triagem será vinculado permanentemente à sua conta atual.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-bold text-primary">4</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Acesse quando quiser</h4>
                    <p className="text-sm text-muted-foreground">
                      Após vincular, você poderá acessar seus relatórios e triagens a qualquer momento na seção "Minhas Triagens" do seu dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Help Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-6"
        >
          <Card className="bg-secondary/10 border-secondary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-secondary mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Não encontrou o código?</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Entre em contato com nosso suporte através do e-mail ou chat. Nossa equipe pode ajudar você a recuperar o acesso aos seus relatórios anteriores.
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/responsaveis/dashboard">
                      Entrar em contato com suporte
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
