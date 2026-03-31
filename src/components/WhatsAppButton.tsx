import { MessageCircle } from "lucide-react";
import { useAnalytics } from "@/hooks/useAnalytics";

export const WhatsAppButton = () => {
  const { trackContact } = useAnalytics();
  const whatsappNumber = "5561992029996";
  const message = "Olá! Gostaria de saber mais sobre os serviços da RUUP.";
  
  const handleWhatsAppClick = () => {
    // Track the contact attempt
    trackContact('whatsapp');
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      className="fixed bottom-4 right-4 z-50 rounded-full bg-accent p-3 text-accent-foreground shadow-lg transition-all duration-300 transform hover:scale-110 hover:shadow-xl hover:bg-accent/90 sm:bottom-6 sm:right-6 sm:p-4"
      aria-label="Falar pelo WhatsApp"
    >
      <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
    </button>
  );
};