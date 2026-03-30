import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export const HeroSection = () => {
  return (
    <Section className="min-h-screen flex items-center relative overflow-hidden">
      {/* Full background image */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-photo.png"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover"
        />
        {/* Left-side fade only — darker on the left for text area */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-lg lg:max-w-xl">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight tracking-tight">
            Transformamos dados em{" "}
            <span className="text-accent">decisões estratégicas</span>
          </h1>

          <p className="text-sm md:text-base text-white/80 mb-6 max-w-md leading-relaxed">
            Soluções digitais, Business Intelligence, Diagnósticos Estratégicos,
            Roadmaps Práticos e Consultoria Especializada em Tecnologia e
            Inovação para sua empresa.
          </p>

          <Button
            size="default"
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-6 py-3 text-sm transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-glow"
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