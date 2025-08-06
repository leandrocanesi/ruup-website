import { Linkedin, Mail, Phone, Instagram } from "lucide-react";

export const Footer = () => {
  const quickLinks = [
    { name: "Serviços", href: "#servicos" },
    { name: "Quem Somos", href: "#sobre" },
    { name: "Time", href: "#time" },
    { name: "Contato", href: "#contato" }
  ];

  return (
    <footer className="bg-primary text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Logo and Description */}
          <div>
            <img 
              src="/lovable-uploads/f6d26ee6-af74-4210-a5d6-93bdcc23fd8c.png" 
              alt="RUUP Logo" 
              className="h-12 mb-4"
            />
            <p className="text-white/80 leading-relaxed mb-4">
              Consultoria em inteligência de dados e transformação digital. 
              Transformamos dados em decisões estratégicas.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.linkedin.com/company/ruup-inteligencia/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/60 hover:text-accent transition-colors duration-300"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a 
                href="https://www.instagram.com/ruup.inteligencia/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/60 hover:text-accent transition-colors duration-300"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Links Rápidos</h3>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.href}
                    className="text-white/80 hover:text-accent transition-colors duration-300"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contato</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-accent" />
                <span className="text-white/80">gabriella.lima@ruup.com.br</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-accent" />
                <span className="text-white/80">+55 61 99202-9996</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Section */}
        <div className="border-t border-white/10 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-white/60 text-sm">
              <p>RUUP Inteligência de Dados e Transformação Digital</p>
              <p>CNPJ: 58.139.944/0001-24</p>
            </div>
            <div className="text-white/60 text-sm text-center md:text-right">
              <p>Consultoria em dados • Business Intelligence • Automação de processos</p>
              <p>Transformação digital • Consultoria em inteligência artificial</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};