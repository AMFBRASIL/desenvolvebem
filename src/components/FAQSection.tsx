import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQSection = () => {
  const faqs = [
    {
      question: "O teste substitui um diagnóstico médico?",
      answer: "Não. O DesenvolveBem oferece uma triagem inicial baseada em critérios científicos reconhecidos internacionalmente (DSM-5). Os resultados servem como orientação para você buscar um profissional especializado quando necessário. Apenas médicos e psicólogos podem realizar diagnósticos definitivos.",
    },
    {
      question: "Quanto tempo leva para fazer o teste?",
      answer: "Nossos testes foram desenvolvidos para serem rápidos e práticos. Em média, você completará o questionário em 5 a 10 minutos. O relatório é gerado imediatamente após a conclusão.",
    },
    {
      question: "Preciso me cadastrar para fazer o teste?",
      answer: "Não! Nossos testes são 100% anônimos. Você não precisa criar conta ou fornecer dados pessoais. Basta responder às perguntas e receber seu relatório.",
    },
    {
      question: "Como funciona a taxa de manutenção?",
      answer: "Cobramos uma pequena taxa que nos ajuda a manter a plataforma funcionando, pagar os especialistas que desenvolvem os testes e oferecer suporte. O valor é acessível para democratizar o acesso à informação de qualidade.",
    },
    {
      question: "Para qual faixa etária os testes são indicados?",
      answer: "Nossos testes são desenvolvidos para crianças em diferentes faixas etárias, geralmente entre 2 e 12 anos. Cada teste indica a faixa etária recomendada antes de você iniciar.",
    },
    {
      question: "Meus dados ficam armazenados?",
      answer: "Não armazenamos suas respostas ou dados pessoais. Priorizamos sua privacidade total. O relatório é gerado em tempo real e você é o único que tem acesso a ele.",
    },
    {
      question: "Como recebo o relatório?",
      answer: "Após completar o teste e efetuar o pagamento, você receberá imediatamente um relatório detalhado em PDF com os resultados, orientações e próximos passos recomendados.",
    },
    {
      question: "Posso fazer o teste mais de uma vez?",
      answer: "Sim! Você pode refazer os testes quando quiser para acompanhar a evolução do desenvolvimento do seu filho. Cada teste é uma nova avaliação independente.",
    },
  ];

  return (
    <section id="faq" className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">
            Perguntas Frequentes
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4">
            Tire suas dúvidas
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Encontre respostas para as perguntas mais comuns sobre nossos testes e a plataforma
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-gradient-card rounded-2xl border border-border/50 px-6 shadow-soft data-[state=open]:shadow-medium transition-shadow"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQSection;
