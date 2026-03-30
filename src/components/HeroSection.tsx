import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export const HeroSection = () => {
  return (
    <Section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-primary-light relative overflow-hidden pt-16">
      {/* Background split — two images blending together */}
      <div className="absolute inset-0 flex">
        <div className="w-1/2 h-full relative overflow-hidden">
          <img
            src="/images/hero-photo.svg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-[0.18]"
          />
          {/* Fade edge to blend into the other half */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-primary" />
        </div>
        <div className="w-1/2 h-full relative overflow-hidden">
          <img
            src="/images/hero-illustration.svg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-[0.14]"
          />
          {/* Fade edge to blend from the other half */}
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-primary" />
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Transformamos dados em{" "}
            <span className="text-accent">decisões estratégicas</span>
          </h1>

          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Soluções digitais, Business Intelligence, Diagnósticos Estratégicos,
            Roadmaps Práticos e Consultoria Especializada em Tecnologia e
            Inovação para sua empresa.
          </p>

          <Button
            size="lg"
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-glow"
            onClick={() => {
              document
                .getElementById("contato")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Fale com a gente
          </Button>
        </div>
      </div>
    </Section>
  );
};