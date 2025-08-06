import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export const HeroSection = () => {
  return (
    <Section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-primary-light relative overflow-hidden pt-16">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <img 
          src="/lovable-uploads/d88b36df-fd4d-4ec2-9384-aee3acf83bcc.png" 
          alt="" 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Logo */}
          <div className="mb-8">
            <img 
              src="/lovable-uploads/f6d26ee6-af74-4210-a5d6-93bdcc23fd8c.png" 
              alt="RUUP Logo" 
              className="h-20 mx-auto"
            />
          </div>
          
          {/* Headlines */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Transformamos dados em{" "}
            <span className="text-accent">decisões estratégicas</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Consultoria em dados, automação e tecnologia, com soluções sob medida 
            para pequenas e médias empresas.
          </p>
          
          {/* CTA Button */}
          <Button 
            size="lg"
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-glow"
          >
            Fale com a gente
          </Button>
        </div>
      </div>
      
      {/* Decorative Elements */}
      <div className="absolute top-10 right-10 opacity-20">
        <img 
          src="/lovable-uploads/b2d288b2-5f84-4327-bf71-5c3f2d8af391.png" 
          alt="" 
          className="w-16 h-16"
        />
      </div>
      <div className="absolute bottom-20 left-10 opacity-20">
        <img 
          src="/lovable-uploads/f11d0a51-4fe0-4051-b712-f01feea3c073.png" 
          alt="" 
          className="w-12 h-4"
        />
      </div>
    </Section>
  );
};