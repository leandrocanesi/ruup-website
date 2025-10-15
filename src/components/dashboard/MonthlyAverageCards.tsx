import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/kpi-calculations";
import { PeriodData } from "@/hooks/useRevenueExpenseByPeriod";

interface MonthlyAverageCardsProps {
  data: PeriodData[] | undefined;
  type: 'operational' | 'withdrawals';
  isLoading: boolean;
}

interface MetricCardProps {
  label: string;
  realizedAvg: number;
  projectionAvg: number;
  color: string;
}

const MetricCard = ({ label, realizedAvg, projectionAvg, color }: MetricCardProps) => (
  <Card className="p-4 space-y-2">
    <h4 className="text-sm font-semibold text-muted-foreground">{label}</h4>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-xs text-muted-foreground mb-1">Realizado</p>
        <p className={`text-lg font-bold ${color}`}>
          {formatCurrency(realizedAvg)}
        </p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground mb-1">Projeção</p>
        <p className={`text-lg font-bold ${color}`}>
          {formatCurrency(projectionAvg)}
        </p>
      </div>
    </div>
  </Card>
);

export const MonthlyAverageCards = ({ data, type, isLoading }: MonthlyAverageCardsProps) => {
  if (isLoading || !data) {
    return (
      <div className="space-y-3 w-full lg:w-64 flex-shrink-0">
        <Card className="p-4 h-24 animate-pulse bg-muted" />
        <Card className="p-4 h-24 animate-pulse bg-muted" />
        <Card className="p-4 h-24 animate-pulse bg-muted" />
      </div>
    );
  }

  // Separar períodos passados (realizados) e todos (projeção)
  const pastPeriods = data.filter(p => !p.isFuture);
  const allPeriods = data;

  // Calcular médias para cada métrica
  const calculateAverage = (periods: PeriodData[], key: keyof PeriodData) => {
    const total = periods.reduce((sum, p) => sum + (p[key] as number), 0);
    return periods.length > 0 ? total / periods.length : 0;
  };

  if (type === 'operational') {
    const revenueReal = calculateAverage(pastPeriods, 'revenue');
    const revenueProj = calculateAverage(allPeriods, 'revenue');
    
    const expenseReal = calculateAverage(pastPeriods, 'expenses');
    const expenseProj = calculateAverage(allPeriods, 'expenses');
    
    const balanceReal = calculateAverage(pastPeriods, 'balance');
    const balanceProj = calculateAverage(allPeriods, 'balance');

    return (
      <div className="space-y-3 w-full lg:w-64 flex-shrink-0">
        <MetricCard
          label="Receita"
          realizedAvg={revenueReal}
          projectionAvg={revenueProj}
          color="text-green-600"
        />
        <MetricCard
          label="Despesa"
          realizedAvg={expenseReal}
          projectionAvg={expenseProj}
          color="text-orange-600"
        />
        <MetricCard
          label="Saldo"
          realizedAvg={balanceReal}
          projectionAvg={balanceProj}
          color="text-blue-600"
        />
      </div>
    );
  } else {
    // type === 'withdrawals'
    const withdrawalsReal = calculateAverage(pastPeriods, 'withdrawals');
    const withdrawalsProj = calculateAverage(allPeriods, 'withdrawals');
    
    const grossBalanceReal = pastPeriods.reduce(
      (sum, p) => sum + (p.balance + p.withdrawals), 0
    ) / (pastPeriods.length || 1);
    
    const grossBalanceProj = allPeriods.reduce(
      (sum, p) => sum + (p.balance + p.withdrawals), 0
    ) / (allPeriods.length || 1);

    return (
      <div className="space-y-3 w-full lg:w-64 flex-shrink-0">
        <MetricCard
          label="Retiradas"
          realizedAvg={withdrawalsReal}
          projectionAvg={withdrawalsProj}
          color="text-blue-900"
        />
        <MetricCard
          label="Saldo Bruto"
          realizedAvg={grossBalanceReal}
          projectionAvg={grossBalanceProj}
          color="text-orange-600"
        />
      </div>
    );
  }
};
