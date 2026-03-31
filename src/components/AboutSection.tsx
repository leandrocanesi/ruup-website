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
        <div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">
          {/* Imagem à esquerda */}
          <div className="w-full md:w-1/2 relative">
            <div className="rounded-xl overflow-hidden shadow-lg">
              <img
                src="/about-image.svg"
                alt="Equipe RUUP em ação"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          {/* Texto à direita */}
          <div className="w-full md:w-1/2 text-left">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Quem somos
            </h2>
            
            <p className="text-lg text-muted-foreground leading-relaxed mb-4">
              A RUUP é uma consultoria em inteligência de dados e transformação digital que desenvolve 
              soluções personalizadas para empresas que buscam tomar decisões com mais clareza, eficiência 
              e impacto.
            </p>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Atuamos na interseção entre tecnologia, automação de processos e análise estratégica, 
              sempre com foco em resultados reais. Combinamos inovação com propósito, design funcional e 
              análises inteligentes para transformar dados em valor.
            </p>
            
            <div className="flex flex-wrap gap-3">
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