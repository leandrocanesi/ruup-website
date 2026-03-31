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
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 md:flex-row md:gap-12 lg:gap-16">
          {/* Imagem à esquerda */}
          <div className="w-full md:w-1/2">
            <div className="mx-auto max-w-xl overflow-hidden rounded-[1.5rem] shadow-card">
              <div className="aspect-[4/3] sm:aspect-[16/11] md:aspect-[4/3]">
                <img
                  src="/benefits-image.webp"
                  alt="Benefícios RUUP"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Conteúdo à direita */}
          <div className="w-full md:w-1/2 text-left">
            <h2 className="mb-8 text-3xl font-bold text-foreground md:text-4xl">
              Benefícios
            </h2>

            <div className="space-y-5 sm:space-y-6">
              {benefits.map((benefit, index) => {
                const IconComponent = benefit.icon;
                return (
                  <div key={index} className="flex items-start space-x-4 group">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 transition-all duration-300 group-hover:bg-accent group-hover:text-accent-foreground sm:h-12 sm:w-12">
                      <IconComponent className="w-6 h-6 text-accent group-hover:text-accent-foreground" />
                    </div>
                    <div>
                      <h3 className="mb-1 text-base font-semibold text-foreground sm:text-lg">
                        {benefit.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};
