import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { 
  Brain, 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Building2, 
  Stethoscope, 
  GraduationCap, 
  Users, 
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Shield,
  Award,
  Zap,
  BarChart3,
  FileText,
  Gamepad2,
  Clock,
  Globe,
  TrendingUp,
  Heart,
  Star
} from "lucide-react";

type UserType = "professional" | "parent" | "school" | null;

// Map user type to role_id
const roleIdMap: Record<NonNullable<UserType>, number> = {
  professional: 2,
  parent: 3,
  school: 4,
};

const userTypeInfo = {
  professional: {
    icon: Stethoscope,
    title: "Profissional de Saúde",
    subtitle: "Psicólogos, Neuropsicólogos, Fonoaudiólogos",
    color: "from-teal-500 to-cyan-500",
    benefits: [
      "Acesso a todas as avaliações clínicas",
      "Gestão completa de pacientes",
      "Relatórios profissionais detalhados",
      "Jogos terapêuticos exclusivos",
      "Painel de produtividade e KPIs"
    ]
  },
  parent: {
    icon: Users,
    title: "Responsável / Família",
    subtitle: "Pais, mães e cuidadores",
    color: "from-orange-400 to-amber-500",
    benefits: [
      "Triagem inicial gratuita",
      "Acompanhamento do desenvolvimento",
      "Relatórios simplificados",
      "Orientações personalizadas",
      "Suporte contínuo"
    ]
  },
  school: {
    icon: GraduationCap,
    title: "Instituição de Ensino",
    subtitle: "Escolas, creches e centros educacionais",
    color: "from-violet-500 to-purple-500",
    benefits: [
      "Triagem em larga escala",
      "Dashboard institucional",
      "Relatórios por turma/série",
      "Encaminhamento facilitado",
      "Integração com profissionais"
    ]
  }
};

