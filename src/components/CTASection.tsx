import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export const CTASection = () => {
  return (
    <Section className="bg-gradient-to-br from-primary to-primary-light text-white relative overflow-hidden" id="contato">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <img 
          src="/lovable-uploads/d88b36df-fd4d-4ec2-9384-aee3acf83bcc.png" 
          alt="" 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Pronto para transformar seus dados em{" "}
              <span className="text-accent">decisões estratégicas</span>?
            </h2>
            <p className="text-xl text-white/90">
              Entre em contato e vamos conversar sobre como podemos ajudar sua empresa
            </p>
          </div>
          
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-8">
              <form className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name" className="text-white mb-2 block">Nome</Label>
                    <Input 
                      id="name"
                      placeholder="Seu nome"
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-white mb-2 block">Telefone</Label>
                    <Input 
                      id="phone"
                      placeholder="Seu telefone"
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                    />
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="email" className="text-white mb-2 block">E-mail</Label>
                    <Input 
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                    />
                  </div>
                  <div>
                    <Label htmlFor="company" className="text-white mb-2 block">Empresa</Label>
                    <Input 
                      id="company"
                      placeholder="Nome da sua empresa"
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-white mb-2 block">Mensagem</Label>
                  <div className="space-y-3">
                    <Textarea 
                      id="message"
                      placeholder="Conte-nos sobre seu desafio com dados..."
                      rows={4}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                    />
                    <div className="text-center text-white/70 text-sm">ou, se preferir:</div>
                    <div>
                      <Label htmlFor="audio" className="text-white/90 text-sm mb-1 block">
                        Envie um áudio explicando seu projeto
                      </Label>
                      <Input
                        id="audio"
                        type="file"
                        accept="audio/*"
                        className="bg-white/20 border-white/30 text-white file:bg-white/30 file:text-white file:border-0 file:rounded-md file:px-3 file:py-1 file:mr-3"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <Button 
                    size="lg"
                    className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105"
                  >
                    Fale com a RUUP
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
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
    </Section>
  );
};