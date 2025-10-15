import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SmilePlus, Meh, Frown } from "lucide-react";

export const NPSCard = () => {
  // Dados mockados - serão substituídos por dados reais quando NPS for implementado
  const mockNPS = 75;
  const mockDistribution = {
    promoters: 60,
    passives: 30,
    detractors: 10,
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 70) return "Excelente";
    if (score >= 50) return "Bom";
    if (score >= 30) return "Regular";
    return "Precisa Melhorar";
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Net Promoter Score (NPS)</CardTitle>
        <Badge variant="outline" className="text-xs">
          Dados Simulados
        </Badge>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center justify-center py-4">
          <div className={`text-5xl font-bold ${getScoreColor(mockNPS)}`}>
            {mockNPS}
          </div>
          <div className="text-sm text-muted-foreground mt-2">
            {getScoreLabel(mockNPS)}
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <SmilePlus className="h-4 w-4 text-green-600" />
                <span className="text-muted-foreground">Promotores</span>
              </div>
              <span className="font-semibold">{mockDistribution.promoters}%</span>
            </div>
            <Progress value={mockDistribution.promoters} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Meh className="h-4 w-4 text-yellow-600" />
                <span className="text-muted-foreground">Neutros</span>
              </div>
              <span className="font-semibold">{mockDistribution.passives}%</span>
            </div>
            <Progress value={mockDistribution.passives} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Frown className="h-4 w-4 text-red-600" />
                <span className="text-muted-foreground">Detratores</span>
              </div>
              <span className="font-semibold">{mockDistribution.detractors}%</span>
            </div>
            <Progress value={mockDistribution.detractors} className="h-2" />
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          Em desenvolvimento - Dados serão atualizados quando sistema de coleta de NPS estiver ativo
        </div>
      </CardContent>
    </Card>
  );
};
