import { Button } from "@/components/ui/button";

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-primary">
      <div className="pb-10 md:hidden">
        <div className="bg-primary">
          <div className="relative aspect-[3/4] w-full overflow-hidden">
            <img
              src="/inicio_final.svg"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover object-[25%_0%]"
            />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-primary via-primary/80 to-transparent" />
          </div>

          <div className="-mt-8 relative z-10 px-5 pb-8 text-center">
            <h1 className="mb-4 text-[1.75rem] font-bold leading-tight text-primary-foreground sm:text-4xl">
              Transformamos dados em{" "}
              <span className="text-accent">decisões estratégicas</span>
            </h1>

            <p className="mx-auto mb-6 max-w-sm text-sm leading-relaxed text-primary-foreground/85 sm:mb-8 sm:text-base">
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

      <div className="relative hidden min-h-screen min-h-[100svh] md:flex md:items-end">
        <img
          src="/inicio_final.svg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[38%_10%] lg:object-[center_10%] xl:object-[center_8%]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/90 via-35% to-primary/10" />

        <div className="relative z-10 w-full">
          <div className="container mx-auto w-full px-6 lg:px-8 pb-10 lg:pb-14 pt-32 lg:pt-36">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="mb-4 text-4xl font-bold leading-tight text-primary-foreground lg:text-6xl">
                Transformamos dados em{" "}
                <span className="text-accent">decisões estratégicas</span>
              </h1>

              <p className="mx-auto mb-8 max-w-3xl text-lg leading-relaxed text-primary-foreground/90 lg:text-xl">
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
      </div>
    </section>
  );
};
