import { useState } from "react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface FormData {
  name: string;
  phone: string;
  email: string;
  company: string;
  message: string;
  audio?: File;
}

export const CTASection = () => {
  const [currentStep, setCurrentStep] = useState<'form' | 'audio' | 'confirmation'>('form');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    email: '',
    company: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [leadId, setLeadId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (submitting) return;
    setSubmitting(true);
    
    try {
      // Save lead to database immediately
      const { data, error } = await supabase
        .from('leads')
        .insert({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          message: formData.message,
          audio_filename: null
        })
        .select('id')
        .single();
        
      if (error) {
        throw error;
      }
      
      setLeadId(data.id);
      setCurrentStep('audio');
      
    } catch (error: any) {
      toast({
        title: "Erro ao enviar dados",
        description: error.message || "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAudioUpload = (file: File) => {
    setFormData(prev => ({ ...prev, audio: file }));
  };


  const handleContinueWithAudio = async () => {
    if (submitting || !leadId || !formData.audio) return;
    
    setSubmitting(true);
    
    try {
      // Upload audio file
      const fileExt = formData.audio.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('lead-audios')
        .upload(fileName, formData.audio);
        
      if (uploadError) {
        throw uploadError;
      }
      
      // Update lead with audio filename
      const { error: updateError } = await supabase
        .from('leads')
        .update({ audio_filename: fileName })
        .eq('id', leadId);
        
      if (updateError) {
        throw updateError;
      }
      
      toast({
        title: "Sucesso!",
        description: "Seus dados foram enviados com sucesso. Entraremos em contato em breve!",
      });
      
      setCurrentStep('confirmation');
    } catch (error: any) {
      toast({
        title: "Erro ao enviar áudio",
        description: error.message || "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueWithoutAudio = async () => {
    // Data already saved, just show confirmation
    toast({
      title: "Sucesso!",
      description: "Seus dados foram enviados com sucesso. Entraremos em contato em breve!",
    });
    setCurrentStep('confirmation');
  };


  const renderFormStep = () => (
    <Card className="bg-white/10 backdrop-blur border-white/20">
      <CardContent className="p-8">
        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name" className="text-white mb-2 block">Nome</Label>
              <Input 
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Seu nome"
                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                required
              />
            </div>
            <div>
              <Label htmlFor="phone" className="text-white mb-2 block">Telefone</Label>
              <Input 
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Seu telefone"
                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                required
              />
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="email" className="text-white mb-2 block">E-mail</Label>
              <Input 
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="seu@email.com"
                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                required
              />
            </div>
            <div>
              <Label htmlFor="company" className="text-white mb-2 block">Empresa</Label>
              <Input 
                id="company"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                placeholder="Nome da sua empresa"
                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                required
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="message" className="text-white mb-2 block">Mensagem</Label>
            <Textarea 
              id="message"
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              placeholder="Conte-nos sobre seu desafio com dados..."
              rows={4}
              className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
              required
            />
          </div>
          
          <div className="text-center">
            <Button 
              type="submit"
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-4 text-lg transition-all duration-300 transform hover:scale-105"
              disabled={submitting}
            >
              {submitting ? "Enviando..." : "Continuar"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );

  const renderAudioStep = () => (
    <Card className="bg-white/10 backdrop-blur border-white/20">
      <CardContent className="p-8 text-center">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-white mb-4">
            Quer acrescentar um áudio ao seu formulário de contato?
          </h3>
          <p className="text-white/90 text-lg leading-relaxed">
            Sabemos que muitas vezes é mais fácil falar do que escrever sobre a concepção de um projeto. 
            Então, se for o seu caso, baixe um arquivo do seu computador ou celular, para entendermos com maior detalhe.
          </p>
        </div>

        {!formData.audio && (
          <div className="mb-8">
            <Label htmlFor="audio-upload" className="cursor-pointer">
              <div className="border-2 border-dashed border-white/30 rounded-lg p-8 hover:border-white/50 transition-colors">
                <Upload className="w-12 h-12 text-white/70 mx-auto mb-4" />
                <p className="text-white/90 mb-2">Clique para selecionar um arquivo de áudio</p>
                <p className="text-white/70 text-sm">Formatos aceitos: MP3, WAV, M4A</p>
              </div>
              <Input
                id="audio-upload"
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioUpload(file);
                }}
                className="hidden"
              />
            </Label>
          </div>
        )}

        {formData.audio && (
          <div className="mb-8 p-4 bg-white/20 rounded-lg">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-white">Arquivo selecionado: {formData.audio.name}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={handleContinueWithAudio}
            size="lg"
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-3"
            disabled={!formData.audio || submitting}
          >
            {submitting ? "Enviando..." : "Inserir áudio"}
          </Button>
          <Button 
            onClick={handleContinueWithoutAudio}
            variant="outline"
            size="lg"
            className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 py-3"
            disabled={submitting}
          >
            {submitting ? "Enviando..." : "Continuar sem áudio"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderConfirmationStep = () => (
    <Card className="bg-white/10 backdrop-blur border-white/20">
      <CardContent className="p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-6" />
        <h3 className="text-3xl font-bold text-white mb-4">
          Mensagem enviada com sucesso!
        </h3>
        <p className="text-white/90 text-lg mb-8">
          Obrigado pelo seu interesse, {formData.name}! Nossa equipe entrará em contato em breve.
        </p>
        
        <div className="bg-white/20 rounded-lg p-6 mb-8 text-left">
          <h4 className="text-white font-semibold mb-4">Resumo dos dados enviados:</h4>
          <div className="space-y-2 text-white/90">
            <p><strong>Nome:</strong> {formData.name}</p>
            <p><strong>E-mail:</strong> {formData.email}</p>
            <p><strong>Empresa:</strong> {formData.company}</p>
            <p><strong>Telefone:</strong> {formData.phone}</p>
            {formData.audio && <p><strong>Áudio:</strong> {formData.audio.name}</p>}
          </div>
        </div>
        
        <Button 
          onClick={() => {
            setCurrentStep('form');
            setFormData({ name: '', phone: '', email: '', company: '', message: '' });
            setLeadId(null);
          }}
          size="lg"
          className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 py-3"
        >
          Voltar ao site
        </Button>
      </CardContent>
    </Card>
  );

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
          
          {currentStep === 'form' && renderFormStep()}
          {currentStep === 'audio' && renderAudioStep()}
          {currentStep === 'confirmation' && renderConfirmationStep()}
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