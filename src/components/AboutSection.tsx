import { motion } from "framer-motion";
import { Heart, Users, Award, Sparkles } from "lucide-react";

const AboutSection = () => {
  const experts = [
    {
      icon: "🧠",
      title: "Psicólogos",
      credential: "CRP",
      description: "Especialistas em desenvolvimento infantil e neuropsicologia",
    },
    {
      icon: "🗣️",
      title: "Fonoaudiólogos",
      credential: "CREFONO",
      description: "Experts em comunicação e linguagem infantil",
    },
    {
      icon: "📚",
      title: "Neuropsicopedagogos",
      credential: "Certificados",
      description: "Profissionais em aprendizagem e desenvolvimento cognitivo",
    },
  ];

  const reasons = [
    {
      icon: Award,
      title: "Base Científica",
      description: "Questionários baseados em critérios diagnósticos reconhecidos internacionalmente",
    },
    {
      icon: "🔒",
      title: "Privacidade Total",
      description: "Seus dados não são armazenados. O teste é completamente anônimo",
    },
    {
      icon: Sparkles,
      title: "Acesso Imediato",
      description: "Não precisa esperar consultas. Faça o teste quando quiser",
    },
    {
      icon: Heart,
      title: "Taxa de Manutenção",
      description: "Uma pequena taxa nos ajuda a manter a plataforma funcionando",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-gradient-soft">
      <div className="container mx-auto px-4">
        {/* About intro */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            Sobre o DesenvolveBem
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4">
            Nossa missão
          </h2>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Democratizar o acesso à informação sobre desenvolvimento infantil, oferecendo ferramentas confiáveis para pais e cuidadores identificarem precocemente possíveis necessidades de seus filhos.
          </p>
        </motion.div>

        {/* Expert team */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {experts.map((expert, index) => (
            <motion.div
              key={expert.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-2xl p-6 text-center shadow-soft border border-border/50"
            >
              <div className="text-4xl mb-4">{expert.icon}</div>
              <h3 className="text-xl font-bold text-foreground mb-1">{expert.title}</h3>
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full mb-3">
                {expert.credential}
              </span>
              <p className="text-muted-foreground text-sm">{expert.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Why trust us */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Por que confiar no DesenvolveBem?
          </h3>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((reason, index) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-2xl p-6 shadow-soft border border-border/50 hover:shadow-medium transition-shadow"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                {typeof reason.icon === "string" ? (
                  <span className="text-2xl">{reason.icon}</span>
                ) : (
                  <reason.icon className="w-6 h-6 text-primary" />
                )}
              </div>
              <h4 className="text-lg font-semibold text-foreground mb-2">{reason.title}</h4>
              <p className="text-muted-foreground text-sm">{reason.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Founder story */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 bg-card rounded-3xl p-8 md:p-12 shadow-medium border border-border/50"
        >
          <div className="grid md:grid-cols-[200px_1fr] gap-8 items-center">
            <div className="text-center md:text-left">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-hero mx-auto md:mx-0 flex items-center justify-center shadow-glow">
                <Users className="w-16 h-16 text-primary-foreground" />
              </div>
              <p className="text-sm font-medium text-primary mt-4">Mãe & Fundadora</p>
              <p className="text-muted-foreground text-sm">Desenvolve Bem</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-4">Minha História</h3>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Sou mãe de um menino de 6 anos diagnosticado com <strong className="text-foreground">Transtorno do Desenvolvimento da Linguagem (TDL)</strong>. 
                  Após perceber um atraso na fala, iniciamos diversas terapias até o diagnóstico aos 5 anos. 
                  Esse processo me ajudou a entender melhor meu filho e como apoiá-lo.
                </p>
                <p>
                  Diante dessa experiência, criei o projeto <strong className="text-foreground">Desenvolve Bem</strong>, 
                  com o objetivo de orientar e acolher outras mães com dúvidas sobre o desenvolvimento infantil. 
                  Acreditamos na importância da <strong className="text-foreground">intervenção precoce</strong>, 
                  independentemente do diagnóstico.
                </p>
                <p className="text-lg font-medium text-foreground">
                  Aqui, quero acolher, informar e mostrar que <span className="text-gradient-primary">nenhuma mãe precisa enfrentar isso sozinha</span>.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 mt-6">
                <span className="px-4 py-2 bg-secondary/10 text-secondary rounded-full text-sm font-medium">💝 Mãe</span>
                <span className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">✨ Experiência Real</span>
                <span className="px-4 py-2 bg-accent text-accent-foreground rounded-full text-sm font-medium">👥 Comunidade</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
