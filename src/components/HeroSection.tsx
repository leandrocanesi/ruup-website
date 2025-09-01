import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
export const HeroSection = () => {
  return <Section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-primary-light relative overflow-hidden pt-16">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <img src="/lovable-uploads/d88b36df-fd4d-4ec2-9384-aee3acf83bcc.png" alt="Padrão de tecnologia e dados representando transformação digital e inteligência de dados" className="w-full h-full object-cover" />
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          
          {/* Headlines */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Consultoria em <span className="text-accent">Inteligência de Dados</span> e{" "}
            <span className="text-accent">Transformação Digital</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Transformamos dados em decisões estratégicas. Dashboard empresarial, automação de processos 
            e consultoria especializada para pequenas e médias empresas.
          </p>
          
          {/* CTA Button */}
          <Button 
            size="lg" 
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-glow"
            onClick={() => {
              document.getElementById('contato')?.scrollIntoView({ 
                behavior: 'smooth' 
              });
            }}
          >
            Fale com a gente
          </Button>
        </div>
      </div>
      <div className="absolute bottom-20 left-10 opacity-20">
        
      </div>
    </Section>;
};