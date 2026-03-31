import { useState } from "react";
import { Section } from "@/components/ui/section";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const ProductsSection = () => {
  const [openProduct, setOpenProduct] = useState<number | null>(null);

  const products = [
    {
      image: "/produtos/ai-readiness.webp",
      title: "AI-Readiness 360°",
      summary: "Diagnóstico completo que mede a prontidão da sua empresa para operar com dados e IA, transformando percepção em métrica acionável.",
      fullDescription: "Diagnóstico quantitativo e qualitativo que mede a prontidão estrutural, cultural e tecnológica da sua empresa para operar com dados e IA, transformando percepção em métrica acionável. Inclui diagnóstico, trilha de capacitação e roadmap personalizado.",
    },
    {
      image: "/produtos/e2e-bi.webp",
      title: "E2E (End-to-End) Business Intelligence",
      summary: "Assumimos todo o setor de BI da sua empresa, de ponta a ponta — da extração dos dados brutos até a inteligência estratégica.",
      fullDescription: "Assumimos todo o setor de BI da sua empresa, de ponta a ponta. Da extração dos dados brutos até a inteligência estratégica que transforma decisões. Você mantém o controle estratégico enquanto cuidamos de ferramentas, equipe especializada e análises modernas. Sem preocupação com rotatividade de profissionais ou atualização de tecnologias a cada semestre. Ideal para agências publicitárias e empresas que buscam modernizar sua operação de dados sem ampliar o custo estrutural.",
    },
  ];

  return (
    <Section id="produtos">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Produtos
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Soluções proprietárias prontas para transformar a operação de dados e inteligência da sua empresa
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 [grid-auto-rows:1fr]">
            {products.map((product, index) => (
              <div
                key={index}
                className="bg-card rounded-lg shadow-sm border border-border/50 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col"
              >
                {product.image ? (
                  <div className="aspect-[3/1] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="aspect-[3/1] bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground text-sm">Imagem em breve</span>
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-foreground mb-3">
                    {product.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                    {product.summary}
                  </p>
                  <div className="mt-auto flex justify-center">
                    <Button
                      onClick={() => setOpenProduct(index)}
                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                    >
                      Saiba mais
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog open={openProduct !== null} onOpenChange={() => setOpenProduct(null)}>
        <DialogContent className="max-w-lg">
          {openProduct !== null && (
            <>
              <DialogHeader>
                <DialogTitle>{products[openProduct].title}</DialogTitle>
              </DialogHeader>
              <DialogDescription className="text-sm leading-relaxed">
                {products[openProduct].fullDescription}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
};
