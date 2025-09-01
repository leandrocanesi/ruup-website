import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export const Header = () => {
  const navigationItems = [
    { name: "Serviços", href: "#servicos" },
    { name: "Quem Somos", href: "#sobre" },
    { name: "Time", href: "#time" },
    { name: "Contato", href: "#contato" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-primary backdrop-blur-sm border-b border-primary">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <img 
              src="/lovable-uploads/9ddc32a0-3daa-49de-afa9-c26608cba8da.png" 
              alt="RUUP Logo" 
              className="h-12 md:h-16 lg:h-20"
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
            <a
              href="/auth"
              className="text-white/70 hover:text-white transition-colors duration-300 text-sm ml-4"
              title="Área Restrita"
            >
              Admin
            </a>
          </nav>
          
          {/* Mobile Menu */}
          <NavigationMenu className="md:hidden">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger className="text-white hover:text-accent">
                  Menu
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-48 p-2 bg-primary">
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
                    <NavigationMenuLink asChild>
                      <a
                        href="/auth"
                        className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-md transition-colors border-t border-white/20 mt-2 pt-2"
                      >
                        Admin
                      </a>
                    </NavigationMenuLink>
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