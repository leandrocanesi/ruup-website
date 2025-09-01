import { Section } from "@/components/ui/section";
// Using the uploaded images from lovable-uploads

export const PartnersSection = () => {
  const partners = [
    {
      name: "Motivarte",
      logo: "/lovable-uploads/055c84a3-ca00-4867-811d-5fafa718a0bb.png",
    },
    {
      name: "Ginga", 
      logo: "/lovable-uploads/3533cb28-50c3-45be-b844-dfaa6ace354e.png",
    },
  ];

  return (
    <Section id="parceiros" className="bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
            Parceiros em Transformação Digital
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Empresas que confiam na RUUP para consultoria em inteligência de dados e automação de processos
          </p>
        </div>

        <div className="flex justify-center items-center gap-8 md:gap-16 flex-wrap">
          {partners.map((partner, index) => (
            <div
              key={index}
              className="flex items-center justify-center p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300"
            >
              <img
                src={partner.logo}
                alt={`Logo da empresa ${partner.name} - parceira em projetos de inteligência de dados e transformação digital`}
                className="h-16 w-auto object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
};