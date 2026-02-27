import { Section } from "@/components/ui/section";
import { Card, CardContent } from "@/components/ui/card";
import { Linkedin } from "lucide-react";

export const TeamSection = () => {
  const team = [
    {
      name: "Fernando Lima", 
      role: "Desenvolvimento e Inovação",
      description: "Responsável por estratégias de BI, integração de dados e aplicações de IA. Atua na modelagem técnica e criação de soluções inteligentes para performance, marketing e negócios.",
      linkedin: "https://www.linkedin.com/in/fernandonlima",
      initials: "FL",
      image: "/lovable-uploads/8acc2825-4b42-4fe9-94fe-13002615d43e.png"
    },
    {
      name: "Gabriella Lima",
      role: "Sucesso do Cliente e Operações",
      description: "Experiência com relacionamento B2B, SaaS e estruturação de times de sucesso do cliente. Atua como ponte entre cliente e solução, com foco em resultados, clareza de processos e engajamento.",
      linkedin: "https://www.linkedin.com/in/gabriellancl/",
      image: "/lovable-uploads/789a01d9-7268-437e-bdaa-2fda5f1f3591.png"
    },
    {
      name: "Leandro Ferreira",
      role: "Infraestrutura e Arquitetura de Dados", 
      description: "Com graduação em Ciência de Dados, MBA em Big Data e Inteligência Competitiva, e atuação sólida em Engenharia de Dados. Atua no diagnóstico e roadmap do cliente, equilibrando custo, funcionalidade e escalabilidade com foco em soluções sustentáveis.",
      linkedin: "https://www.linkedin.com/in/lcanesi",
      initials: "LF",
      image: "/lovable-uploads/9fa6c20f-abd7-4237-9548-7a4d96119701.png"
    }
  ];

  return (
    <Section className="bg-background" id="time">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Sobre o <span className="text-accent">Time</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Time multidisciplinar com experiência em dados, tecnologia e relacionamento
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="group hover:shadow-card transition-all duration-300 border-border/50">
                <CardContent className="p-6 text-center">
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden">
                    {member.image ? (
                      <img 
                        src={member.image} 
                        alt={`${member.name} - ${member.role}`}
                        className="w-full h-full object-cover transition-all duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                        <span className="text-primary-foreground font-bold text-xl">
                          {member.initials}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <h3 className="font-bold text-foreground mb-1 text-lg">
                    {member.name}
                  </h3>
                  
                  <p className="text-accent font-medium mb-4 text-sm">
                    {member.role}
                  </p>
                  
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                    {member.description}
                  </p>
                  
                   <a 
                     href={member.linkedin}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="inline-flex items-center text-accent hover:text-accent/80 transition-colors duration-300"
                   >
                    <Linkedin className="w-5 h-5" />
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};