import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart } from "lucide-react";

export default function NPSPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Net Promoter Score</h1>
        <p className="text-muted-foreground">
          Avaliação da satisfação e lealdade dos clientes
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Análise de NPS
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Em Desenvolvimento</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              O módulo NPS está sendo desenvolvido e incluirá pesquisas de satisfação, 
              análise de feedback dos clientes e métricas de lealdade.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}