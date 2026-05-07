import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { 
  ArrowLeft, 
  HelpCircle, 
  Mail, 
  MessageSquare,
  BookOpen,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Send,
  Loader2,
  Info,
  FileText,
  Brain,
  Users
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { supportApi } from '@/services/api';

export default function Support() {
  const { user } = useAuth();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });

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
    
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await supportApi.sendContact({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      });

      if (response.success) {
        toast.success('Mensagem enviada com sucesso! Entraremos em contato em breve.');
        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          subject: '',
          message: '',
        });
      }
    } catch (error: any) {
      console.error('Error sending support message:', error);
      toast.error(error?.response?.data?.error || 'Erro ao enviar mensagem. Tente novamente.');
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
            <h1 className="font-bold text-foreground">Central de Suporte</h1>
            <p className="text-xs text-muted-foreground">Tire suas dúvidas e entre em contato</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Important Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground mb-2 text-lg">⚠️ Importante: Sobre Nossas Triagens</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                    A <strong>DesenvolveBem</strong> <strong>NÃO é uma plataforma médica</strong> e nossas triagens 
                    <strong> NÃO substituem</strong> avaliações profissionais realizadas por médicos, psicólogos, 
                    neuropsicólogos ou outros profissionais de saúde qualificados.
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Nossas triagens são <strong>ferramentas de apoio</strong> baseadas em protocolos científicos 
                    validados e literatura especializada. Elas servem como um <strong>ponto de partida</strong> para 
                    identificar possíveis sinais e orientar sobre a necessidade de buscar avaliação profissional adequada.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* What We Do */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-0 shadow-soft">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>O que fazemos</CardTitle>
                      <CardDescription>Entenda como funcionam nossas triagens</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Triagens Baseadas em Evidências</h4>
                        <p className="text-sm text-muted-foreground">
                          Nossas avaliações são desenvolvidas com base em protocolos científicos validados, 
                          referências do DSM-5 (Manual Diagnóstico e Estatístico de Transtornos Mentais) e 
                          literatura especializada em desenvolvimento infantil.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Análise por Inteligência Artificial</h4>
                        <p className="text-sm text-muted-foreground">
                          Utilizamos tecnologia de IA para analisar as respostas e gerar relatórios detalhados 
                          com insights e recomendações baseadas em evidências científicas.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Ferramenta de Apoio</h4>
                        <p className="text-sm text-muted-foreground">
                          Nossas triagens servem como uma ferramenta de apoio para pais, responsáveis e 
                          profissionais, ajudando a identificar sinais que podem indicar a necessidade de 
                          avaliação profissional especializada.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* What We Don't Do */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-0 shadow-soft">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                    </div>
                    <div>
                      <CardTitle>O que NÃO fazemos</CardTitle>
                      <CardDescription>Limitações importantes</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Não Fazemos Diagnósticos</h4>
                        <p className="text-sm text-muted-foreground">
                          Nossas triagens <strong>NÃO fornecem diagnósticos médicos ou psicológicos</strong>. 
                          Apenas profissionais qualificados podem realizar diagnósticos formais.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Não Substituímos Avaliações Profissionais</h4>
                        <p className="text-sm text-muted-foreground">
                          Nossas triagens <strong>NÃO substituem</strong> avaliações realizadas por médicos, 
                          psicólogos, neuropsicólogos, fonoaudiólogos ou outros profissionais de saúde.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">Não Fornecemos Tratamentos</h4>
                        <p className="text-sm text-muted-foreground">
                          Não oferecemos prescrições, tratamentos ou intervenções terapêuticas. 
                          Recomendamos sempre buscar orientação profissional adequada.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* How It Works */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-0 shadow-soft">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Como Funciona</CardTitle>
                      <CardDescription>Baseado em literatura científica</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Nossas triagens são desenvolvidas com base em:
                    </p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span><strong>DSM-5</strong> - Manual Diagnóstico e Estatístico de Transtornos Mentais (5ª edição)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span><strong>CID-11</strong> - Classificação Internacional de Doenças (11ª revisão)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span><strong>Literatura científica</strong> - Artigos e pesquisas publicadas em revistas especializadas</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span><strong>Protocolos validados</strong> - Instrumentos de avaliação reconhecidos pela comunidade científica</span>
                      </li>
                    </ul>
                    <div className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/10">
                      <p className="text-sm text-foreground">
                        <strong>Lembre-se:</strong> Os resultados das triagens são indicativos e devem ser interpretados 
                        por profissionais qualificados. Sempre consulte um médico ou psicólogo para uma avaliação completa.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* FAQ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-0 shadow-soft">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <HelpCircle className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Perguntas Frequentes</CardTitle>
                      <CardDescription>Dúvidas comuns sobre as triagens</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">As triagens são confiáveis?</h4>
                      <p className="text-sm text-muted-foreground">
                        Nossas triagens são baseadas em protocolos científicos validados. No entanto, 
                        elas são ferramentas de apoio e não substituem avaliações profissionais. 
                        Sempre recomendamos buscar orientação de profissionais qualificados.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Posso usar os resultados para diagnóstico?</h4>
                      <p className="text-sm text-muted-foreground">
                        <strong>Não.</strong> Os resultados das triagens são indicativos e servem como 
                        ponto de partida. Apenas profissionais qualificados podem realizar diagnósticos formais.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">O que fazer após receber os resultados?</h4>
                      <p className="text-sm text-muted-foreground">
                        Recomendamos compartilhar os resultados com um profissional de saúde qualificado 
                        (médico, psicólogo, neuropsicólogo) para uma avaliação completa e adequada.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Os dados são confidenciais?</h4>
                      <p className="text-sm text-muted-foreground">
                        <strong>Sim.</strong> Todos os dados são protegidos com criptografia e seguimos 
                        rigorosamente a LGPD (Lei Geral de Proteção de Dados). Seus dados são confidenciais e seguros.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="border-0 shadow-soft sticky top-24">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Entre em Contato</CardTitle>
                    <CardDescription>Envie sua dúvida ou solicitação</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo *</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Seu nome"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Assunto *</Label>
                    <Input
                      id="subject"
                      type="text"
                      placeholder="Ex: Dúvida sobre triagem TDAH"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Mensagem *</Label>
                    <Textarea
                      id="message"
                      placeholder="Descreva sua dúvida ou solicitação..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      disabled={isSubmitting}
                      rows={6}
                      className="resize-none"
                    />
                  </div>

                  <div className="bg-muted/50 rounded-xl p-4 flex items-start gap-3">
                    <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-muted-foreground">
                      Responderemos sua mensagem em até <strong>48 horas úteis</strong>. 
                      Para questões urgentes, recomendamos buscar orientação profissional imediata.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    variant="hero"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Enviar Mensagem
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Additional Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6"
        >
          <Card className="border-0 shadow-soft bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground mb-2">Precisa de Ajuda Profissional?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Se você identificou sinais preocupantes ou precisa de uma avaliação completa, 
                    recomendamos buscar profissionais qualificados:
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-card rounded-lg border border-border">
                      <h4 className="font-semibold text-sm text-foreground mb-1">Médicos</h4>
                      <p className="text-xs text-muted-foreground">Pediatras, Neurologistas, Psiquiatras</p>
                    </div>
                    <div className="p-3 bg-card rounded-lg border border-border">
                      <h4 className="font-semibold text-sm text-foreground mb-1">Psicólogos</h4>
                      <p className="text-xs text-muted-foreground">Psicólogos Clínicos, Neuropsicólogos</p>
                    </div>
                    <div className="p-3 bg-card rounded-lg border border-border">
                      <h4 className="font-semibold text-sm text-foreground mb-1">Fonoaudiólogos</h4>
                      <p className="text-xs text-muted-foreground">Especialistas em Linguagem e Fala</p>
                    </div>
                    <div className="p-3 bg-card rounded-lg border border-border">
                      <h4 className="font-semibold text-sm text-foreground mb-1">Terapeutas</h4>
                      <p className="text-xs text-muted-foreground">Terapeutas Ocupacionais, Fisioterapeutas</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
