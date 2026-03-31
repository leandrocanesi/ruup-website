import { Section } from "@/components/ui/section";

export const ServicesSection = () => {
  const services = [
    {
      image: "/servicos/consultoria-dados.webp",
      title: "Consultoria em Inteligência de Dados",
      description: "Estratégias completas para coleta, limpeza e análise de dados empresariais. Traga governança e organização para os seus dados, seja em ambiente cloud ou on-premises, garantindo segurança, rastreabilidade e decisões mais inteligentes.",
    },
    {
      image: "/servicos/dashboards.webp",
      title: "Criação de Dashboards Estratégicos",
      description: "Painéis visuais personalizados que transformam dados complexos em insights claros e acionáveis para o seu negócio.",
    },
    {
      image: "/servicos/automacao-relatorios.webp",
      title: "Automação de Relatórios",
      description: "Eliminação de processos manuais através de automação inteligente, liberando tempo e reduzindo erros operacionais.",
    },
    {
      image: "/servicos/transformacao-digital.webp",
      title: "Transformação Digital sob medida",
      description: "Soluções tecnológicas adaptadas ao estágio e às necessidades do seu negócio, com foco em resultado e adoção real.",
    },
    {
      image: "/servicos/inteligencia-artificial.webp",
      title: "Aplicações de Inteligência Artificial",
      description: "IA aplicada de forma ética e estratégica, apenas quando realmente faz sentido para o contexto da sua empresa.",
    },
    {
      image: "/servicos/solucoes-digitais.webp",
      title: "Desenvolvimento de Soluções Digitais",
      description: "Criação de aplicações web personalizadas para atender demandas específicas do seu negócio.",
    },
    {
      image: "/servicos/diagnosticos.webp",
      title: "Diagnósticos",
      description: "Entenda como a sua empresa está quanto ao uso de dados, ferramentas e capacidade de interpretação. Descubra o próximo passo para evoluir com clareza e estratégia.",
    },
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

          <div className="grid md:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="bg-card rounded-lg shadow-sm border border-border/50 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col"
              >
                {service.image ? (
                  <div className="aspect-[3/2] overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="aspect-[3/2] bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground text-sm">Imagem em breve</span>
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-foreground mb-3">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};
