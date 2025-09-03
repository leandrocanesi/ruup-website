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
      className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110"
      aria-label="Falar pelo WhatsApp"
    >
      <MessageCircle className="w-6 h-6" />
    </button>
  );
};