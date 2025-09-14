import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, X, CheckCircle, Phone, AlertCircle, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const feedbackSchema = z.object({
  email: z.string().email('Por favor, insira um e-mail válido'),
  adjustmentSuggestion: z.string().min(10, 'Por favor, descreva o ajuste com pelo menos 10 caracteres'),
});

type FeedbackForm = z.infer<typeof feedbackSchema>;

export default function ProductFeedback() {
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackSchema),
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
      return isValidType && isValidSize;
    });

    if (validFiles.length !== files.length) {
      toast({
        title: "Alguns arquivos não foram aceitos",
        description: "Apenas imagens até 10MB são permitidas",
        variant: "destructive",
      });
    }

    const newImages = [...images, ...validFiles];
    setImages(newImages);

    // Create preview URLs
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreviewUrls(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviewUrls = imagePreviewUrls.filter((_, i) => i !== index);
    setImages(newImages);
    setImagePreviewUrls(newPreviewUrls);
  };

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    for (const image of images) {
      const fileExt = image.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${Date.now()}-${fileName}`;

      const { error } = await supabase.storage
        .from('feedback-images')
        .upload(filePath, image);

      if (error) {
        console.error('Error uploading image:', error);
        throw error;
      }

      const { data } = supabase.storage
        .from('feedback-images')
        .getPublicUrl(filePath);

      uploadedUrls.push(data.publicUrl);
    }

    return uploadedUrls;
  };

  const onSubmit = async (data: FeedbackForm) => {
    setIsSubmitting(true);

    try {
      let imageUrls: string[] = [];

      if (images.length > 0) {
        imageUrls = await uploadImages();
      }

      const { error } = await supabase
        .from('product_feedbacks')
        .insert({
          email: data.email,
          adjustment_suggestion: data.adjustmentSuggestion,
          image_urls: imageUrls.length > 0 ? imageUrls : null,
        });

      if (error) throw error;

      setIsSuccess(true);
      reset();
      setImages([]);
      setImagePreviewUrls([]);

      toast({
        title: "Feedback enviado com sucesso!",
        description: "Obrigado pelo seu feedback. Entraremos em contato em breve.",
      });

    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Erro ao enviar feedback",
        description: "Por favor, tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-primary-light relative overflow-hidden">
        {/* Background Pattern */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url('/lovable-uploads/d88b36df-fd4d-4ec2-9384-aee3acf83bcc.png')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />
        
        {/* Header */}
        <header className="relative z-10 bg-primary/80 backdrop-blur-sm border-b border-white/20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center h-16">
              <img 
                src="/lovable-uploads/9ddc32a0-3daa-49de-afa9-c26608cba8da.png" 
                alt="RUUP Logo" 
                className="h-12 md:h-16 lg:h-20"
              />
            </div>
          </div>
        </header>

        {/* Success Content */}
        <div className="relative z-10 container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <Card className="bg-white/10 backdrop-blur border-white/20 text-white">
              <CardContent className="p-8">
                <CheckCircle className="w-16 h-16 text-accent mx-auto mb-6" />
                <h1 className="text-3xl font-bold mb-4">Feedback Enviado!</h1>
                <p className="text-lg mb-6">
                  Obrigado pelo seu feedback! Recebemos sua solicitação e nossa equipe entrará em contato em breve.
                </p>
                <Button 
                  onClick={() => {
                    setIsSuccess(false);
                    window.scrollTo(0, 0);
                  }}
                  className="bg-accent hover:bg-accent/90 text-white font-semibold"
                >
                  Enviar Novo Feedback
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-primary-light relative overflow-hidden">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url('/lovable-uploads/d88b36df-fd4d-4ec2-9384-aee3acf83bcc.png')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      {/* Header */}
      <header className="relative z-10 bg-primary/80 backdrop-blur-sm border-b border-white/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center h-16">
            <img 
              src="/lovable-uploads/9ddc32a0-3daa-49de-afa9-c26608cba8da.png" 
              alt="RUUP Logo" 
              className="h-12 md:h-16 lg:h-20"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-white/10 backdrop-blur border-white/20">
            <CardContent className="p-8">
              <div className="text-white mb-8">
                <h1 className="text-3xl font-bold mb-6 text-center">Solicitações de produto RUUP</h1>
                
                <div className="prose prose-invert max-w-none">
                  <p className="text-lg mb-4">
                    Olá! Este formulário é destinado ao envio de solicitações de alteração ou feedbacks sobre os produtos que entregamos.
                  </p>
                  
                  <p className="mb-4">
                    Se você identificou algo que pode ser melhorado, seja em relação a telas específicas, métricas, layout ou qualquer outro detalhe, estamos aqui para ajudar!
                  </p>

                  <div className="bg-white/10 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 font-semibold mb-2">
                      <AlertCircle className="w-5 h-5" />
                      <span>Importante:</span>
                    </div>
                    <p>
                      Para facilitar o nosso processo interno e garantir agilidade no atendimento, pedimos que cada feedback ou solicitação seja enviado separadamente, preenchendo um formulário por vez.
                    </p>
                  </div>

                  <div className="bg-white/10 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2 font-semibold mb-2">
                      <Camera className="w-5 h-5" />
                      <span>Se possível, anexe prints, rascunhos ou a tela em questão.</span>
                    </div>
                    <p>
                      Isso ajuda bastante nossos desenvolvedores a entenderem exatamente o que precisa ser ajustado.
                    </p>
                  </div>

                  <p className="mb-4">
                    Agradecemos sua contribuição para tornar nosso produto cada vez melhor!
                  </p>

                  <div className="flex items-center gap-2 text-accent font-semibold">
                    <Phone className="w-5 h-5" />
                    <span>Qualquer dúvida, estamos à disposição: 📞 61 99202-9996 (Gabriella)</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white font-medium">
                    Email do cliente/respondente *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...register('email')}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:ring-accent focus:border-accent"
                    placeholder="seu@email.com"
                  />
                  {errors.email && (
                    <p className="text-red-300 text-sm">{errors.email.message}</p>
                  )}
                </div>

                {/* Adjustment Suggestion Field */}
                <div className="space-y-2">
                  <Label htmlFor="adjustmentSuggestion" className="text-white font-medium">
                    Ajuste sugerido *
                  </Label>
                  <p className="text-white/80 text-sm">
                    Descreva o que precisa ser ajustado. Se possível, dê detalhes informando a tela à qual o feedback se refere.
                  </p>
                  <Textarea
                    id="adjustmentSuggestion"
                    {...register('adjustmentSuggestion')}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:ring-accent focus:border-accent min-h-[120px]"
                    placeholder="Descreva detalhadamente o ajuste necessário..."
                  />
                  {errors.adjustmentSuggestion && (
                    <p className="text-red-300 text-sm">{errors.adjustmentSuggestion.message}</p>
                  )}
                </div>

                {/* Image Upload Field */}
                <div className="space-y-2">
                  <Label className="text-white font-medium">Print (Opcional)</Label>
                  <div className="text-white/80 text-sm space-y-1">
                    <p>Exemplos de prints para facilitar o entendimento:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Local no dashboard onde deve ser realizado o ajuste;</li>
                      <li>Referências visuais de outros dashboards;</li>
                      <li>Rascunhos digitais ou manuscritos do que se espera.</li>
                    </ul>
                    <p className="font-medium">
                      Obs.: Caso necessário, mais de uma imagem pode ser enviada neste formulário.
                    </p>
                  </div>
                  
                  <div className="border-2 border-dashed border-white/30 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <Label 
                      htmlFor="image-upload" 
                      className="cursor-pointer flex flex-col items-center space-y-2 text-white hover:text-accent transition-colors"
                    >
                      <Upload className="w-8 h-8" />
                      <span>Clique para selecionar imagens</span>
                      <span className="text-sm text-white/70">PNG, JPG até 10MB cada</span>
                    </Label>
                  </div>

                  {/* Image Previews */}
                  {imagePreviewUrls.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                      {imagePreviewUrls.map((url, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={url}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-white/30"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-accent hover:bg-accent/90 text-white font-semibold py-3 text-lg"
                  >
                    {isSubmitting ? 'Enviando...' : 'Enviar Feedback'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}