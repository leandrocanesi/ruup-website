import { Section } from "@/components/ui/section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, BarChart, Cog, Smartphone, Brain, Code } from "lucide-react";

export const ServicesSection = () => {
  const services = [
    {
      icon: Database,
      title: "Consultoria em Inteligência de Dados",
      description: "Estratégias completas para coleta, organização e análise de dados empresariais"
    },
    {
      icon: BarChart,
      title: "Criação de Dashboards Estratégicos",
      description: "Painéis visuais personalizados que transformam dados complexos em insights claros"
    },
    {
      icon: Cog,
      title: "Automação de Relatórios",
      description: "Eliminação de processos manuais através de automação inteligente"
    },
    {
      icon: Smartphone,
      title: "Transformação Digital sob medida",
      description: "Soluções tecnológicas adaptadas ao estágio e necessidades do seu negócio"
    },
    {
      icon: Brain,
      title: "Aplicações de Inteligência Artificial",
      description: "IA aplicada de forma ética e estratégica, apenas quando realmente faz sentido"
    },
    {
      icon: Code,
      title: "Desenvolvimento de Soluções Digitais",
      description: "Criação de aplicações web personalizadas"
    }
  ];

  return (
    <Section className="bg-muted/30" id="servicos">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Serviços de <span className="text-accent">Consultoria em Dados</span> e Transformação Digital
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Consultoria especializada em inteligência de dados, dashboard empresarial e automação de processos para PMEs
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <Card key={index} className="group hover:shadow-card transition-all duration-300 border-border/50 hover:border-accent/50">
                  <CardHeader className="text-center pb-4">
                    <div className="w-16 h-16 mx-auto mb-4 bg-accent/10 rounded-full flex items-center justify-center group-hover:bg-accent group-hover:text-accent-foreground transition-all duration-300">
                      <IconComponent className="w-8 h-8 text-accent group-hover:text-accent-foreground" />
                    </div>
                    <CardTitle className="text-lg group-hover:text-accent transition-colors duration-300">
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