import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";

export const AboutSection = () => {
  const differentials = [
    "Inovação com propósito",
    "Design funcional", 
    "Análises inteligentes",
    "Soluções escaláveis",
    "Aplicação ética da IA"
  ];

  return (
    <Section className="bg-background" id="sobre">
      <div className="container mx-auto px-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 md:flex-row md:gap-12 lg:gap-16">
          {/* Imagem à esquerda */}
          <div className="w-full md:w-1/2">
            <div className="mx-auto max-w-xl overflow-hidden rounded-[1.5rem] shadow-card">
              <div className="aspect-[4/3] sm:aspect-[16/11] md:aspect-[4/3]">
                <img
                  src="/about-image.webp"
                  alt="Equipe RUUP em ação"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Texto à direita */}
          <div className="w-full md:w-1/2 text-left">
            <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">
              Quem somos
            </h2>
            
            <p className="mb-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              A RUUP é uma consultoria em inteligência de dados e transformação digital que desenvolve 
              soluções personalizadas para empresas que buscam tomar decisões com mais clareza, eficiência 
              e impacto.
            </p>

            <p className="mb-8 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Atuamos na interseção entre tecnologia, automação de processos e análise estratégica, 
              sempre com foco em resultados reais. Combinamos inovação com propósito, design funcional e 
              análises inteligentes para transformar dados em valor.
            </p>
            
            <div className="flex flex-col items-center gap-3 md:flex-row md:flex-wrap md:items-start">
              {differentials.map((differential, index) => (
                <Badge 
                  key={index}
                  variant="secondary"
                  className="px-5 py-2.5 text-sm font-medium bg-secondary/50 hover:bg-accent hover:text-accent-foreground transition-all duration-300"
                >
                  {differential}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};