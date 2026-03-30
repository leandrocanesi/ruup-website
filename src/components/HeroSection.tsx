import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export const HeroSection = () => {
  return (
    <Section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-primary-light relative overflow-hidden pt-16">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <img
          src="/lovable-uploads/d88b36df-fd4d-4ec2-9384-aee3acf83bcc.png"
          alt=""
          className="w-full h-full object-cover"
          aria-hidden="true"
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left — Text */}
          <div className="text-left max-w-xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Transformamos dados em{" "}
              <span className="text-accent">decisões estratégicas</span>
            </h1>

            <p className="text-lg md:text-xl text-white/85 mb-10 leading-relaxed">
              Soluções digitais, Business Intelligence, Diagnósticos
              Estratégicos, Roadmaps Práticos e Consultoria Especializada em
              Tecnologia e Inovação para sua empresa.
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

          {/* Right — Illustration */}
          <div className="hidden lg:flex items-center justify-center">
            <img
              src="/images/hero-illustration.svg"
              alt="Ilustração representando inteligência de dados e transformação digital"
              className="w-full max-w-lg drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </Section>
  );
};