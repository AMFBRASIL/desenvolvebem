import { motion } from "framer-motion";
import { TrendingUp, Users, Clock, HeartHandshake } from "lucide-react";

const StatsSection = () => {
  const stats = [
    {
      icon: Users,
      value: "10.000+",
      label: "Testes realizados",
      description: "Famílias já encontraram clareza",
    },
    {
      icon: TrendingUp,
      value: "96%",
      label: "Taxa de satisfação",
      description: "Avaliação positiva dos usuários",
    },
    {
      icon: Clock,
      value: "8.5 min",
      label: "Tempo médio",
      description: "Para completar um teste",
    },
    {
      icon: HeartHandshake,
      value: "24h",
      label: "Suporte disponível",
      description: "Estamos aqui para ajudar",
    },
  ];

  return (
    <section className="py-16 bg-gradient-hero relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-40 h-40 bg-primary-foreground rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-primary-foreground rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-foreground/20 mb-4">
                <stat.icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <div className="text-3xl md:text-4xl font-bold text-primary-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-primary-foreground/90 font-medium mb-1">
                {stat.label}
              </div>
              <div className="text-primary-foreground/70 text-sm hidden md:block">
                {stat.description}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
