import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain, Clock, Shield, CheckCircle2, Sparkles, Target, AlertTriangle, Info, ArrowRight } from "lucide-react";
import { UserData } from "@/types/assessment";

interface AssessmentStartScreenProps {
  onStart: (data: UserData) => void;
  config: {
    name: string;
    fullName: string;
    description: string;
    shortDescription: string;
    ageRange: { min: number; max: number };
    duration: string;
    features: { title: string; description: string }[];
  };
  questionsCount: number;
  gradientClass: string;
  initialData?: UserData;
  isLoadingData?: boolean;
}

const AssessmentStartScreen = ({ onStart, config, questionsCount, gradientClass, initialData, isLoadingData = false }: AssessmentStartScreenProps) => {
  const [name, setName] = useState(initialData?.name || "");
  const [age, setAge] = useState(initialData?.age || "");
  const [errors, setErrors] = useState<{ name?: string; age?: string }>({});

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setAge(initialData.age || "");
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; age?: string } = {};

    if (!name.trim()) {
      newErrors.name = "Por favor, informe o nome";
    }
    if (!age.trim()) {
      newErrors.age = "Por favor, informe a idade";
    } else if (parseInt(age) < config.ageRange.min || parseInt(age) > config.ageRange.max) {
      newErrors.age = `Idade deve estar entre ${config.ageRange.min} e ${config.ageRange.max} anos`;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onStart({ name: name.trim(), age: age.trim() });
  };

  const iconMap: Record<string, typeof Brain> = {
    "Baseado no DSM-5": Brain,
    "3 Tipos de TDAH": Target,
    "3 Áreas Avaliadas": Target,
    "3 Tipos de Ansiedade": Target,
    "Avaliação Completa": Target,
    "Análise Inteligente": Sparkles,
    "100% Confidencial": Shield,
    "Baseado em Pesquisas": Brain,
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className={`inline-flex items-center gap-2 bg-gradient-to-r ${gradientClass} bg-opacity-10 px-4 py-2 rounded-full mb-6`}>
                <Brain className="w-5 h-5 text-white" />
                <span className="text-sm font-semibold text-white">
                  {config.shortDescription}
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                Avalie sinais de{" "}
                <span className={`text-transparent bg-clip-text bg-gradient-to-r ${gradientClass}`}>
                  {config.name}
                </span>
              </h1>

              <p className="text-lg text-muted-foreground mb-8">
                {config.description}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {config.features.map((feature, index) => {
                  const Icon = iconMap[feature.title] || Sparkles;
                  return (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className="flex items-start gap-3 p-4 bg-card rounded-xl border border-border"
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradientClass} bg-opacity-20 flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-sm">
                          {feature.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {feature.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{config.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{questionsCount} questões</span>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="bg-card border border-border rounded-3xl p-8 shadow-soft">
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradientClass} flex items-center justify-center mx-auto mb-4 shadow-glow`}>
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">
                    Informações do Avaliado
                  </h2>
                  <p className="text-muted-foreground text-sm mt-2">
                    {initialData ? 'Dados carregados automaticamente. Você pode editar se necessário.' : 'Por favor, informe os dados antes de iniciar o teste'}
                  </p>
                </div>

                {isLoadingData && (
                  <div className="mb-4 p-3 bg-primary/10 rounded-lg text-center text-sm text-primary">
                    Carregando dados da criança...
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">
                      Nome Completo <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Digite o nome"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      className={`h-12 ${errors.name ? "border-destructive" : ""}`}
                    />
                    {errors.name && (
                      <p className="text-destructive text-sm flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age" className="text-sm font-medium">
                      Idade <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Digite a idade"
                      value={age}
                      onChange={(e) => {
                        setAge(e.target.value);
                        if (errors.age) setErrors({ ...errors, age: undefined });
                      }}
                      min={config.ageRange.min}
                      max={config.ageRange.max}
                      className={`h-12 ${errors.age ? "border-destructive" : ""}`}
                    />
                    {errors.age && (
                      <p className="text-destructive text-sm flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {errors.age}
                      </p>
                    )}
                  </div>

                  <div className="bg-muted/50 rounded-xl p-4 flex items-start gap-3">
                    <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Por que precisamos dessas informações?</strong>
                      <p className="mt-1">
                        O nome e idade nos ajudam a personalizar os resultados do teste 
                        e fornecer recomendações mais precisas baseadas na faixa etária.
                      </p>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="hero"
                    size="xl"
                    className={`w-full bg-gradient-to-r ${gradientClass}`}
                  >
                    Iniciar Teste
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </form>

                <p className="text-center text-xs text-muted-foreground mt-6">
                  Ao iniciar, você concorda com nossos{" "}
                  <a href="#" className="text-primary hover:underline">
                    Termos de Uso
                  </a>{" "}
                  e{" "}
                  <a href="#" className="text-primary hover:underline">
                    Política de Privacidade
                  </a>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AssessmentStartScreen;
