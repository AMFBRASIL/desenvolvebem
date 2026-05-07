import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Search,
  CheckCircle2, 
  AlertCircle,
  FileText,
  Shield,
  Clock,
  Sparkles,
  Loader2,
  Eye,
  Info,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { assessmentApi } from '@/services/api';
import AssessmentFullReport from '@/components/assessment/AssessmentFullReport';

export default function ConsultAssessment() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [assessment, setAssessment] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast.error('Por favor, informe o código da triagem');
      setError('Código é obrigatório');
      return;
    }

    // Validate code format (alphanumeric like TDAH-2026-001 or numeric ID)
    const trimmedCode = code.trim().toUpperCase();
    if (!trimmedCode || trimmedCode.length === 0) {
      toast.error('Por favor, informe o código da triagem');
      setError('Código é obrigatório');
      return;
    }

    // Validate format: either alphanumeric (TDAH-2026-001) or numeric
    const isValidFormat = /^[A-Z0-9-]+$/.test(trimmedCode) || /^\d+$/.test(trimmedCode);
    if (!isValidFormat) {
      toast.error('Código inválido. Use o formato: TDAH-2026-001 ou número');
      setError('Formato de código inválido');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch assessment by code (public endpoint) - accepts both access_code and ID
      const response = await assessmentApi.getByCode(trimmedCode);
      
      if (response.success && response.data) {
        const assessmentData = response.data;
        
        // Validate assessment conditions
        if (assessmentData.status !== 'completed') {
          setError('Esta triagem ainda não foi finalizada. Status: ' + assessmentData.status);
          toast.error('Triagem não finalizada');
          setIsLoading(false);
          return;
        }
        
        if (!assessmentData.is_paid) {
          setError('Esta triagem ainda não foi paga');
          toast.error('Triagem não paga');
          setIsLoading(false);
          return;
        }
        
        if (!assessmentData.paid_at) {
          setError('Data de pagamento não encontrada');
          toast.error('Triagem inválida');
          setIsLoading(false);
          return;
        }
        
        if (!assessmentData.payment_transaction_id) {
          setError('ID de transação não encontrado');
          toast.error('Triagem inválida');
          setIsLoading(false);
          return;
        }
        
        // All validations passed
        setAssessment(assessmentData);
        toast.success('Triagem encontrada!');
      } else {
        setError('Triagem não encontrada. Verifique o código informado');
        toast.error('Triagem não encontrada');
      }
    } catch (error: any) {
      console.error('Error fetching assessment:', error);
      const errorMessage = error?.response?.data?.error || error?.message || 'Erro ao buscar triagem';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCode('');
    setAssessment(null);
    setError(null);
  };

  // If assessment is found, show the report
  if (assessment) {
    // Parse user data
    let userData = { name: '', age: '' };
    if (assessment.user_data) {
      try {
        userData = typeof assessment.user_data === 'string' 
          ? JSON.parse(assessment.user_data) 
          : assessment.user_data;
      } catch (e) {
        console.error('Error parsing user_data:', e);
      }
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
          <div className="container mx-auto px-4 h-16 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleReset}
              className="hover:bg-muted"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-foreground">Consultar Triagem</h1>
              <p className="text-xs text-muted-foreground">Código: {code}</p>
            </div>
          </div>
        </header>

        {/* Assessment Report */}
        <main className="container mx-auto px-4 py-8">
          <AssessmentFullReport
            assessmentId={assessment.id}
            userData={userData}
            answers={assessment.answers || []}
            timeSpent={assessment.time_spent_seconds || 0}
            onRestart={handleReset}
            questions={[]} // Will be fetched by the component if needed
            categories={[]} // Will be fetched by the component if needed
            config={{
              name: 'Triagem',
              fullName: 'Relatório Completo da Triagem',
              id: assessment.assessment_type_id?.toString()
            }}
            gradientClass="from-indigo-500 to-violet-500"
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/" className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-foreground">Consultar Triagem</h1>
            <p className="text-xs text-muted-foreground">Acesse seus relatórios anteriores</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Card className="border-2 border-violet-200 dark:border-violet-800 bg-gradient-to-br from-violet-50/50 to-indigo-50/50 dark:from-violet-950/20 dark:to-indigo-950/20">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                  <Search className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Consultar Triagem</CardTitle>
                  <CardDescription>
                    Digite o código da sua triagem para visualizar o relatório completo
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Você pode encontrar o código da triagem no e-mail de confirmação ou no seu painel de controle.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Informe o Código
              </CardTitle>
              <CardDescription>
                Digite o código numérico da triagem que você deseja consultar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="code" className="text-base font-semibold">
                    Código da Triagem
                  </Label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="Ex: TDAH-2026-001"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase());
                      setError(null);
                    }}
                    className="text-lg h-14 font-mono"
                    disabled={isLoading}
                    autoFocus
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Digite o código no formato: TIPO-ANO-NÚMERO (ex: TDAH-2026-001)
                  </p>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-sm text-destructive"
                    >
                      <AlertCircle className="w-4 h-4" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
                  disabled={isLoading || !code.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Buscando triagem...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Consultar Triagem
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-violet-600" />
                <CardTitle className="text-lg">Como encontrar o código?</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 text-violet-600 flex-shrink-0" />
                  <span>Verifique o e-mail de confirmação enviado após o pagamento</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 text-violet-600 flex-shrink-0" />
                  <span>Acesse seu painel de controle e vá em "Minhas Triagens"</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 text-violet-600 flex-shrink-0" />
                  <span>O código é um número único de identificação</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-violet-600" />
                <CardTitle className="text-lg">Segurança</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Seus dados estão protegidos. Apenas triagens finalizadas e pagas podem ser consultadas através do código.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
