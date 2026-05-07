import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain, MessageCircle, Puzzle, BookOpen, Sparkles, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const TestsSection = () => {
  const tests = [
    {
      icon: Zap,
      title: "TDAH",
      subtitle: "Transtorno de Déficit de Atenção e Hiperatividade",
      description: "Avalia sinais de desatenção, hiperatividade e impulsividade com base nos critérios do DSM-5.",
      duration: "8 min",
      questions: 18,
      color: "from-amber-400 to-orange-500",
      bgColor: "bg-amber-50",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      link: "/avaliacao/selecionar",
    },
    {
      icon: MessageCircle,
      title: "TDL",
      subtitle: "Transtorno do Desenvolvimento da Linguagem",
      description: "Identifica possíveis dificuldades na comunicação, vocabulário e compreensão verbal.",
      duration: "6 min",
      questions: 15,
      color: "from-blue-400 to-cyan-500",
      bgColor: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      link: "/avaliacao/selecionar",
    },
    {
      icon: Puzzle,
      title: "TEA",
      subtitle: "Transtorno do Espectro Autista",
      description: "Avalia comportamentos relacionados à interação social, comunicação e padrões repetitivos.",
      duration: "10 min",
      questions: 22,
      color: "from-violet-400 to-purple-500",
      bgColor: "bg-violet-50",
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
      link: "/avaliacao/selecionar",
    },
    {
      icon: BookOpen,
      title: "Dislexia",
      subtitle: "Transtorno de Aprendizagem",
      description: "Identifica sinais de dificuldades na leitura, escrita e processamento fonológico.",
      duration: "7 min",
      questions: 16,
      color: "from-emerald-400 to-teal-500",
      bgColor: "bg-emerald-50",
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      link: "/avaliacao/selecionar",
    },
    {
      icon: Sparkles,
      title: "Superdotação",
      subtitle: "Altas Habilidades",
      description: "Avalia indicadores de habilidades acima da média em diferentes áreas do desenvolvimento.",
      duration: "8 min",
      questions: 20,
      color: "from-rose-400 to-pink-500",
      bgColor: "bg-rose-50",
      iconBg: "bg-rose-100",
      iconColor: "text-rose-600",
      link: "/avaliacao/selecionar",
    },
    {
      icon: Brain,
      title: "Apraxia",
      subtitle: "Apraxia de Fala na Infância",
      description: "Identifica dificuldades na programação e coordenação dos movimentos da fala.",
      duration: "6 min",
      questions: 14,
      color: "from-indigo-400 to-blue-500",
      bgColor: "bg-indigo-50",
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      link: "/avaliacao/selecionar",
    },
  ];

  return (
    <section id="testes" className="py-20 md:py-28 bg-gradient-soft">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            Nossos Testes
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4">
            Escolha o teste adequado
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Cada teste foi desenvolvido por especialistas com base em critérios científicos reconhecidos internacionalmente
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test, index) => (
            <motion.div
              key={test.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className={`${test.bgColor} rounded-2xl p-6 h-full border border-border/30 hover:shadow-medium transition-all duration-300 hover:-translate-y-1`}>
                <div className="flex items-start justify-between mb-4">
                  <div className={`${test.iconBg} w-14 h-14 rounded-xl flex items-center justify-center`}>
                    <test.icon className={`w-7 h-7 ${test.iconColor}`} />
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs font-medium bg-card px-2 py-1 rounded-full text-muted-foreground">
                      {test.duration}
                    </span>
                    <span className="text-xs font-medium bg-card px-2 py-1 rounded-full text-muted-foreground">
                      {test.questions} questões
                    </span>
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-foreground mb-1">
                  {test.title}
                </h3>
                <p className="text-sm font-medium text-muted-foreground mb-3">
                  {test.subtitle}
                </p>
                <p className="text-muted-foreground text-sm mb-6">
                  {test.description}
                </p>

                <Button
                  variant="glass"
                  className="w-full group/btn"
                  asChild
                >
                  <Link to={test.link}>
                    Iniciar Teste
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground mb-4">
            Não sabe qual teste fazer?
          </p>
          <Button variant="outline" size="lg" asChild className="group">
            <Link to="/avaliacao/selecionar">
              Fazer Avaliação Completa
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default TestsSection;
