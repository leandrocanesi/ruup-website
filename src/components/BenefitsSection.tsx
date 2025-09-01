import { Section } from "@/components/ui/section";
import { CheckCircle, Zap, BarChart3, Users, TrendingUp } from "lucide-react";

export const BenefitsSection = () => {
  const benefits = [
    {
      icon: Zap,
      title: "Decisões mais rápidas e seguras",
      description: "Base sólida de dados para decisões estratégicas"
    },
    {
      icon: CheckCircle,
      title: "Redução de erros e retrabalho",
      description: "Automação que elimina falhas humanas e aumenta eficiência"
    },
    {
      icon: BarChart3,
      title: "Dashboards inteligentes e personalizados",
      description: "Visualizações que fazem sentido para seu negócio"
    },
    {
      icon: Users,
      title: "Equipe consultiva e próxima",
      description: "Parceria estratégica, não apenas fornecimento de software"
    },
    {
      icon: TrendingUp,
      title: "Soluções que evoluem com sua empresa",
      description: "Escalabilidade pensada desde o primeiro dia"
    }
  ];

  return (
    <Section className="bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Benefícios da <span className="text-accent">Inteligência de Dados</span> e{" "}
              <span className="text-accent">Dashboard Empresarial</span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <div key={index} className="flex items-start space-x-4 group">
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-accent group-hover:text-accent-foreground transition-all duration-300">
                    <IconComponent className="w-6 h-6 text-accent group-hover:text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-2 text-lg">
                      {benefit.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
};