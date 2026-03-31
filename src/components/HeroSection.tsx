import { Button } from "@/components/ui/button";

export const HeroSection = () => {
  return (
    <section className="relative isolate flex min-h-screen min-h-[100svh] w-full overflow-hidden">
      <img
        src="/inicio_final.svg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[72%_12%] sm:object-[74%_12%] md:object-[68%_10%] lg:object-[center_10%] xl:object-[center_8%]"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/90 via-35% to-primary/10" />

      <div className="relative z-10 flex min-h-screen min-h-[100svh] w-full items-end">
        <div className="container mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 md:pt-36 pb-8 sm:pb-10 md:pb-14">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-4 text-3xl font-bold leading-tight text-primary-foreground sm:text-4xl md:text-5xl lg:text-6xl">
              Transformamos dados em{" "}
              <span className="text-accent">decisões estratégicas</span>
            </h1>

            <p className="mx-auto mb-6 max-w-3xl text-base leading-relaxed text-primary-foreground/90 sm:mb-8 sm:text-lg md:text-xl">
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
