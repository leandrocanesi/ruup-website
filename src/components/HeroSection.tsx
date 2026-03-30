import { Button } from "@/components/ui/button";

export const HeroSection = () => {
  return (
    <section className="relative w-full min-h-screen flex flex-col overflow-hidden">
      {/* Background Image - full cover */}
      <div className="absolute inset-0">
        <img
          src="/inicio_final.svg"
          alt="Profissional RUUP representando transformação digital e inteligência de dados"
          className="w-full h-full object-cover object-top"
        />
      </div>

      {/* Gradient overlay on bottom portion for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent" style={{ top: '40%' }} />

      {/* Content positioned at the bottom */}
      <div className="relative z-10 mt-auto pb-10 md:pb-14">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              Transformamos dados em{" "}
              <span className="text-accent">decisões estratégicas</span>
            </h1>

            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
              Soluções digitais, Business Intelligence, Diagnósticos Estratégicos,
              Roadmaps Práticos e Consultoria Especializada em Tecnologia e Inovação
              para sua empresa.
            </p>

            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-glow"
              onClick={() => {
                document.getElementById('contato')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }}
            >
              Fale com a gente
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};