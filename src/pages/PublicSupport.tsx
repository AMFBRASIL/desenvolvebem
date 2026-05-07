import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  Users,
  Heart
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { supportApi } from '@/services/api';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

export default function PublicSupport() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await supportApi.sendPublicContact({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      });

      if (response.success) {
        toast.success('Mensagem enviada com sucesso! Entraremos em contato em breve.');
        setFormData({
          name: '',
          email: '',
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

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": "Central de Suporte - DesenvolveBem",
    "description": "Entre em contato com nossa equipe de suporte. Tire suas dúvidas sobre nossas triagens, relatórios e como podemos ajudar no desenvolvimento do seu filho.",
    "url": "https://desenvolvebem.com.br/suporte",
    "mainEntity": {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "As triagens são confiáveis?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Nossas triagens são baseadas em protocolos científicos validados. No entanto, elas são ferramentas de apoio e não substituem avaliações profissionais. Sempre recomendamos buscar orientação de profissionais qualificados."
          }
        },
        {
          "@type": "Question",
          "name": "Posso usar os resultados para diagnóstico?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Não. Os resultados das triagens são indicativos e servem como ponto de partida. Apenas profissionais qualificados podem realizar diagnósticos formais."
          }
        },
        {
          "@type": "Question",
          "name": "O que fazer após receber os resultados?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Recomendamos compartilhar os resultados com um profissional de saúde qualificado (médico, psicólogo, neuropsicólogo) para uma avaliação completa e adequada."
          }
        },
        {
          "@type": "Question",
          "name": "Os dados são confidenciais?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Sim. Todos os dados são protegidos com criptografia e seguimos rigorosamente a LGPD (Lei Geral de Proteção de Dados). Seus dados são confidenciais e seguros."
          }
        }
      ]
    }
  };

  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "DesenvolveBem",
    "url": "https://desenvolvebem.com.br",
    "logo": "https://desenvolvebem.com.br/logo.png",
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Suporte",
      "email": "contato@desenvolvebem.com.br",
      "availableLanguage": "Portuguese"
    }
  };

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Início",
        "item": "https://desenvolvebem.com.br/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Suporte",
        "item": "https://desenvolvebem.com.br/suporte"
      }
    ]
  };

  return (
    <>
      <SEO
        title="Central de Suporte - DesenvolveBem"
        description="Entre em contato com nossa equipe de suporte. Tire suas dúvidas sobre nossas triagens científicas, relatórios detalhados e como podemos ajudar no desenvolvimento do seu filho. Resposta em até 48 horas úteis."
        keywords="suporte DesenvolveBem, contato, dúvidas triagem, ajuda desenvolvimento infantil, FAQ, perguntas frequentes, suporte técnico, atendimento, contato DesenvolveBem"
        canonicalUrl="https://desenvolvebem.com.br/suporte"
        ogImage="https://desenvolvebem.com.br/og-image-support.png"
        structuredData={[structuredData, organizationData, breadcrumbData]}
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6">
            <Heart className="w-5 h-5 text-primary" />
            <span className="text-primary font-medium">
              Estamos aqui para ajudar
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Central de <span className="text-gradient-primary">Suporte</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tire suas dúvidas sobre nossas triagens, relatórios e como podemos ajudar no desenvolvimento do seu filho
          </p>
        </motion.div>

        {/* Important Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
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

        <div className="grid lg:grid-cols-3 gap-8">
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
          className="mt-8"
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

      <Footer />
    </div>
    </>
  );
}
