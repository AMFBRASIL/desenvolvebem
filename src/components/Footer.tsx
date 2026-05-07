import { Brain, Mail, Phone, MapPin, Instagram, Facebook, Youtube } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const links = {
    testes: [
      { label: "Teste TDAH", href: "#" },
      { label: "Teste TDL", href: "#" },
      { label: "Teste TEA", href: "#" },
      { label: "Teste Dislexia", href: "#" },
      { label: "Teste Superdotação", href: "#" },
    ],
    sobre: [
      { label: "Quem Somos", href: "#" },
      { label: "Nossa Missão", href: "#" },
      { label: "Equipe de Especialistas", href: "#" },
      { label: "Depoimentos", href: "#depoimentos" },
    ],
    suporte: [
      { label: "Perguntas Frequentes", href: "#faq" },
      { label: "Contato", href: "#" },
      { label: "Política de Privacidade", href: "#" },
      { label: "Termos de Uso", href: "#" },
    ],
  };

  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <a href="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                Desenvolve<span className="text-primary">Bem</span>
              </span>
            </a>
            <p className="text-primary-foreground/70 mb-6 max-w-sm">
              Democratizando o acesso à informação sobre desenvolvimento infantil 
              para que nenhuma família enfrente essa jornada sozinha.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
                aria-label="Youtube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links columns */}
          <div>
            <h4 className="font-semibold mb-4">Testes</h4>
            <ul className="space-y-3">
              {links.testes.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Sobre</h4>
            <ul className="space-y-3">
              {links.sobre.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Suporte</h4>
            <ul className="space-y-3">
              {links.suporte.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact info */}
        <div className="border-t border-primary-foreground/10 mt-12 pt-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-wrap gap-6">
              <a
                href="mailto:contato@desenvolvebem.com.br"
                className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>contato@desenvolvebem.com.br</span>
              </a>
            </div>
            <p className="text-primary-foreground/50 text-sm">
              © {currentYear} DesenvolveBem. Todos os direitos reservados.
            </p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-primary-foreground/5 rounded-xl">
          <p className="text-primary-foreground/50 text-xs text-center">
            <strong>Aviso Legal:</strong> Os testes oferecidos pelo DesenvolveBem têm caráter informativo e de triagem inicial. 
            Não substituem avaliação, diagnóstico ou tratamento por profissionais de saúde qualificados. 
            Sempre consulte um especialista para orientação adequada.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
