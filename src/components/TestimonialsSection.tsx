import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Maria Silva",
      location: "São Paulo, SP",
      avatar: "MS",
      test: "TDAH",
      text: "Achei que era só distração, mas o teste me ajudou a buscar ajuda profissional. Meu filho João agora tem o acompanhamento que precisa. Obrigada DesenvolveBem!",
      rating: 5,
    },
    {
      name: "Carlos Santos",
      location: "Rio de Janeiro, RJ",
      avatar: "CS",
      test: "TDL",
      text: "O teste foi um divisor de águas. Finalmente entendemos por que nossa filha tinha dificuldades na escola. Hoje ela está muito melhor com o tratamento adequado.",
      rating: 5,
    },
    {
      name: "Ana Costa",
      location: "Belo Horizonte, MG",
      avatar: "AC",
      test: "TEA",
      text: "Como mãe solo, estava perdida. O teste me deu direcionamento e coragem para procurar um neuropediatra. Melhor decisão que tomei para o Pedro.",
      rating: 5,
    },
    {
      name: "Patricia Lima",
      location: "Curitiba, PR",
      avatar: "PL",
      test: "Dislexia",
      text: "Minha filha sempre teve dificuldade na leitura. O teste nos direcionou para o especialista certo e agora ela está evoluindo muito!",
      rating: 5,
    },
    {
      name: "Roberto Mendes",
      location: "Brasília, DF",
      avatar: "RM",
      test: "TDAH",
      text: "Rápido, prático e muito esclarecedor. O relatório foi muito útil para levar na consulta com o neuropediatra.",
      rating: 5,
    },
    {
      name: "Juliana Ferreira",
      location: "Salvador, BA",
      avatar: "JF",
      test: "TEA",
      text: "Estava em negação, mas o teste me abriu os olhos. Agradeço por existir essa ferramenta acessível para tantas famílias.",
      rating: 5,
    },
  ];

  return (
    <section id="depoimentos" className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            Depoimentos
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4">
            O que dizem as famílias
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Mais de 10.000 famílias já encontraram clareza e direcionamento com nossos testes
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-gradient-card rounded-2xl p-6 shadow-soft border border-border/50 hover:shadow-medium transition-shadow"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-semibold">{testimonial.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                </div>
                <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                  {testimonial.test}
                </span>
              </div>

              <div className="relative">
                <Quote className="absolute -top-1 -left-1 w-8 h-8 text-primary/10" />
                <p className="text-muted-foreground relative z-10 pl-4">
                  "{testimonial.text}"
                </p>
              </div>

              <div className="flex gap-1 mt-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-warning text-warning" />
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
