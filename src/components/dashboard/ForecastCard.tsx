import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Calendar, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/kpi-calculations";

interface ForecastCardProps {
  currentQuarterProjection: number;
  yearEndProjection: number;
  financialRunway: number;
  currentProgress: number;
}

export const ForecastCard = ({
  currentQuarterProjection,
  yearEndProjection,
  financialRunway,
  currentProgress,
}: ForecastCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Projeções & Forecast</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>Receita Projetada Q Atual</span>
            </div>
            <span className="text-sm font-semibold">{formatCurrency(currentQuarterProjection)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Projeção Fechamento do Ano</span>
            </div>
            <span className="text-sm font-semibold">{formatCurrency(yearEndProjection)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="h-4 w-4" />
              <span>Runway Financeiro</span>
            </div>
            <span className="text-sm font-semibold">{financialRunway} meses</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progresso do Ano</span>
            <span className="font-semibold">{currentProgress.toFixed(0)}%</span>
          </div>
          <Progress value={currentProgress} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
};
