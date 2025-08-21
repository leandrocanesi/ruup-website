import { Section } from "@/components/ui/section";
import { Card, CardContent } from "@/components/ui/card";
import { Linkedin } from "lucide-react";

export const TeamSection = () => {
  const team = [
    {
      name: "Gabriella Lima",
      role: "Sucesso do Cliente e Operações",
      description: "Experiência com relacionamento B2B, SaaS e estruturação de times de sucesso do cliente. Atua como ponte entre cliente e solução, com foco em resultados, clareza de processos e engajamento.",
      linkedin: "https://www.linkedin.com/in/gabriellancl/",
      image: "/lovable-uploads/ed0c2279-44db-4015-bc29-6a6ea105836c.png"
    },
    {
      name: "Fernando Lima", 
      role: "Desenvolvimento e Inovação",
      description: "Responsável por estratégias de BI, integração de dados e aplicações de IA. Atua na modelagem técnica e criação de soluções inteligentes para performance, marketing e negócios.",
      linkedin: "https://www.linkedin.com/in/fernandonlima",
      image: "/lovable-uploads/bca0c78a-b810-41fe-a222-9ca8a25cb737.png"
    },
    {
      name: "Leandro Ferreira",
      role: "Infraestrutura e Arquitetura de Dados", 
      description: "Especialista em engenharia de dados e automações. Pesquisa e define ferramentas conforme o contexto do cliente, equilibrando custo, funcionalidade e escalabilidade com foco em soluções sustentáveis.",
      linkedin: "https://www.linkedin.com/in/lcanesi",
      image: "/lovable-uploads/e1391fc9-84a1-4663-828c-1197975c4110.png"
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
                    <img 
                      src={member.image} 
                      alt={`${member.name} - ${member.role}`}
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-300"
                    />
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