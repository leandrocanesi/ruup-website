import { Section } from "@/components/ui/section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, BarChart, Cog, Smartphone, Brain, Code, Activity, Zap } from "lucide-react";

export const ServicesSection = () => {
  const services = [
    {
      icon: Database,
      title: "Consultoria em Inteligência de Dados",
      description: "Estratégias completas para coleta, limpeza e análise de dados empresariais. Traga governança e organização para os seus dados, seja em ambiente cloud ou on-premises, garantindo segurança, rastreabilidade e decisões mais inteligentes.",
      highlight: false
    },
    {
      icon: BarChart,
      title: "Criação de Dashboards Estratégicos",
      description: "Painéis visuais personalizados que transformam dados complexos em insights claros e acionáveis para o seu negócio.",
      highlight: false
    },
    {
      icon: Cog,
      title: "Automação de Relatórios",
      description: "Eliminação de processos manuais através de automação inteligente, liberando tempo e reduzindo erros operacionais.",
      highlight: false
    },
    {
      icon: Smartphone,
      title: "Transformação Digital sob medida",
      description: "Soluções tecnológicas adaptadas ao estágio e às necessidades do seu negócio, com foco em resultado e adoção real.",
      highlight: false
    },
    {
      icon: Brain,
      title: "Aplicações de Inteligência Artificial",
      description: "IA aplicada de forma ética e estratégica, apenas quando realmente faz sentido para o contexto da sua empresa.",
      highlight: false
    },
    {
      icon: Code,
      title: "Desenvolvimento de Soluções Digitais",
      description: "Criação de aplicações web personalizadas para atender demandas específicas do seu negócio.",
      highlight: false
    },
    {
      icon: Activity,
      title: "Diagnóstico de Maturidade Digital & Data Literacy",
      description: "Entenda como a sua empresa está quanto ao uso de dados, ferramentas e capacidade de interpretação. Descubra o próximo passo para evoluir com clareza e estratégia.",
      highlight: false
    },
    {
      icon: Zap,
      title: "AI-Readiness 360°",
      description: "Diagnóstico quantitativo e qualitativo que mede a prontidão estrutural, cultural e tecnológica da sua empresa para operar com dados e IA, transformando percepção em métrica acionável. Inclui diagnóstico, trilha de capacitação e roadmap personalizado.",
      highlight: false
    },
    {
      icon: BarChart,
      title: "E2E (End-to-End) Business Intelligence",
      description: "Assumimos todo o setor de BI da sua empresa — de ponta a ponta. Da extração dos dados brutos até a inteligência estratégica que transforma decisões. Você mantém o controle estratégico enquanto cuidamos de ferramentas, equipe especializada e análises modernas. Sem preocupação com rotatividade de profissionais ou atualização de tecnologias a cada semestre. Ideal para agências publicitárias e empresas que buscam modernizar sua operação de dados sem ampliar o custo estrutural.",
      highlight: false
    }
  ];

  return (
    <Section className="bg-muted/30" id="servicos">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Serviços
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Consultoria especializada em soluções digitais, inteligência de dados, dashboards empresariais, automação de processos e diagnósticos de maturidade digital
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 [grid-auto-rows:1fr]">
            {services.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <Card key={index} className={`group hover:shadow-card transition-all duration-300 h-full ${service.highlight ? 'border-accent border-2 bg-accent/5 hover:border-accent' : 'border-border/50 hover:border-accent/50'}`}>
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-all duration-300 ${service.highlight ? 'bg-accent group-hover:bg-accent/80' : 'bg-accent/10 group-hover:bg-accent group-hover:text-accent-foreground'}`}>
                      <IconComponent className={`w-8 h-8 transition-colors duration-300 ${service.highlight ? 'text-accent-foreground' : 'text-accent group-hover:text-accent-foreground'}`} />
                    </div>
                    <CardTitle className={`text-lg transition-colors duration-300 ${service.highlight ? 'text-accent' : 'group-hover:text-accent'}`}>
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardDescription className="text-center leading-relaxed">
                      {service.description}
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