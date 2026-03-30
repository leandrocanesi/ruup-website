import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export const HeroSection = () => {
  return (
    <Section className="min-h-screen flex flex-col relative overflow-hidden pt-16">
      {/* Top half - image starting below header */}
      <div className="absolute inset-x-0 top-16 h-[calc(50%-4rem)]">
        <img
          src="/images/hero-photo.svg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-contain object-center"
        />
      </div>
      {/* Bottom half - solid background */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-primary" />

      <div className="container mx-auto px-4 relative z-10 flex-1 flex items-end justify-center pb-16 pt-[50vh]">
        <div className="text-center max-w-3xl">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
            Transformamos dados em{" "}
            <span className="text-accent">decisões estratégicas</span>
          </h1>

          <p className="text-lg md:text-xl text-white/85 mb-8 max-w-2xl mx-auto leading-relaxed">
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