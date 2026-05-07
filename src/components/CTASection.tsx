import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const CTASection = () => {
  return (
    <section className="py-20 md:py-28 bg-gradient-soft relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 bg-secondary/10 px-4 py-2 rounded-full mb-6">
            <Heart className="w-5 h-5 text-secondary" />
            <span className="text-secondary font-medium">
              Você não está sozinho nessa jornada
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Dê o primeiro passo para entender{" "}
            <span className="text-gradient-primary">o desenvolvimento</span>{" "}
            do seu filho
          </h2>

          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Milhares de famílias já encontraram clareza e direcionamento. 
            Faça o teste agora e receba orientações personalizadas em poucos minutos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="xl" className="group" asChild>
              <Link to="/avaliacao/selecionar">
                Começar Teste Agora
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button variant="outline" size="xl" asChild>
              <Link to="/suporte">
                Falar com Suporte
              </Link>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-8">
            🔒 100% anônimo • ⏱️ 5-10 minutos • 📊 Relatório imediato
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
