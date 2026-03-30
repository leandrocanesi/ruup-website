import { Section } from "@/components/ui/section";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Clock, HelpCircle, Settings } from "lucide-react";

export const ProblemsSection = () => {
  const problems = [
    {
      icon: AlertCircle,
      title: "Muitos dados, pouco uso real",
      description: "Você coleta informações mas não consegue transformá-las em insights práticos"
    },
    {
      icon: Clock,
      title: "Relatórios manuais e demorados",
      description: "Horas perdidas criando relatórios que poderiam ser automatizados"
    },
    {
      icon: HelpCircle,
      title: "Falta de clareza para tomar decisões",
      description: "Decisões importantes tomadas com base na intuição ao invés de dados"
    },
    {
      icon: Settings,
      title: "Ferramentas que não se adaptam ao seu negócio",
      description: "Soluções genéricas que não atendem às suas necessidades específicas"
    }
  ];

  return (
    <section
      className="relative py-16 lg:py-24 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/problemaresolvemos_final.svg')" }}
    >
      {/* Overlay suave para legibilidade */}
      <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px]" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 drop-shadow-sm">
              Problemas que resolvemos
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {problems.map((problem, index) => {
              const IconComponent = problem.icon;
              return (
                <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-border/30 bg-card/80 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-accent/10 rounded-full flex items-center justify-center group-hover:bg-accent/20 transition-colors duration-300">
                      <IconComponent className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-3 text-lg">
                      {problem.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {problem.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
