import { Section } from "@/components/ui/section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, BarChart } from "lucide-react";

export const ProductsSection = () => {
  const products = [
    {
      icon: Zap,
      title: "AI-Readiness 360°",
      description: "Diagnóstico quantitativo e qualitativo que mede a prontidão estrutural, cultural e tecnológica da sua empresa para operar com dados e IA, transformando percepção em métrica acionável. Inclui diagnóstico, trilha de capacitação e roadmap personalizado.",
    },
    {
      icon: BarChart,
      title: "E2E (End-to-End) Business Intelligence",
      description: "Assumimos todo o setor de BI da sua empresa — de ponta a ponta. Da extração dos dados brutos até a inteligência estratégica que transforma decisões. Você mantém o controle estratégico enquanto cuidamos de ferramentas, equipe especializada e análises modernas. Sem preocupação com rotatividade de profissionais ou atualização de tecnologias a cada semestre. Ideal para agências publicitárias e empresas que buscam modernizar sua operação de dados sem ampliar o custo estrutural.",
    },
  ];

  return (
    <Section id="produtos">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Produtos
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Soluções proprietárias prontas para transformar a operação de dados e inteligência da sua empresa
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 [grid-auto-rows:1fr]">
            {products.map((product, index) => {
              const IconComponent = product.icon;
              return (
                <Card key={index} className="group hover:shadow-card transition-all duration-300 h-full border-border/50 hover:border-accent/50">
                  <CardHeader className="text-center pb-4">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-all duration-300 bg-accent/10 group-hover:bg-accent group-hover:text-accent-foreground">
                      <IconComponent className="w-8 h-8 transition-colors duration-300 text-accent group-hover:text-accent-foreground" />
                    </div>
                    <CardTitle className="text-lg transition-colors duration-300 group-hover:text-accent">
                      {product.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardDescription className="text-center leading-relaxed">
                      {product.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
};
