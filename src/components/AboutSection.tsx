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
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
            <span className="text-accent">Consultoria em Inteligência de Dados</span> e Transformação Digital
          </h2>
          
          <p className="text-lg text-muted-foreground leading-relaxed mb-12">
            A RUUP é uma consultoria em inteligência de dados e transformação digital que desenvolve 
            soluções personalizadas para empresas que buscam tomar decisões com mais clareza, eficiência 
            e impacto. Atuamos na interseção entre tecnologia, automação de processos e análise estratégica, 
            sempre com foco em resultados reais. Combinamos inovação com propósito, design funcional e 
            análises inteligentes para transformar dados em valor. Nossas soluções são escaláveis, 
            adaptadas ao estágio de maturidade de cada negócio, e aplicam inteligência artificial de 
            forma ética e estratégica, apenas quando ela realmente faz sentido.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            {differentials.map((differential, index) => (
              <Badge 
                key={index}
                variant="secondary"
                className="px-6 py-3 text-sm font-medium bg-secondary/50 hover:bg-accent hover:text-accent-foreground transition-all duration-300"
              >
                {differential}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};