import { motion } from "framer-motion";
import { ClipboardList, BarChart3, Target, CheckCircle2 } from "lucide-react";

const HowItWorksSection = () => {
  const steps = [
    {
      icon: ClipboardList,
      step: "01",
      title: "Responda algumas perguntas",
      description: "Questionário simples sobre comportamentos observados no dia a dia",
      time: "5-10 minutos",
      color: "primary",
    },
    {
      icon: BarChart3,
      step: "02",
      title: "Receba um relatório personalizado",
      description: "Análise baseada em critérios científicos reconhecidos internacionalmente",
      time: "Imediato",
      color: "secondary",
    },
    {
      icon: Target,
      step: "03",
      title: "Entenda se precisa de um especialista",
      description: "Orientações claras sobre como proceder com profissionais de saúde",
      time: "Sempre disponível",
      color: "primary",
    },
  ];

  return (
    <section id="como-funciona" className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            Como Funciona
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4">
            Um processo simples e científico
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Baseado no conceito internacional DSM-5 com Inteligência Artificial para você ter clareza sobre o desenvolvimento do seu filho
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-border" />
              )}

              <div className="bg-gradient-card rounded-2xl p-8 shadow-soft hover:shadow-medium transition-shadow border border-border/50 relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    step.color === "primary" ? "bg-primary/10" : "bg-secondary/10"
                  }`}>
                    <step.icon className={`w-7 h-7 ${
                      step.color === "primary" ? "text-primary" : "text-secondary"
                    }`} />
                  </div>
                  <span className="text-5xl font-bold text-muted/30">{step.step}</span>
                </div>

                <h3 className="text-xl font-bold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {step.description}
                </p>
                <div className="inline-flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span className="text-sm font-medium text-muted-foreground">{step.time}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 flex flex-wrap justify-center gap-6 md:gap-12"
        >
          {[
            { icon: "✅", label: "Taxa de Manutenção" },
            { icon: "🌐", label: "100% Online" },
            { icon: "🔒", label: "Sem Cadastro" },
            { icon: "👨‍⚕️", label: "Por Especialistas" },
          ].map((badge, index) => (
            <div key={index} className="flex items-center gap-2 text-muted-foreground">
              <span className="text-xl">{badge.icon}</span>
              <span className="font-medium">{badge.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