export default function Auth() {
  const { login, register, isLoading, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState<UserType>(null);
  const [activeTab, setActiveTab] = useState("login");
  
  // Redirect if already logged in
  useEffect(() => {
    // Wait for auth check to complete before redirecting
    if (!isLoading && isAuthenticated && user) {
      // Check if there's a redirect path from location state (when redirected from protected route)
      const from = (location.state as any)?.from?.pathname;
      
      if (from && from !== '/auth') {
        // Redirect back to the original route
        navigate(from, { replace: true });
      } else {
        // Otherwise, determine the correct dashboard based on user role
        switch (user.role) {
          case 'admin':
            navigate('/dashboard');
            break;
          case 'professional':
            navigate('/profissional/dashboard');
            break;
          case 'parent':
            navigate('/responsaveis/dashboard');
            break;
          case 'school':
            navigate('/escolas/dashboard');
            break;
          default:
            navigate('/dashboard');
        }
      }
    }
  }, [isLoading, isAuthenticated, user, navigate, location]);
  
  // Login form state
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  
  // Register form state
  const [registerData, setRegisterData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    crp: "",
    institution: "",
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginData.email || !loginData.password) {
      toast.error("Preencha todos os campos");
      return;
    }
    
    try {
      // Get redirect path from location state (when redirected from protected route)
      const from = (location.state as any)?.from?.pathname;
      await login(loginData.email, loginData.password, from);
    } catch (error: any) {
      // Error is already handled in AuthContext
      console.error("Login error:", error);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUserType) {
      toast.error("Selecione um tipo de conta");
      return;
    }
    
    if (!registerData.name || !registerData.email || !registerData.password) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    
    if (registerData.password.length < 8) {
      toast.error("A senha deve ter no mínimo 8 caracteres");
      return;
    }
    
    try {
      const roleId = roleIdMap[selectedUserType];
      // Get redirect path from location state (when redirected from protected route)
      const from = (location.state as any)?.from?.pathname;
      await register({
        email: registerData.email,
        password: registerData.password,
        name: registerData.name,
        phone: registerData.phone || undefined,
        role_id: roleId,
      }, from);
      
      // Note: Additional fields like CRP and Institution could be saved later
      // via profile update endpoint
    } catch (error: any) {
      // Error is already handled in AuthContext
      console.error("Register error:", error);
    }
  };

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background flex">
      {/* Left Panel - Branding & Information */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] bg-gradient-to-br from-primary via-primary/90 to-teal-600 p-8 xl:p-12 flex-col justify-between relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
        </div>

        {/* Content - No Scroll */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Header */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">DesenvolveBem</span>
            </Link>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-2xl xl:text-3xl font-bold text-white mb-3 leading-tight">
                Transformando o futuro do <span className="text-teal-200">desenvolvimento infantil</span>
              </h1>
              <p className="text-xs text-white/80 max-w-md mb-3 leading-tight">
                Plataforma líder em triagens e avaliações neurodesenvolvimentais. Conectamos famílias, profissionais e escolas para um cuidado integral.
              </p>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div 
            className="grid grid-cols-3 gap-3 mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {[
              { value: "50k+", label: "Avaliações", icon: FileText },
              { value: "2.5k+", label: "Profissionais", icon: Users },
              { value: "98%", label: "Satisfação", icon: Star },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-2 border border-white/20 text-center">
                  <Icon className="w-3.5 h-3.5 text-white/80 mx-auto mb-1" />
                  <div className="text-lg font-bold text-white mb-0.5">{stat.value}</div>
                  <div className="text-[10px] text-white/60">{stat.label}</div>
                </div>
              );
            })}
          </motion.div>

          {/* Key Features - Compact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-4"
          >
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5" />
              Recursos Principais
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: Brain, text: "IA Avançada" },
                { icon: BarChart3, text: "Dashboard" },
                { icon: Gamepad2, text: "Jogos" },
                { icon: Shield, text: "Seguro" },
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-2 border border-white/20 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="text-white font-medium text-xs">{feature.text}</div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Security Badge - Compact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-3"
          >
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/20">
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-white" />
                <span className="text-white font-semibold text-xs">100% Seguro - LGPD</span>
              </div>
            </div>
          </motion.div>

          {/* Testimonial - Compact */}
          <motion.div 
            className="bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-1 mb-1.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-2.5 h-2.5 text-yellow-300 fill-yellow-300" />
              ))}
            </div>
            <p className="text-white/90 italic mb-2 text-[10px] leading-tight">
              "A plataforma revolucionou nossa forma de identificar e apoiar crianças com necessidades especiais."
            </p>
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <Stethoscope className="w-3 h-3 text-white" />
              </div>
              <div>
                <div className="text-white font-medium text-[10px]">Dra. Ana Beatriz</div>
                <div className="text-white/60 text-[9px]">Neuropsicóloga - SP</div>
              </div>
            </div>
          </motion.div>

          {/* Trust Indicators - Footer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-auto pt-4"
          >
            <div className="flex items-center justify-center gap-4 text-white/60 text-xs">
              <div className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Certificado</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                <span>LGPD</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="w-3 h-3" />
                <span>ISO 27001</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Auth Forms */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">DesenvolveBem</span>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "register" && selectedUserType === null ? (
              /* User Type Selection */
              <motion.div
                key="user-type"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-foreground mb-2">Criar sua conta</h2>
                  <p className="text-muted-foreground">Selecione o tipo de conta que deseja criar</p>
                </div>

                <div className="space-y-4 mb-6">
                  {(Object.keys(userTypeInfo) as UserType[]).filter(Boolean).map((type) => {
                    const info = userTypeInfo[type!];
                    const Icon = info.icon;
                    return (
                      <motion.button
                        key={type}
                        onClick={() => setSelectedUserType(type)}
                        className="w-full p-4 rounded-xl border-2 border-border hover:border-primary/50 bg-card hover:bg-accent/50 transition-all text-left group"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center flex-shrink-0`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                              {info.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">{info.subtitle}</p>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    Já tem uma conta?{" "}
                    <button 
                      onClick={() => setActiveTab("login")}
                      className="text-primary hover:underline font-medium"
                    >
                      Fazer login
                    </button>
                  </p>
                </div>
              </motion.div>
            ) : (
              /* Login / Register Form */
              <motion.div
                key="auth-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {selectedUserType && activeTab === "register" && (
                  <button
                    onClick={() => setSelectedUserType(null)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar para seleção
                  </button>
                )}

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-8">
                    <TabsTrigger value="login" className="text-sm font-medium">
                      Entrar
                    </TabsTrigger>
                    <TabsTrigger value="register" className="text-sm font-medium">
                      Cadastrar
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <Card className="border-0 shadow-none bg-transparent">
                      <CardHeader className="px-0 pt-0">
                        <CardTitle className="text-2xl">Bem-vindo de volta!</CardTitle>
                        <CardDescription>
                          Entre com suas credenciais para acessar a plataforma
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-0 space-y-4">
                        <form onSubmit={handleLoginSubmit} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="email">E-mail</Label>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input 
                                id="email" 
                                type="email" 
                                placeholder="seu@email.com"
                                className="pl-10"
                                value={loginData.email}
                                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                required
                                disabled={isLoading}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label htmlFor="password">Senha</Label>
                              <button 
                                type="button"
                                className="text-xs text-primary hover:underline"
                                onClick={() => toast.info("Funcionalidade em desenvolvimento")}
                              >
                                Esqueceu a senha?
                              </button>
                            </div>
                            <div className="relative">
                              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input 
                                id="password" 
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                className="pl-10 pr-10"
                                value={loginData.password}
                                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                required
                                disabled={isLoading}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                disabled={isLoading}
                              >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          <Button 
                            type="submit" 
                            className="w-full" 
                            size="lg" 
                            variant="hero"
                            disabled={isLoading}
                          >
                            {isLoading ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Entrando...
                              </>
                            ) : (
                              "Entrar na Plataforma"
                            )}
                          </Button>
                        </form>

                        <div className="relative my-6">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-border" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                              ou continue com
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <Button variant="outline" type="button" className="w-full">
                            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Google
                          </Button>
                          <Button variant="outline" type="button" className="w-full">
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
                            </svg>
                            Apple
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="register">
                    {selectedUserType && (
                      <Card className="border-0 shadow-none bg-transparent">
                        <CardHeader className="px-0 pt-0">
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${userTypeInfo[selectedUserType].color} flex items-center justify-center`}>
                              {(() => {
                                const Icon = userTypeInfo[selectedUserType].icon;
                                return <Icon className="w-5 h-5 text-white" />;
                              })()}
                            </div>
                            <div>
                              <CardTitle className="text-xl">{userTypeInfo[selectedUserType].title}</CardTitle>
                              <CardDescription className="text-xs">
                                {userTypeInfo[selectedUserType].subtitle}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="px-0 space-y-4">
                          {/* Benefits */}
                          <div className="bg-accent/50 rounded-xl p-4 mb-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Sparkles className="w-4 h-4 text-primary" />
                              <span className="text-sm font-medium">Benefícios inclusos:</span>
                            </div>
                            <ul className="space-y-2">
                              {userTypeInfo[selectedUserType].benefits.slice(0, 3).map((benefit, index) => (
                                <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                                  {benefit}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <form onSubmit={handleRegisterSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <Label htmlFor="name">Nome completo *</Label>
                                <div className="relative">
                                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input 
                                    id="name" 
                                    placeholder="Seu nome"
                                    className="pl-10"
                                    value={registerData.name}
                                    onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                                    required
                                    disabled={isLoading}
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="phone">Telefone</Label>
                                <div className="relative">
                                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input 
                                    id="phone" 
                                    placeholder="(00) 00000-0000"
                                    className="pl-10"
                                    value={registerData.phone}
                                    onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                                    disabled={isLoading}
                                  />
                                </div>
                              </div>
                            </div>

                            {selectedUserType === "professional" && (
                              <div className="space-y-2">
                                <Label htmlFor="crp">CRP / Registro Profissional</Label>
                                <div className="relative">
                                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input 
                                    id="crp" 
                                    placeholder="Ex: CRP 06/123456"
                                    className="pl-10"
                                    value={registerData.crp}
                                    onChange={(e) => setRegisterData({ ...registerData, crp: e.target.value })}
                                    disabled={isLoading}
                                  />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Você poderá atualizar esta informação depois
                                </p>
                              </div>
                            )}

                            {selectedUserType === "school" && (
                              <div className="space-y-2">
                                <Label htmlFor="institution">Nome da Instituição</Label>
                                <div className="relative">
                                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input 
                                    id="institution" 
                                    placeholder="Nome da escola ou creche"
                                    className="pl-10"
                                    value={registerData.institution}
                                    onChange={(e) => setRegisterData({ ...registerData, institution: e.target.value })}
                                    disabled={isLoading}
                                  />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Você poderá atualizar esta informação depois
                                </p>
                              </div>
                            )}

                            <div className="space-y-2">
                              <Label htmlFor="register-email">E-mail *</Label>
                              <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input 
                                  id="register-email" 
                                  type="email" 
                                  placeholder="seu@email.com"
                                  className="pl-10"
                                  value={registerData.email}
                                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                                  required
                                  disabled={isLoading}
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="register-password">Senha *</Label>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input 
                                  id="register-password" 
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Mínimo 8 caracteres"
                                  className="pl-10 pr-10"
                                  value={registerData.password}
                                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                                  required
                                  minLength={8}
                                  disabled={isLoading}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                  disabled={isLoading}
                                >
                                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Mínimo 8 caracteres
                              </p>
                            </div>

                            <Button 
                              type="submit" 
                              className="w-full" 
                              size="lg" 
                              variant="hero"
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Criando conta...
                                </>
                              ) : (
                                "Criar Conta Gratuita"
                              )}
                            </Button>

                            <p className="text-xs text-center text-muted-foreground">
                              Ao criar sua conta, você concorda com nossos{" "}
                              <a href="#" className="text-primary hover:underline">Termos de Uso</a>
                              {" "}e{" "}
                              <a href="#" className="text-primary hover:underline">Política de Privacidade</a>
                            </p>
                          </form>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
