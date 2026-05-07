import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import TestsSection from "@/components/TestsSection";
import StatsSection from "@/components/StatsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import AboutSection from "@/components/AboutSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const Index = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "DesenvolveBem",
    "url": "https://desenvolvebem.com.br",
    "description": "Plataforma de triagem e avaliação do desenvolvimento infantil baseada em protocolos científicos validados (DSM-5, CID-11)",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://desenvolvebem.com.br/avaliacao/selecionar"
      },
      "query-input": "required name=search_term_string"
    },
    "publisher": {
      "@type": "Organization",
      "name": "DesenvolveBem",
      "url": "https://desenvolvebem.com.br",
      "logo": {
        "@type": "ImageObject",
        "url": "https://desenvolvebem.com.br/logo.png"
      }
    }
  };

  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "DesenvolveBem",
    "url": "https://desenvolvebem.com.br",
    "logo": "https://desenvolvebem.com.br/logo.png",
    "description": "Plataforma de triagem e avaliação do desenvolvimento infantil",
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Suporte",
      "email": "contato@desenvolvebem.com.br",
      "availableLanguage": "Portuguese"
    },
    "sameAs": [
      "https://www.facebook.com/desenvolvebem",
      "https://www.instagram.com/desenvolvebem",
      "https://www.linkedin.com/company/desenvolvebem"
    ]
  };

  const medicalServiceData = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "name": "Triagem do Desenvolvimento Infantil",
    "description": "Ferramentas de triagem baseadas em protocolos científicos para identificar possíveis sinais de TDAH, TDL, TEA e outros transtornos do desenvolvimento",
    "medicalAudience": {
      "@type": "Patient",
      "audienceType": "Pais e responsáveis"
    },
    "about": [
      {
        "@type": "MedicalCondition",
        "name": "TDAH - Transtorno do Déficit de Atenção e Hiperatividade"
      },
      {
        "@type": "MedicalCondition",
        "name": "TDL - Transtorno do Desenvolvimento da Linguagem"
      },
      {
        "@type": "MedicalCondition",
        "name": "TEA - Transtorno do Espectro Autista"
      }
    ],
    "disclaimer": "As triagens não substituem avaliações profissionais realizadas por médicos, psicólogos ou outros profissionais de saúde qualificados."
  };

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Início",
        "item": "https://desenvolvebem.com.br/"
      }
    ]
  };

  return (
    <>
      <SEO
        title="Triagem do Desenvolvimento Infantil | TDAH, TDL, TEA - DesenvolveBem"
        description="Faça nossos testes científicos e descubra possíveis sinais de TDAH, TDL, Autismo e outros transtornos do desenvolvimento infantil em poucos minutos. Baseado em protocolos validados do DSM-5 e CID-11. Ferramenta de apoio para pais e profissionais."
        keywords="TDAH, TDL, TEA, Autismo, desenvolvimento infantil, triagem online, teste TDAH, teste autismo, DSM-5, CID-11, transtorno do desenvolvimento, avaliação infantil, neuropsicologia, psicologia infantil, triagem científica, ferramenta de apoio, desenvolvimento neurológico"
        canonicalUrl="https://desenvolvebem.com.br/"
        ogImage="https://desenvolvebem.com.br/og-image.png"
        structuredData={[structuredData, organizationData, medicalServiceData, breadcrumbData]}
      />
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <HeroSection />
          <HowItWorksSection />
          <TestsSection />
          <StatsSection />
          <TestimonialsSection />
          <AboutSection />
          <FAQSection />
          <CTASection />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
