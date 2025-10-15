import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, Users, Target, Percent } from "lucide-react";
import { formatCurrency, formatPercentage } from "@/lib/kpi-calculations";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  trend?: number;
  indicator?: "positive" | "negative" | "neutral";
  icon: React.ReactNode;
}

const KPICard = ({ title, value, trend, indicator = "neutral", icon }: KPICardProps) => {
  const trendColor = 
    indicator === "positive" ? "text-green-600" : 
    indicator === "negative" ? "text-red-600" : 
    "text-muted-foreground";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend !== undefined && (
          <div className={cn("flex items-center text-xs mt-1", trendColor)}>
            {trend > 0 ? (
              <TrendingUp className="h-3 w-3 mr-1" />
            ) : trend < 0 ? (
              <TrendingDown className="h-3 w-3 mr-1" />
            ) : null}
            <span>{trend > 0 ? '+' : ''}{formatPercentage(trend)}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface ExecutiveKPICardsProps {
  annualBalance: number;
  operationalMargin: number;
  yearProjection: number;
  ltvCacRatio: number;
  qoqGrowth: number;
  activeClients: number;
}

export const ExecutiveKPICards = ({
  annualBalance,
  operationalMargin,
  yearProjection,
  ltvCacRatio,
  qoqGrowth,
  activeClients,
}: ExecutiveKPICardsProps) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <KPICard
        title="Saldo Anual Realizado"
        value={formatCurrency(annualBalance)}
        trend={operationalMargin}
        indicator={annualBalance > 0 ? "positive" : "negative"}
        icon={<DollarSign className="h-4 w-4" />}
      />
      <KPICard
        title="Projeção Fechamento Ano"
        value={formatCurrency(yearProjection)}
        indicator={yearProjection > annualBalance ? "positive" : "neutral"}
        icon={<Target className="h-4 w-4" />}
      />
      <KPICard
        title="LTV/CAC Ratio"
        value={ltvCacRatio > 0 ? ltvCacRatio.toFixed(2) : "N/A"}
        indicator={ltvCacRatio >= 3 ? "positive" : ltvCacRatio > 0 ? "neutral" : "negative"}
        icon={<Percent className="h-4 w-4" />}
      />
      <KPICard
        title="Crescimento QoQ"
        value={formatPercentage(qoqGrowth)}
        trend={qoqGrowth}
        indicator={qoqGrowth > 0 ? "positive" : qoqGrowth < 0 ? "negative" : "neutral"}
        icon={<TrendingUp className="h-4 w-4" />}
      />
      <KPICard
        title="Clientes Ativos"
        value={activeClients.toString()}
        icon={<Users className="h-4 w-4" />}
      />
      <KPICard
        title="Margem Operacional"
        value={formatPercentage(operationalMargin)}
        indicator={operationalMargin > 20 ? "positive" : operationalMargin > 10 ? "neutral" : "negative"}
        icon={<Percent className="h-4 w-4" />}
      />
    </div>
  );
};
