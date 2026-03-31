import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navigationItems = [
    { name: "Serviços", href: "#servicos" },
    { name: "Produtos", href: "#produtos" },
    { name: "Quem Somos", href: "#sobre" },
    { name: "Time", href: "#time" },
    { name: "Contato", href: "#contato" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-sm shadow-lg" : "bg-transparent"
      }`}
      style={scrolled ? {
        backgroundImage: 'url(/header-bg.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        opacity: 0.92,
      } : undefined}
    >
      <div className="w-full px-6 md:px-10 lg:px-16">
        <div className="flex items-center justify-between h-16">
          {/* Logo - only when scrolled */}
          <div className={`transition-opacity duration-300 ${scrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <img
              src="/ruup_logo_full.png"
              alt="RUUP"
              className="h-8 md:h-10"
            />
          </div>
          
          {/* Navigation Menu */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item, index) => (
              <a
                key={index}
                href={item.href}
                className="text-white hover:text-accent transition-colors duration-300 font-medium"
              >
                {item.name}
              </a>
            ))}
          </nav>
          
          {/* Mobile Menu */}
          <NavigationMenu className="md:hidden">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent text-white hover:text-accent hover:bg-white/10 data-[state=open]:bg-white/10 border border-white/30 rounded-md px-2 py-1.5">
                  <Menu size={24} />
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-44 p-2 bg-primary">
                    {navigationItems.map((item, index) => (
                      <NavigationMenuLink key={index} asChild>
                        <a
                          href={item.href}
                          className="block px-4 py-2 text-sm text-white hover:text-accent hover:bg-white/10 rounded-md transition-colors"
                        >
                          {item.name}
                        </a>
                      </NavigationMenuLink>
                    ))}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </div>
    </header>
  );
};